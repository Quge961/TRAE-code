"""
Django 项目主配置文件 campus_ambassador/settings.py
- 数据库：MySQL 8.0
- 应用：contest（校园形象大使评比）
- 仅使用 Django 自带 admin 后台管理，前台无需登录注册
"""

from pathlib import Path

# 项目根目录：manage.py 所在目录
BASE_DIR = Path(__file__).resolve().parent.parent

# 安全密钥（本地开发使用，正式上线请改为环境变量并保密）
SECRET_KEY = 'django-insecure-campus-ambassador-change-me-in-production-2026'

# 本地开发模式，输出调试信息
DEBUG = True

# 本地开发允许的主机
ALLOWED_HOSTS = ['*']

# ============== 已安装应用 ==============
INSTALLED_APPS = [
    'django.contrib.admin',          # 自带 admin 后台
    'django.contrib.auth',           # 认证系统（admin 依赖）
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',    # 静态文件
    'captcha',                       # django-simple-captcha：投票图形验证码
    'contest',                       # 业务 App：校园形象大使评比
]

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

ROOT_URLCONF = 'campus_ambassador.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        # 模板目录：项目根下 templates 文件夹
        'DIRS': [BASE_DIR / 'templates'],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.debug',
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'campus_ambassador.wsgi.application'
ASGI_APPLICATION = 'campus_ambassador.asgi.application'

# ============== 数据库：MySQL 8.0 ==============
# 修改下方用户名/密码/库名以匹配本地 MySQL 配置
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'campus_ambassador',     # 数据库名
        'USER': 'root',                  # MySQL 用户名
        'PASSWORD': 'root',              # MySQL 密码（请按实际修改）
        'HOST': '127.0.0.1',             # MySQL 主机
        'PORT': '3306',                  # MySQL 端口
        # 使用 utf8mb4 以支持 emoji 表情
        'OPTIONS': {
            'charset': 'utf8mb4',
        },
    }
}

# 密码验证规则（admin 后台用户使用）
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator'},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator'},
]

LANGUAGE_CODE = 'zh-hans'
TIME_ZONE = 'Asia/Shanghai'
USE_I18N = True
USE_TZ = False  # 本地开发关闭时区，使用 naive datetime

# ============== 静态文件配置 ==============
# 访问前缀
STATIC_URL = '/static/'
# 本地开发收集静态文件目录（DEBUG=True 时直接从各 app/static 与下面目录提供）
STATICFILES_DIRS = [BASE_DIR / 'static']

# ============== 媒体文件（用户上传图片）配置 ==============
# 访问前缀
MEDIA_URL = '/media/'
# 物理存储目录：项目根 media/
MEDIA_ROOT = BASE_DIR / 'media'

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'

# ============== 投票防刷相关自定义配置 ==============
# 同一 IP 一天内对同一选手可投票次数（业务硬性要求为 1 次）
VOTE_DAILY_LIMIT_PER_CONTESTANT = 1

# ============== django-simple-captcha 图形验证码配置 ==============
# 仅用于投票接口防机器人刷票；admin 后台不涉及
CAPTCHA_IMAGE_SIZE = (130, 46)          # 验证码图片宽高
CAPTCHA_LENGTH = 4                       # 验证码字符数
CAPTCHA_TIMEOUT = 1                      # 验证码有效分钟数（避免长期有效被复用）
CAPTCHA_OUTPUT_FORMAT = (
    '%(image)s %(text_field)s %(hidden_field)s'
)                                        # 渲染顺序：图片→输入框→隐藏 key（前端友好）
# 不区分大小写，提升用户输入容错
CAPTCHA_CHALLENGE_FUNCT = 'captcha.helpers.random_char_challenge'
