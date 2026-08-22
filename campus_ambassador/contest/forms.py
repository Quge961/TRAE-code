"""
contest/forms.py
- 参赛报名表单 ApplyForm
- 图片格式硬性校验：只允许 png/jpg/jpeg，防止脚本文件伪装上传
"""

from django import forms

from .models import Contestant


# 允许上传的图片扩展名（小写）白名单
ALLOWED_IMAGE_EXTENSIONS = ('.png', '.jpg', '.jpeg')


class ApplyForm(forms.ModelForm):
    """参赛选手报名表单。

    前端仅需填写姓名、学院班级、参赛宣言并上传参赛照片；
    status 默认 0（待审核），由后台管理员审核后再前台展示。
    """

    class Meta:
        model = Contestant
        # 报名页可填写的字段
        fields = ['name', 'college', 'intro', 'avatar']
        # 自定义 widget，给前端添加 Bootstrap5 样式与占位符
        widgets = {
            'name': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': '请输入姓名',
                'required': True,
            }),
            'college': forms.TextInput(attrs={
                'class': 'form-control',
                'placeholder': '示例：信息工程学院 软件工程 软工2201班',
                'required': True,
            }),
            'intro': forms.Textarea(attrs={
                'class': 'form-control',
                'rows': 5,
                'placeholder': '请输入参赛宣言/自我介绍',
                'required': True,
            }),
            # 文件上传控件：accept 限定前端可选图片类型（仅是体验优化，真正校验在后端）
            'avatar': forms.ClearableFileInput(attrs={
                'class': 'form-control',
                'accept': 'image/png,image/jpeg,image/jpg',
                'required': True,
            }),
        }

    # 错误提示文案
    error_messages = {
        'name': {'required': '请填写姓名'},
        'college': {'required': '请填写学院/专业/班级'},
        'intro': {'required': '请填写参赛宣言'},
        'avatar': {'required': '请上传参赛照片'},
    }

    def clean_avatar(self):
        """对头像做严格校验：

        1. 必须有扩展名；
        2. 扩展名必须在白名单 png/jpg/jpeg 内；
        3. 通过 Pillow 真正尝试打开文件，校验是否是真实图片，
           拦截「.jpg 后缀的脚本文件」类伪装上传。
        """
        avatar = self.cleaned_data.get('avatar')
        if not avatar:
            raise forms.ValidationError('请上传参赛照片')

        # 1) 扩展名校验
        name = avatar.name.lower()
        if not name.endswith(ALLOWED_IMAGE_EXTENSIONS):
            raise forms.ValidationError(
                f'图片格式只允许 {", ".join(ALLOWED_IMAGE_EXTENSIONS)}，禁止上传其他类型文件。'
            )

        # 2) 文件头/真实内容校验：用 Pillow 尝试解析
        #    注意：必须在文件指针重置后再尝试，避免读取后影响后续保存
        try:
            from PIL import Image  # 延迟导入，避免未安装 Pillow 时整个模块加载失败
        except ImportError:
            # Pillow 未安装时，跳过真实内容校验，依赖扩展名校验
            return avatar

        # 保存当前指针位置，校验后还原，确保后续 Django 保存文件能完整读取
        try:
            current_position = avatar.tell() if hasattr(avatar, 'tell') else None
            avatar.seek(0)
            try:
                trial = Image.open(avatar)
                trial.verify()  # 仅校验文件头，不解码整张图
                # verify 后无法继续读取，需重新打开以用于后续保存
            except Exception:
                raise forms.ValidationError('图片内容损坏或并非真实图片，请重新上传。')
            # 重新打开一个可读副本给 Django 使用（verify 后原对象不可再读）
            # 这里采用重置指针的方式（对 UploadedFile 有效）
            avatar.seek(0)
            if current_position is not None:
                avatar.seek(current_position)
        except forms.ValidationError:
            raise
        except Exception:
            # 重置失败时简单忽略，Django 仍可保存
            pass

        return avatar
