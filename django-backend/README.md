# Rohi Church Management - Django Backend

Modern Django REST Framework API for church group management, member tracking, attendance, and follow-ups.

## 🚀 Features

- **JWT Authentication** - Secure token-based authentication
- **RESTful API** - Complete CRUD operations for all resources
- **OpenAPI/Swagger** - Auto-generated documentation
- **Modular Architecture** - Clean separation of concerns
- **Admin Panel** - Django admin interface for data management

## 📋 Requirements

- Python 3.11+
- SQLite (default) or PostgreSQL

## 🛠️ Setup

### 1. Create Virtual Environment

```bash
python3 -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install django djangorestframework djangorestframework-simplejwt django-cors-headers drf-spectacular pillow python-decouple
```

### 3. Run Migrations

```bash
python manage.py migrate
```

### 4. Seed Database (Optional)

```bash
python seed_db.py
```

This creates:
- Admin user: `admin@rohi.com` / `admin123`
- Sample groups and members

### 5. Start Development Server

```bash
python manage.py runserver
```

## 📚 API Documentation

Once the server is running, visit:

- **Swagger UI**: http://localhost:8000/api/v1/schema/swagger/
- **ReDoc**: http://localhost:8000/api/v1/schema/redoc/
- **Admin Panel**: http://localhost:8000/admin/

## 🔑 API Endpoints

### Authentication
- `POST /api/v1/auth/login/` - User login
- `POST /api/v1/auth/register/` - User registration
- `GET /api/v1/auth/me/` - Get current user profile

### Groups
- `GET /api/v1/groups/` - List all groups
- `POST /api/v1/groups/` - Create a new group
- `GET /api/v1/groups/{id}/` - Get group details
- `PUT /api/v1/groups/{id}/` - Update group
- `DELETE /api/v1/groups/{id}/` - Delete group

### Members
- `GET /api/v1/members/` - List all members
- `POST /api/v1/members/` - Create a new member
- `GET /api/v1/members/{id}/` - Get member details
- `PUT /api/v1/members/{id}/` - Update member
- `DELETE /api/v1/members/{id}/` - Delete member
- `POST /api/v1/members/{id}/upload_photo/` - Upload member photo

### Attendance
- `GET /api/v1/attendance/` - List attendance records
- `POST /api/v1/attendance/mark/` - Mark attendance (bulk)
- `GET /api/v1/attendance-reports/` - List attendance reports
- `GET /api/v1/attendance-reports/{id}/` - Get attendance report

### Follow-ups
- `GET /api/v1/followups/` - List follow-ups
- `POST /api/v1/followups/` - Create follow-up
- `GET /api/v1/followups/{id}/` - Get follow-up details
- `PUT /api/v1/followups/{id}/` - Update follow-up
- `DELETE /api/v1/followups/{id}/` - Delete follow-up
- `POST /api/v1/followups/{id}/complete/` - Mark follow-up as completed

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. To authenticate:

1. **Login** to get tokens:
```bash
curl -X POST http://localhost:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@rohi.com", "password": "admin123"}'
```

2. **Use the access token** in subsequent requests:
```bash
curl http://localhost:8000/api/v1/groups/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## 📦 Project Structure

```
django-backend/
├── apps/
│   ├── authentication/    # User authentication and JWT
│   ├── groups/           # Group management
│   ├── members/          # Member management
│   ├── attendance/       # Attendance tracking
│   └── followups/        # Follow-up tasks
├── api/
│   └── v1/              # API v1 URL routing
├── config/              # Django settings and main URLs
├── core/                # Shared utilities (exceptions)
├── media/               # Uploaded files (photos, etc.)
├── manage.py
└── seed_db.py          # Database seeding script
```

## 🌐 Environment Variables

Create a `.env` file for production:

```env
SECRET_KEY=your-secret-key-here
DEBUG=False
ALLOWED_HOSTS=yourdomain.com,api.yourdomain.com
DATABASE_URL=postgresql://user:pass@localhost/dbname
```

## 🚀 Production Deployment

### Using Gunicorn

```bash
pip install gunicorn
gunicorn config.wsgi:application --bind 0.0.0.0:8000
```

### Collect Static Files

```bash
python manage.py collectstatic --noinput
```

## 📱 Mobile App Integration

Update your mobile app's API base URL to point to this backend:

```javascript
const API_BASE_URL = 'http://localhost:8000/api/v1/';
```

## 🧪 Testing

Run tests:
```bash
python manage.py test
```

## 📄 License

MIT License
