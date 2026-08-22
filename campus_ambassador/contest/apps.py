"""contest App 配置。"""
from django.apps import AppConfig


class ContestConfig(AppConfig):
    """校园形象大使评比 App 配置。"""
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'contest'
    verbose_name = '校园形象大使评比'
