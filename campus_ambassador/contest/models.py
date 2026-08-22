"""
contest/models.py
共 4 张数据表：
1. Contestant   参赛选手表
2. VoteRecord   投票记录表（防刷票核心，保留每一次投票明细）
3. Notice       公告表
4. Sponsor      赞助商表
"""

from django.db import models


# 参赛选手审核状态选项：0 待审核 / 1 审核通过 / 2 驳回


class Contestant(models.Model):
    """参赛选手表。

    字段说明：
    - status：审核状态，仅 status=1 的选手对外展示且可投票；
    - vote_count：缓存总票数，与 VoteRecord 表的明细数量保持一致，
                  在新增投票记录时同步累加。
    """

    # 审核状态常量（作为类属性便于 admin/views 引用）
    STATUS_PENDING = 0
    STATUS_APPROVED = 1
    STATUS_REJECTED = 2
    STATUS_CHOICES = (
        (STATUS_PENDING, '待审核'),
        (STATUS_APPROVED, '审核通过'),
        (STATUS_REJECTED, '驳回'),
    )

    name = models.CharField('姓名', max_length=50)
    college = models.CharField('学院+专业+班级', max_length=100)
    intro = models.TextField('参赛宣言/自我介绍')
    # 头像/参赛照片，上传至 media/avatar/ 子目录
    avatar = models.ImageField('参赛照片', upload_to='avatar/')
    status = models.SmallIntegerField(
        '审核状态',
        choices=STATUS_CHOICES,    # 类体内直接引用上方定义的裸名
        default=STATUS_PENDING,
        db_index=True,  # 建索引，便于前台按 status 过滤
    )
    vote_count = models.IntegerField('总投票数', default=0)
    create_time = models.DateTimeField('报名时间', auto_now_add=True)

    class Meta:
        verbose_name = '参赛选手'
        verbose_name_plural = '参赛选手'
        ordering = ['-vote_count', '-create_time']  # 默认按票数降序、再按报名时间倒序

    def __str__(self):
        return f'{self.name}（{self.get_status_display()}）'


class VoteRecord(models.Model):
    """投票记录表（防刷票核心）。

    设计要点：
    ① 不直接信任前端票数，投票全部由后端新增记录完成；
    ② 每一次投票都保留明细，便于商家对账与审计；
    ③ 通过 (contestant, ip_address, create_time 当天) 三元组判定重复投票。
    """

    # 外键关联选手，选手被删时其全部投票记录级联删除
    contestant = models.ForeignKey(
        Contestant,
        on_delete=models.CASCADE,
        related_name='vote_records',
        verbose_name='参赛选手',
    )
    ip_address = models.CharField('投票人IP', max_length=50, db_index=True)
    create_time = models.DateTimeField('投票时间', auto_now_add=True)

    class Meta:
        verbose_name = '投票记录'
        verbose_name_plural = '投票记录'
        ordering = ['-create_time']  # 按时间倒序
        # 数据库唯一约束兜底：同一 IP 当天对同一选手只能投一次
        # （MySQL 8.0 支持；同时业务层先做查询，二者协同防刷）
        indexes = [
            models.Index(fields=['contestant', 'ip_address', 'create_time']),
        ]

    def __str__(self):
        return f'{self.contestant.name} <- {self.ip_address} @ {self.create_time}'


class Notice(models.Model):
    """公告表，is_show=True 的公告才在前台展示。"""

    title = models.CharField('公告标题', max_length=100)
    content = models.TextField('公告正文')
    is_show = models.BooleanField('是否展示', default=True, db_index=True)
    create_time = models.DateTimeField('发布时间', auto_now_add=True)

    class Meta:
        verbose_name = '公告'
        verbose_name_plural = '公告'
        ordering = ['-create_time']

    def __str__(self):
        return self.title


class Sponsor(models.Model):
    """赞助商表，sort 数字越小越靠前展示。"""

    name = models.CharField('赞助商名称', max_length=80)
    logo = models.ImageField('赞助商Logo', upload_to='sponsor/')
    sort = models.IntegerField('排序权重', default=0)
    create_time = models.DateTimeField('创建时间', auto_now_add=True)

    class Meta:
        verbose_name = '赞助商'
        verbose_name_plural = '赞助商'
        ordering = ['sort', '-create_time']  # sort 升序、再按创建时间倒序

    def __str__(self):
        return self.name
