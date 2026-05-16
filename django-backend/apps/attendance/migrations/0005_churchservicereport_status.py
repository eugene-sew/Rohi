from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('attendance', '0004_churchservicereport'),
    ]

    operations = [
        migrations.AddField(
            model_name='churchservicereport',
            name='status',
            field=models.CharField(
                choices=[('draft', 'Draft'), ('submitted', 'Submitted')],
                default='submitted',
                db_index=True,
                max_length=20,
            ),
        ),
    ]
