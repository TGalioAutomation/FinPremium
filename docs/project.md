# FinPremium — Project Organization

---

## Mục lục

1. [Tổng quan dự án](#1-tổng-quan-dự-án)
2. [Cấu trúc thư mục](#2-cấu-trúc-thư-mục)
3. [Setup môi trường](#3-setup-môi-trường)
4. [Quy ước code](#4-quy-ước-code)
5. [Thêm feature mới](#5-thêm-feature-mới)
6. [Tech Stack](#6-tech-stack)
7. [Environment Variables](#7-environment-variables)
8. [Frontend Build Loop (Stitch)](#8-frontend-build-loop-stitch)

---

## 1. Tổng quan dự án

**FinPremium** — Personal Finance Dashboard

| Layer | Technology | Thư mục |
|-------|-----------|---------|
| Frontend | Static HTML + Tailwind CSS | `site/public/` |
| Backend | Django 5.1 + DRF | `backend/` |
| Database | PostgreSQL 15 | (external) |
| Async | Celery + Redis | (external) |
| Design tool | Stitch (Google AI MCP) | `.stitch/` |
| Docs | Markdown | `docs/` |

---

## 2. Cấu trúc thư mục

```
/
├── site/public/               Frontend — HTML pages (served static)
│   ├── index.html             Dashboard
│   ├── expenses.html
│   ├── accounts.html
│   ├── reports.html
│   ├── settings.html
│   ├── transactions.html
│   ├── detailed-report.html
│   ├── upgrade.html
│   ├── profile.html
│   ├── budget.html
│   ├── insights.html
│   ├── recurring.html
│   ├── export.html
│   ├── notifications.html
│   └── onboarding.html
│
├── backend/                   Django REST API
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   │
│   ├── config/                Settings & wiring
│   │   ├── settings/
│   │   │   ├── base.py        ← Đọc file này để hiểu config
│   │   │   ├── development.py
│   │   │   └── production.py
│   │   ├── urls.py            ← Root URL router
│   │   ├── celery.py          ← Celery app instance
│   │   ├── wsgi.py
│   │   └── asgi.py
│   │
│   └── apps/                  Business logic — mỗi domain = 1 app
│       ├── users/             Auth + Profile + Sessions + Subscription
│       │   ├── models.py      User, UserSettings, OnboardingProgress, UserSession, AuthToken, SubscriptionHistory
│       │   ├── managers.py    UserManager (create_user, create_superuser)
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── admin.py
│       │   └── urls/
│       │       ├── auth.py    /api/v1/auth/*
│       │       └── users.py   /api/v1/users/*
│       │
│       ├── accounts/          Bank accounts + Connections + Payment methods
│       │   ├── models.py      BankConnection, Account, PaymentMethod
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── urls.py        /api/v1/accounts/*
│       │   └── admin.py
│       │
│       ├── transactions/      Transactions + Categories + Analytics
│       │   ├── models.py      Category, Transaction
│       │   ├── filters.py     TransactionFilter (django-filter)
│       │   ├── serializers.py
│       │   ├── views.py
│       │   ├── urls.py        /api/v1/transactions/*
│       │   ├── admin.py
│       │   └── management/
│       │       └── commands/
│       │           └── seed_categories.py
│       │
│       ├── budgets/           Budgets + Savings Goals
│       │   ├── models.py      Budget, SavingsGoal
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py        /api/v1/budgets/*
│       │
│       ├── recurring/         Recurring Payments / Subscriptions
│       │   ├── models.py      RecurringPayment
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py        /api/v1/recurring/*
│       │
│       ├── notifications/     Notifications
│       │   ├── models.py      Notification
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py        /api/v1/notifications/*
│       │
│       ├── insights/          AI Insights (cached)
│       │   ├── models.py      AIInsight
│       │   ├── serializers.py
│       │   ├── views.py
│       │   └── urls.py        /api/v1/insights/*
│       │
│       └── exports/           Export Jobs (async CSV/PDF/XLSX)
│           ├── models.py      ExportJob
│           ├── serializers.py
│           ├── views.py
│           └── urls.py        /api/v1/exports/*
│
├── .stitch/                   Design tool files
│   ├── metadata.json          Stitch project ID + screen IDs
│   ├── DESIGN.md              Design system (tokens, components)
│   ├── SITE.md                Sitemap + roadmap
│   └── next-prompt.md         Baton — trang cần generate tiếp theo
│
└── docs/                      Tài liệu dự án
    ├── index.md               ← Bắt đầu đọc từ đây
    ├── api.md                 API reference đầy đủ
    ├── database.md            Schema + ERD + business rules
    └── project.md             (file này)
```

---

## 3. Setup môi trường

### Lần đầu
```bash
# 1. Clone & vào thư mục
cd /Users/apex/Desktop/Tchinh/backend

# 2. Tạo virtualenv
python -m venv venv
source venv/bin/activate        # macOS/Linux
# venv\Scripts\activate         # Windows

# 3. Cài dependencies
pip install -r requirements.txt

# 4. Cấu hình .env
cp .env.example .env
# Sửa DATABASE_URL, SECRET_KEY, REDIS_URL

# 5. Migrate database
python manage.py migrate

# 6. Seed system categories (bắt buộc)
python manage.py seed_categories

# 7. Tạo admin user
python manage.py createsuperuser

# 8. Chạy dev server
python manage.py runserver
```

### Mỗi lần sau
```bash
source venv/bin/activate
python manage.py runserver
```

### Celery (terminal riêng)
```bash
source venv/bin/activate
celery -A config.celery worker -l info
```

### Xem interactive API docs
```
http://localhost:8000/api/docs/
http://localhost:8000/admin/
```

---

## 4. Quy ước code

### Models
- PK: `id = UUIDField(primary_key=True, default=uuid.uuid4, editable=False)`
- Timestamps: `created_at` (default=timezone.now) + `updated_at` (auto_now=True)
- String representation: `__str__` luôn readable
- Meta: khai báo `db_table` explicit, `ordering` mặc định

### Serializers
- **Không lấy user từ data** — luôn `validated_data['user'] = self.context['request'].user` trong `create()`
- Computed fields (spent, progress_percent) → `SerializerMethodField`
- Validate ownership: account/category phải thuộc user trong `validate()`
- read_only_fields: `id`, `created_at`, `updated_at` và mọi field auto-computed

### Views
- **Ownership filter bắt buộc:** `get_queryset()` luôn filter `user=self.request.user`
- Generic views ưu tiên: `ListCreateAPIView`, `RetrieveUpdateDestroyAPIView`
- Custom logic: dùng `APIView`
- Không expose sensitive data: `access_token_encrypted`, `password`, `two_factor_secret`

### URLs
- Dùng `uuid:pk` cho UUID PK: `path('<uuid:pk>/', ...)`
- Naming convention: `<app>-<action>` — ví dụ: `transaction-list`, `budget-detail`

### Enums
- Luôn dùng `TextChoices` thay vì string cứng
- Đặt trong `models.py` của app

---

## 5. Thêm feature mới

### Thêm field vào model có sẵn
```bash
# 1. Sửa model trong apps/<app>/models.py
# 2. Tạo migration
python manage.py makemigrations <app>
# 3. Kiểm tra migration
python manage.py showmigrations
# 4. Apply
python manage.py migrate
# 5. Cập nhật serializer nếu cần expose field
```

### Thêm endpoint mới
```
1. Thêm view vào apps/<app>/views.py
2. Thêm URL vào apps/<app>/urls.py
3. Nếu cần URL mới ở root → config/urls.py
```

### Thêm app Django mới
```bash
# 1. Tạo thư mục
mkdir -p backend/apps/<new_app>
touch backend/apps/<new_app>/__init__.py

# 2. Tạo models.py, serializers.py, views.py, urls.py, admin.py

# 3. Đăng ký trong config/settings/base.py
LOCAL_APPS = [
    ...
    'apps.<new_app>',
]

# 4. Wire URL vào config/urls.py
path('api/v1/<new>/', include('apps.<new_app>.urls')),

# 5. Migrate
python manage.py makemigrations <new_app>
python manage.py migrate
```

### Thêm Celery task
```python
# apps/<app>/tasks.py
from config.celery import app

@app.task
def my_task(user_id):
    ...

# Gọi async:
my_task.delay(user_id)

# Gọi scheduled (celery beat):
# config/celery.py → app.conf.beat_schedule
```

### Thêm trang frontend
Xem `.stitch/next-prompt.md` và `.stitch/SITE.md` để chạy Stitch loop.

---

## 6. Tech Stack

### Backend
| Package | Version | Dùng để |
|---------|---------|---------|
| Django | 5.1.4 | Web framework |
| djangorestframework | 3.15.2 | REST API |
| djangorestframework-simplejwt | 5.3.1 | JWT auth |
| django-cors-headers | 4.6.0 | CORS cho frontend |
| django-filter | 24.3 | Filter params |
| django-environ | 0.11.2 | .env parsing |
| psycopg2-binary | 2.9.10 | PostgreSQL adapter |
| drf-spectacular | 0.27.2 | Swagger/OpenAPI docs |
| celery | 5.4.0 | Async tasks |
| redis | 5.2.1 | Celery broker |
| Pillow | 11.1.0 | Avatar image upload |
| cryptography | 44.0.0 | Fernet encrypt (2FA, bank tokens) |
| pyotp | 2.9.0 | TOTP 2FA |

### Frontend
| | |
|-|-|
| HTML | Static files, no build step |
| Tailwind CSS | CDN via `cdn.tailwindcss.com` |
| Material Symbols | Google Fonts icon set |
| Inter | Google Fonts typeface |

---

## 7. Environment Variables

File: `backend/.env` (copy từ `.env.example`)

| Variable | Bắt buộc | Ví dụ |
|----------|----------|-------|
| `SECRET_KEY` | ✅ | `django-insecure-...` |
| `DEBUG` | ✅ | `True` (dev) / `False` (prod) |
| `DATABASE_URL` | ✅ | `postgres://user:pass@localhost:5432/finpremium` |
| `REDIS_URL` | ✅ | `redis://localhost:6379/0` |
| `ALLOWED_HOSTS` | ✅ | `localhost,127.0.0.1` |
| `CORS_ALLOWED_ORIGINS` | ✅ | `http://localhost:3000` |
| `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | ❌ | `60` (default) |
| `JWT_REFRESH_TOKEN_LIFETIME_DAYS` | ❌ | `30` (default) |
| `ENCRYPTION_KEY` | ✅ prod | Fernet key 32 bytes base64 |
| `AWS_ACCESS_KEY_ID` | ✅ prod | S3 storage |
| `AWS_SECRET_ACCESS_KEY` | ✅ prod | S3 storage |
| `AWS_STORAGE_BUCKET_NAME` | ✅ prod | `finpremium-media` |
| `PLAID_CLIENT_ID` | ✅ khi dùng Plaid | |
| `PLAID_SECRET` | ✅ khi dùng Plaid | |
| `PLAID_ENV` | ❌ | `sandbox` (default) |

**Tạo ENCRYPTION_KEY:**
```python
from cryptography.fernet import Fernet
print(Fernet.generate_key().decode())
```

---

## 8. Frontend Build Loop (Stitch)

Dùng để tạo/chỉnh sửa HTML pages với AI.

### Files liên quan
```
.stitch/metadata.json   → project ID + screen IDs
.stitch/DESIGN.md       → design system (tokens, components) — đọc trước khi prompt
.stitch/SITE.md         → sitemap + roadmap + design issues backlog
.stitch/next-prompt.md  → task hiện tại
.stitch/designs/        → staging area (output từ Stitch trước khi move vào site/public/)
```

### Loop
```
1. Đọc next-prompt.md    → lấy page name + prompt
2. Đọc SITE.md           → check không tạo lại page đã có [x]
3. Đọc DESIGN.md Section 7 → paste vào prompt (bắt buộc)
4. Generate via Stitch MCP
5. Download → .stitch/designs/{page}.html
6. Move → site/public/{page}.html, fix paths, wire navigation
7. Update SITE.md        → mark [x]
8. Update next-prompt.md → baton cho lần sau
9. Update metadata.json  → thêm screen ID mới
```

### Design tokens (bắt buộc cho mọi page)
```
Brand:      #2563EB (Sapphire Blue)
Background: #F8FAFC
Cards:      #FFFFFF, border 1px #E5E7EB, radius 12px
Sidebar:    #EFF3F8, width 200px fixed
Positive:   #10B981 | Danger/CTA: #EF4444
Upsell card bg: #1E293B (navy)
Font: Inter
```
