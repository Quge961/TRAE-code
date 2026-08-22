#!/usr/bin/env python
"""Django 项目入口脚本，用于执行管理命令。"""
import os
import sys


def main():
    """运行管理命令的入口函数。"""
    # 指定默认的 settings 模块
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'campus_ambassador.settings')
    try:
        from django.core.management import execute_from_command_line
    except ImportError as exc:
        raise ImportError(
            "无法导入 Django，请确认已安装 Django 且虚拟环境已激活。"
        ) from exc
    execute_from_command_line(sys.argv)


if __name__ == '__main__':
    main()
