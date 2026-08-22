"""
项目主路由 campus_ambassador/urls.py
- 挂载 admin 后台
- 挂载 contest 业务路由
- DEBUG 模式下提供 media 静态文件访问（本地开发）
"""

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    # Django 自带 admin 后台
    path('admin/', admin.site.urls),
    # 业务 App contest（首页、报名、详情、投票、榜单、公告）
    path('', include('contest.urls')),
]

# 本地开发模式下，提供 media 目录的访问，便于查看上传的图片
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])
