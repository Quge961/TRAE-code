"""ASGI 部署入口。"""
import os

from django.core.asgi import get_asgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'campus_ambassador.settings')
application = get_asgi_application()
