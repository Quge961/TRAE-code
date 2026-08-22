"""
contest/urls.py
contest 业务路由：
1. /                   首页 index
2. /apply/             报名 apply
3. /detail/<id>/       选手详情 detail
4. /vote/              投票接口 vote（POST，需图形验证码）
5. /captcha/refresh/   验证码刷新 captcha_refresh（GET，返回 JSON）
6. /rank/              排行榜 rank
7. /notice/            公告列表 notice_list
8. /notice/<id>/       公告详情 notice_detail
"""

from django.urls import path
from . import views

app_name = 'contest'

urlpatterns = [
    # 首页：展示赛事介绍、赞助商、TOP10、最新公告、报名入口
    path('', views.index, name='index'),
    # 报名页：学生填写信息并上传照片
    path('apply/', views.apply, name='apply'),
    # 选手详情页：传入选手 id
    path('detail/<int:cid>/', views.detail, name='detail'),
    # 投票接口：仅接受 POST，需携带图形验证码
    path('vote/', views.vote, name='vote'),
    # 验证码刷新端点：投票后旧验证码失效，前端 GET 拿新 key+图片 URL
    # 路径放 vote/ 前缀下，避免与 django-simple-captcha 自带的 /captcha/refresh/ 冲突
    path('vote/captcha/', views.captcha_refresh, name='captcha_refresh'),
    # 完整排行榜：分页展示审核通过选手
    path('rank/', views.rank, name='rank'),
    # 公告列表
    path('notice/', views.notice_list, name='notice_list'),
    # 公告详情
    path('notice/<int:nid>/', views.notice_detail, name='notice_detail'),
]
