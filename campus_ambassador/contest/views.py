"""
contest/views.py
实现 7 个业务视图 + 1 个验证码刷新端点：
1. index             首页
2. apply             选手报名
3. detail            选手详情
4. vote              投票接口（防刷票核心，POST，需图形验证码）
5. rank              排行榜
6. notice_list       公告列表
7. notice_detail     公告详情
8. captcha_refresh   验证码刷新端点（GET，返回 JSON）

安全硬性规则（投票）：
- 投票全部逻辑写后端，前端 JS 仅展示；
- 每一次投票都新增 VoteRecord 明细，不删改不覆盖；
- 同一 IP 当天对同一选手只能投一次；
- GET 请求直接拒绝，仅 POST 生效；
- 必须携带图形验证码，校验通过才执行投票逻辑（防机器人刷票）。
"""

import datetime
import json

from django.conf import settings
from django.core.paginator import Paginator
from django.http import JsonResponse, Http404
from django.shortcuts import render, redirect, get_object_or_404
from django.urls import reverse
from django.views.decorators.http import require_http_methods

from .forms import ApplyForm, VoteForm
from .models import Contestant, VoteRecord, Notice, Sponsor


# ---------------- 工具函数 ----------------

def get_client_ip(request):
    """从请求中获取真实客户端 IP。

    优先读取 X-Forwarded-For 的第一个地址（反向代理场景），
    否则退回到 REMOTE_ADDR。
    安全性说明：投票防刷基于该 IP 做当日去重；
    若部署在反向代理后，请确保代理正确设置 X-Forwarded-For。
    """
    xff = request.META.get('HTTP_X_FORWARDED_FOR')
    if xff:
        # 取第一个 IP（最接近客户端）
        ip = xff.split(',')[0].strip()
        if ip:
            return ip
    return request.META.get('REMOTE_ADDR', '') or 'unknown'


# ---------------- 1. 首页 ----------------

def index(request):
    """首页：展示赛事介绍、赞助商、TOP10 高票选手、最新公告、报名入口。

    仅展示 status=1（审核通过）的选手。
    """
    # TOP10 高票数选手：审核通过 + 按票数降序取前 10
    top10 = (
        Contestant.objects
        .filter(status=Contestant.STATUS_APPROVED)
        .order_by('-vote_count', '-create_time')[:10]
    )
    # 赞助商：按 sort 升序
    sponsors = Sponsor.objects.all().order_by('sort', '-create_time')
    # 最新公告：仅展示 is_show=True 的，取前 5 条
    latest_notices = (
        Notice.objects.filter(is_show=True)
        .order_by('-create_time')[:5]
    )

    context = {
        'top10': top10,
        'sponsors': sponsors,
        'latest_notices': latest_notices,
        # 赛事介绍文案，可由模板内嵌或后续做后台可配
        'intro_text': (
            '校园形象大使评比是由校学生会主办的大学生创业展示平台，'
            '面向全体在校学生开放报名。参赛选手经后台审核通过后，'
            '可在本站展示风采并接受同学投票，最终票数排名前茅者将获得荣誉与赞助商奖品。'
        ),
    }
    return render(request, 'contest/index.html', context)


# ---------------- 2. 报名 ----------------

@require_http_methods(['GET', 'POST'])
def apply(request):
    """选手报名页：

    GET：渲染报名表单
    POST：保存报名信息，状态默认 0（待审核），
          报名成功后不直接展示在前台，提示等待管理员审核。
    """
    if request.method == 'POST':
        form = ApplyForm(request.POST, request.FILES)
        if form.is_valid():
            # 保存为待审核选手
            contestant = form.save(commit=False)
            contestant.status = Contestant.STATUS_PENDING  # 待审核
            contestant.vote_count = 0                       # 初始 0 票
            contestant.save()
            # 成功后仍渲染 apply.html，通过 success 标志显示成功提示文字，
            # 并提供一个新的空表单方便继续报名（或返回首页查看榜单）
            return render(request, 'contest/apply.html', {
                'form': ApplyForm(),
                'success': True,
                'contestant': contestant,
            })
        # 表单校验失败，回到表单页展示错误
        return render(request, 'contest/apply.html', {'form': form}, status=400)

    # GET 渲染空表单
    form = ApplyForm()
    return render(request, 'contest/apply.html', {'form': form})


# ---------------- 3. 选手详情 ----------------

def detail(request, cid):
    """选手详情页：

    - 仅审核通过 (status=1) 选手可访问；
    - 待审核/驳回的选手直接 404，避免未审核信息泄露；
    - 页面展示照片、个人信息、参赛宣言、当前票数、投票按钮；
    - 生成可复制分享链接。
    """
    # 仅审核通过选手可访问，否则抛 404
    contestant = get_object_or_404(
        Contestant, id=cid, status=Contestant.STATUS_APPROVED
    )
    # 构造分享链接（绝对 URL，便于复制分享）
    share_url = request.build_absolute_uri(f'/detail/{contestant.id}/')

    context = {
        'contestant': contestant,
        'share_url': share_url,
        # 投票验证码表单：模板用 {{ vote_form.captcha }} 渲染出验证码图片+输入框+隐藏 key
        # 每次 GET 详情页都会生成新的 hashkey，前端 AJAX 投票时一并提交 captcha_0/captcha_1
        'vote_form': VoteForm(),
        # 验证码刷新端点 URL，供前端 JS 调用
        'captcha_refresh_url': reverse('contest:captcha_refresh'),
    }
    return render(request, 'contest/detail.html', context)


# ---------------- 4. 投票接口（防刷票核心） ----------------

@require_http_methods(['POST'])
def vote(request):
    """投票接口（POST，返回 JSON）。

    流程：
    1. 仅接受 POST，GET 等其他方法由 require_http_methods 拒绝（405）；
    2. 用 VoteForm 校验 cid + 图形验证码（captcha_0/captcha_1）；
       验证码错误或缺失直接返回 code=4，不进入投票逻辑；
    3. 校验通过后取 cleaned cid，查选手存在且审核通过；
    4. 取客户端 IP，查询 VoteRecord：今日该 IP 是否已对该选手投票；
       - 已投：返回 code=2；
       - 未投：新增 VoteRecord，vote_count +1；
    5. 返回 JSON { code, msg, vote_count }。

    返回 code 约定：
        0  成功
        1  参数错误（cid 非法/选手不存在/未审核）
        2  重复投票（同 IP 当天已投过该选手）
        3  请求方法不允许（实际由 require_http_methods 返回 405）
        4  验证码错误或已过期
    """
    # 用 VoteForm 校验 cid 与验证码；表单 is_valid() 时会自动消费一次性验证码
    form = VoteForm(request.POST)
    if not form.is_valid():
        # 优先返回验证码错误（这是新增的核心校验）
        if form.errors.get('captcha'):
            msg = ' / '.join(form.errors['captcha'])
        elif form.errors.get('cid'):
            msg = ' / '.join(form.errors['cid'])
        else:
            msg = '请求参数有误'
        return JsonResponse({'code': 4, 'msg': msg, 'vote_count': 0})

    cid = form.cleaned_data['cid']

    # 选手必须存在且审核通过
    contestant = Contestant.objects.filter(id=cid, status=Contestant.STATUS_APPROVED).first()
    if not contestant:
        return JsonResponse({'code': 1, 'msg': '选手不存在或未审核通过', 'vote_count': 0})

    # 取客户端 IP
    ip = get_client_ip(request)

    # 当天时间范围（基于本地时区 naive datetime，与 settings.USE_TZ=False 配合）
    today = datetime.datetime.now().date()
    today_start = datetime.datetime.combine(today, datetime.time.min)
    today_end = datetime.datetime.combine(today, datetime.time.max)

    # 查重：今日该 IP 是否已对该选手投票
    already_voted = VoteRecord.objects.filter(
        contestant_id=contestant.id,
        ip_address=ip,
        create_time__gte=today_start,
        create_time__lte=today_end,
    ).exists()
    if already_voted:
        return JsonResponse({
            'code': 2,
            'msg': '今日已为该选手投过票，请明天再来。',
            'vote_count': contestant.vote_count,
        })

    # 写入投票明细，原子累加票数
    # 1) 新增 VoteRecord
    VoteRecord.objects.create(contestant=contestant, ip_address=ip)
    # 2) 选手 vote_count +1（使用 F 表达式避免并发竞态）
    from django.db.models import F
    Contestant.objects.filter(id=contestant.id).update(vote_count=F('vote_count') + 1)
    # 刷新内存对象的最新票数
    contestant.refresh_from_db(fields=['vote_count'])

    return JsonResponse({
        'code': 0,
        'msg': '投票成功，感谢支持！',
        'vote_count': contestant.vote_count,
    })


# ---------------- 5. 排行榜 ----------------

def rank(request):
    """完整排行榜：全部审核通过选手按 vote_count 降序分页展示。"""
    qs = (
        Contestant.objects
        .filter(status=Contestant.STATUS_APPROVED)
        .order_by('-vote_count', '-create_time')
    )
    # 每页 12 条（首页/榜单可后续做可配置）
    paginator = Paginator(qs, 12)
    page_number = request.GET.get('page', 1)
    page_obj = paginator.get_page(page_number)

    # 计算排名起始序号（用于显示"第 N 名"）
    try:
        page = int(page_number)
    except (TypeError, ValueError):
        page = 1
    start_rank = (page - 1) * paginator.per_page

    context = {
        'page_obj': page_obj,
        'paginator': paginator,
        'start_rank': start_rank,
    }
    return render(request, 'contest/rank.html', context)


# ---------------- 6. 公告列表 ----------------

def notice_list(request):
    """公告列表：展示全部 is_show=True 公告，按时间倒序分页。"""
    qs = Notice.objects.filter(is_show=True).order_by('-create_time')
    paginator = Paginator(qs, 10)
    page_number = request.GET.get('page', 1)
    page_obj = paginator.get_page(page_number)

    context = {
        'page_obj': page_obj,
        'paginator': paginator,
    }
    return render(request, 'contest/notice_list.html', context)


# ---------------- 7. 公告详情 ----------------

def notice_detail(request, nid):
    """公告详情：查看单条公告内容。未展示 (is_show=False) 的不返回前台。"""
    notice = get_object_or_404(Notice, id=nid, is_show=True)
    # 取若干条其它公告作为"相关公告"
    related = (
        Notice.objects.filter(is_show=True)
        .exclude(id=notice.id)
        .order_by('-create_time')[:5]
    )
    context = {
        'notice': notice,
        'related': related,
    }
    return render(request, 'contest/notice_detail.html', context)


# ---------------- 8. 验证码刷新端点（供 AJAX 调用） ----------------

@require_http_methods(['GET'])
def captcha_refresh(request):
    """生成新验证码，返回 JSON。

    返回：{ key: <hashkey>, image_url: <图片 URL> }

    使用场景：投票接口（无论成功/失败）校验后旧验证码已被消费，
    前端调用本端点拿到新的 key+图片 URL，替换页面上的验证码图片与隐藏 key，
    用户即可输入新验证码再次投票。
    """
    from captcha.models import CaptchaStore
    # generate_key() 会创建一条新的 CaptchaStore 记录并返回其 hashkey
    key = CaptchaStore.generate_key()
    # reverse captcha-image 拿到图片访问 URL（需项目主 urls include 'captcha.urls'）
    image_url = reverse('captcha-image', kwargs={'key': key})
    return JsonResponse({'key': key, 'image_url': image_url})
