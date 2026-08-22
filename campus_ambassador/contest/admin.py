"""
contest/admin.py
扩展 Django 自带 admin 后台：
- 参赛选手：审核状态管理 + 导出全部数据 Excel
- 投票记录：按时间倒序查看 + 导出全部记录 Excel
- 公告：增删改查
- 赞助商：增删改查，按 sort 排序
"""

import datetime

from django.contrib import admin
from django.http import HttpResponse

from .models import Contestant, VoteRecord, Notice, Sponsor


# ---------------- 工具函数 ----------------

def _build_excel_response(filename: str, header: list, rows: list) -> HttpResponse:
    """通用 Excel 导出函数。

    filename: 下载文件名（建议 .xlsx 结尾）
    header:   表头列表
    rows:     二维数据列表（每行对应一条记录）

    使用 openpyxl 生成 xlsx，返回 HttpResponse 触发浏览器下载。
    """
    # 延迟导入：避免未安装 openpyxl 时 admin 模块加载失败
    from openpyxl import Workbook
    from openpyxl.styles import Font, Alignment

    wb = Workbook()
    ws = wb.active
    ws.title = '数据导出'

    # 写表头并加粗居中
    ws.append(header)
    for cell in ws[1]:
        cell.font = Font(bold=True)
        cell.alignment = Alignment(horizontal='center', vertical='center')

    # 写数据行
    for row in rows:
        ws.append(row)

    # 自适应加宽列（粗略）
    for col_idx, col_cells in enumerate(ws.columns, start=1):
        max_len = max(
            (len(str(cell.value)) if cell.value is not None else 0)
            for cell in col_cells
        )
        ws.column_dimensions[col_cells[0].column_letter].width = min(max_len + 4, 60)

    # 输出为内存流，生成下载响应
    from io import BytesIO
    buf = BytesIO()
    wb.save(buf)
    buf.seek(0)

    resp = HttpResponse(
        buf.getvalue(),
        content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )
    # 文件名加日期，便于版本管理
    resp['Content-Disposition'] = (
        f'attachment; filename="{filename}_{datetime.date.today().strftime("%Y%m%d")}.xlsx"'
    )
    return resp


# ---------------- 参赛选手 Admin ----------------

@admin.register(Contestant)
class ContestantAdmin(admin.ModelAdmin):
    """参赛选手后台管理。"""

    list_display = ('id', 'name', 'college', 'status', 'vote_count', 'create_time')
    # 审核状态可点击在右侧过滤
    list_filter = ('status', 'create_time')
    # 可按姓名/学院搜索
    search_fields = ('name', 'college', 'intro')
    # 编辑页字段分组，便于审核操作
    fieldsets = (
        ('基本信息', {
            'fields': ('name', 'college', 'intro', 'avatar'),
        }),
        ('审核与投票', {
            'fields': ('status', 'vote_count'),
        }),
    )
    # 列表可直接编辑审核状态
    list_editable = ('status',)
    # 列表分页
    list_per_page = 20
    # 默认按票数倒序排
    ordering = ('-vote_count', '-create_time')
    # 状态值颜色标签（在 list_display 中展示更直观）
    actions = ['export_as_excel', 'batch_approve', 'batch_reject']

    @admin.action(description='一键导出全部选手数据 Excel')
    def export_as_excel(self, request, queryset):
        """导出（勾选或全部）参赛选手为 Excel。"""
        # 列表展示前先清空 queryset 默认排序，避免字段不存在报错
        qs = queryset.order_by('-vote_count')
        header = ['ID', '姓名', '学院/专业/班级', '参赛宣言', '审核状态', '总票数', '报名时间']
        rows = []
        for c in qs:
            rows.append([
                c.id,
                c.name,
                c.college,
                c.intro,
                c.get_status_display(),
                c.vote_count,
                c.create_time.strftime('%Y-%m-%d %H:%M:%S') if c.create_time else '',
            ])
        return _build_excel_response('参赛选手', header, rows)

    @admin.action(description='批量设为审核通过')
    def batch_approve(self, request, queryset):
        """批量将选中选手置为审核通过，前台即可见。"""
        updated = queryset.update(status=Contestant.STATUS_APPROVED)
        self.message_user(request, f'已将 {updated} 位选手设为审核通过。')

    @admin.action(description='批量驳回')
    def batch_reject(self, request, queryset):
        """批量将选中选手驳回。"""
        updated = queryset.update(status=2)
        self.message_user(request, f'已驳回 {updated} 位选手。')


# ---------------- 投票记录 Admin ----------------

@admin.register(VoteRecord)
class VoteRecordAdmin(admin.ModelAdmin):
    """投票记录后台管理，按时间倒序展示并支持 Excel 导出。"""

    list_display = ('id', 'contestant', 'ip_address', 'create_time')
    list_filter = ('create_time', 'contestant')
    search_fields = ('ip_address', 'contestant__name')
    # 不允许直接编辑记录明细，保证票数与记录一致
    readonly_fields = ('contestant', 'ip_address', 'create_time')
    list_per_page = 30
    ordering = ('-create_time',)
    actions = ['export_as_excel']

    @admin.action(description='一键导出全部投票记录 Excel')
    def export_as_excel(self, request, queryset):
        """导出投票记录明细，方便给商家展示数据。"""
        qs = queryset.order_by('-create_time')
        header = ['记录ID', '选手ID', '选手姓名', '投票人IP', '投票时间']
        rows = []
        for v in qs:
            rows.append([
                v.id,
                v.contestant_id,
                v.contestant.name if v.contestant_id else '',
                v.ip_address,
                v.create_time.strftime('%Y-%m-%d %H:%M:%S') if v.create_time else '',
            ])
        return _build_excel_response('投票记录', header, rows)


# ---------------- 公告 Admin ----------------

@admin.register(Notice)
class NoticeAdmin(admin.ModelAdmin):
    """公告增删改查。"""

    list_display = ('id', 'title', 'is_show', 'create_time')
    list_filter = ('is_show', 'create_time')
    search_fields = ('title', 'content')
    list_editable = ('is_show',)
    list_per_page = 20
    ordering = ('-create_time',)
    fieldsets = (
        ('公告内容', {'fields': ('title', 'content')}),
        ('展示控制', {'fields': ('is_show',)}),
    )


# ---------------- 赞助商 Admin ----------------

@admin.register(Sponsor)
class SponsorAdmin(admin.ModelAdmin):
    """赞助商增删改查，按 sort 排序。"""

    list_display = ('id', 'name', 'logo_preview', 'sort', 'create_time')
    list_filter = ('create_time',)
    search_fields = ('name',)
    list_editable = ('sort',)
    list_per_page = 20
    ordering = ('sort', '-create_time')
    fields = ('name', 'logo', 'sort')

    @admin.display(description='Logo预览')
    def logo_preview(self, obj):
        """在列表中展示 logo 缩略图（便于后台直观浏览）。"""
        if obj.logo:
            return f'<img src="{obj.logo.url}" width="48" height="48" style="object-fit:cover;" />'
        return '—'
    logo_preview.allow_tags = True
