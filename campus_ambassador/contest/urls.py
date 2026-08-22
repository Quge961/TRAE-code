"""
contest/urls.py
contest 业务路由：
1. /               首页 index
2. /apply/         报名 apply
3. /detail/<id>/  选手详情 detail
4. /vote/          投票接口 vote（POST）
5. /rank/          排行榜 rank
6. /notice/        公告列表 notice_list
7. /notice/<id>/   公告详情 notice_detail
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
    # 投票接口：仅接受 POST
    path('vote/', views.vote, name='vote'),
    # 完整排行榜：分页展示审核通过选手
    path('rank/', views.rank, name='rank'),
    # 公告列表
    path('notice/', views.notice_list, name='notice_list'),
    # 公告详情
    path('notice/<int:nid>/', views.notice_detail, name='notice_detail'),
]
