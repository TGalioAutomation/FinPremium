# FinPremium — Documentation Index

> Tài liệu tham khảo nhanh. Mỗi file tập trung một chủ đề.

| File | Nội dung |
|------|---------|
| [api.md](./api.md) | Toàn bộ API endpoints — request, response, filter params, error codes |
| [database.md](./database.md) | Schema 17 bảng, quan hệ ERD, index, business rules |
| [project.md](./project.md) | Cấu trúc thư mục, quy ước đặt tên, cách thêm feature mới, setup môi trường |

---

## Cheat Sheet nhanh

### Base URL
```
http://localhost:8000/api/v1/
```

### Auth header (mọi request sau login)
```
Authorization: Bearer <access_token>
```

### Interactive docs
```
http://localhost:8000/api/docs/     ← Swagger UI
http://localhost:8000/api/redoc/    ← ReDoc
http://localhost:8000/api/schema/   ← OpenAPI JSON
```

### Lệnh thường dùng
```bash
python manage.py runserver           # dev server
python manage.py migrate             # apply migrations
python manage.py seed_categories     # seed system categories
python manage.py makemigrations      # tạo migration mới
celery -A config.celery worker -l info  # async worker
```
