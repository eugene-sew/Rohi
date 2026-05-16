from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('groups', '0002_add_leader_user'),
    ]

    operations = [
        migrations.AddField(
            model_name='group',
            name='banner_url',
            field=models.URLField(blank=True, help_text='Cloudinary banner image URL', null=True),
        ),
    ]
