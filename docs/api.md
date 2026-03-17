# FinPremium — API Reference

**Base URL:** `http://localhost:8000/api/v1`
**Format:** JSON
**Auth:** JWT Bearer Token

---

## Mục lục

1. [Authentication](#1-authentication)
2. [User & Profile](#2-user--profile)
3. [Accounts](#3-accounts)
4. [Transactions](#4-transactions)
5. [Budgets & Goals](#5-budgets--goals)
6. [Recurring Payments](#6-recurring-payments)
7. [Notifications](#7-notifications)
8. [AI Insights](#8-ai-insights)
9. [Exports](#9-exports)
10. [Error Codes](#10-error-codes)
11. [Filter & Pagination](#11-filter--pagination)

---

## 1. Authentication

### POST `/auth/register/`
Tạo tài khoản mới. Trả về JWT tokens ngay lập tức.

**Request**
```json
{
  "email": "alex@example.com",
  "full_name": "Alex Rivera",
  "password": "Str0ng!Pass",
  "password2": "Str0ng!Pass"
}
```

**Response `201`**
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "alex@example.com",
    "full_name": "Alex Rivera",
    "plan": "free",
    "is_premium": false
  },
  "access": "<access_token>",
  "refresh": "<refresh_token>"
}
```

---

### POST `/auth/login/`
Đăng nhập, nhận JWT tokens.

**Request**
```json
{ "email": "alex@example.com", "password": "Str0ng!Pass" }
```

**Response `200`**
```json
{ "access": "<access_token>", "refresh": "<refresh_token>" }
```

---

### POST `/auth/token/refresh/`
Làm mới access token bằng refresh token.

**Request**
```json
{ "refresh": "<refresh_token>" }
```

**Response `200`**
```json
{ "access": "<new_access_token>", "refresh": "<new_refresh_token>" }
```

---

### POST `/auth/logout/`
Blacklist refresh token (vô hiệu hoá).

**Request**
```json
{ "refresh": "<refresh_token>" }
```

**Response `204`** — No Content

---

### POST `/auth/change-password/`
Đổi mật khẩu (đã đăng nhập).

**Request**
```json
{
  "current_password": "OldPass!1",
  "new_password": "NewPass!2",
  "new_password2": "NewPass!2"
}
```

**Response `200`**
```json
{ "detail": "Password changed successfully." }
```

---

### POST `/auth/password-reset/`
Gửi email reset mật khẩu.

**Request** `{ "email": "alex@example.com" }`
**Response `200`** `{ "detail": "If that email exists, a reset link has been sent." }`

---

### POST `/auth/password-reset/confirm/`
**Request** `{ "token": "<reset_token>", "new_password": "NewPass!1" }`
**Response `200`** `{ "detail": "Password reset successful." }`

---

## 2. User & Profile

> Tất cả endpoints trong nhóm này yêu cầu `Authorization: Bearer <token>`

### GET `/users/me/`
Lấy thông tin user hiện tại.

**Response `200`**
```json
{
  "id": "550e8400-...",
  "email": "alex@example.com",
  "full_name": "Alex Rivera",
  "phone_number": "+1 555 000 0000",
  "bio": "",
  "avatar": "https://...",
  "plan": "premium",
  "billing_cycle": "monthly",
  "plan_expires_at": "2026-04-07T00:00:00Z",
  "currency": "USD",
  "language": "en",
  "timezone": "America/New_York",
  "two_factor_enabled": false,
  "is_premium": true,
  "created_at": "2026-01-01T00:00:00Z"
}
```

---

### PATCH `/users/me/`
Cập nhật profile. Chỉ gửi các field cần thay đổi.

**Request**
```json
{
  "full_name": "Alex R.",
  "phone_number": "+1 555 111 2222",
  "currency": "VND",
  "timezone": "Asia/Ho_Chi_Minh"
}
```

---

### GET `/users/me/settings/`
Lấy cài đặt notification và display.

**Response `200`**
```json
{
  "notif_budget_alerts": true,
  "notif_unusual_spending": true,
  "notif_bill_reminders": true,
  "notif_goal_milestones": true,
  "notif_weekly_summary": true,
  "notif_email": true,
  "notif_push": false,
  "theme": "light",
  "date_format": "MMM DD, YYYY",
  "number_format": "1,234.56"
}
```

### PATCH `/users/me/settings/`
Cập nhật settings. Ví dụ: tắt email notification.

```json
{ "notif_email": false, "theme": "dark" }
```

---

### GET `/users/me/onboarding/`
Trạng thái wizard onboarding (4 bước).

**Response `200`**
```json
{
  "current_step": 2,
  "completed_at": null,
  "skipped": false,
  "is_complete": false
}
```

### PATCH `/users/me/onboarding/`
Tiến sang bước tiếp theo.

```json
{ "current_step": 3 }
```

---

### GET `/users/me/sessions/`
Danh sách phiên đăng nhập đang hoạt động.

**Response `200`**
```json
[
  {
    "id": "abc-...",
    "device_name": "Chrome on macOS",
    "ip_address": "192.168.1.1",
    "last_active": "2026-03-07T10:00:00Z",
    "expires_at": "2026-04-07T10:00:00Z",
    "is_active": true
  }
]
```

### DELETE `/users/me/sessions/<uuid>/`
Thu hồi một phiên cụ thể. **Response `204`**

---

### GET `/users/me/subscription/history/`
Lịch sử nâng/hạ cấp plan.

**Response `200`**
```json
[
  {
    "event": "upgraded",
    "from_plan": "free",
    "to_plan": "premium",
    "billing_cycle": "monthly",
    "amount_paid": "9.99",
    "created_at": "2026-03-01T00:00:00Z"
  }
]
```

---

### POST `/users/me/subscription/upgrade/`
Nâng/hạ cấp plan.

**Request**
```json
{
  "plan": "premium",
  "billing_cycle": "annual",
  "payment_ref": "stripe_charge_abc123"
}
```

**Response `200`** — trả về user object đã cập nhật.

---

## 3. Accounts

### GET `/accounts/`
Danh sách tài khoản ngân hàng của user.

**Response `200`**
```json
[
  {
    "id": "...",
    "institution_name": "Chase",
    "account_name": "Chase Sapphire",
    "account_type": "checking",
    "last4": "4242",
    "balance": "12450.00",
    "currency": "USD",
    "status": "connected",
    "is_primary": true,
    "last_synced_at": "2026-03-07T08:00:00Z"
  }
]
```

### POST `/accounts/`
Thêm tài khoản thủ công (không qua Plaid).

**Request**
```json
{
  "institution_name": "Bank of America",
  "account_name": "BoA Savings",
  "account_type": "savings",
  "last4": "9876",
  "balance": "4821.50",
  "currency": "USD"
}
```

### GET|PATCH|DELETE `/accounts/<uuid>/`
Xem / sửa / xoá một tài khoản.

---

### GET `/accounts/totals/`
KPI tổng hợp cho Dashboard.

**Response `200`**
```json
{
  "total_assets": "17271.50",
  "total_credit_used": "1200.00",
  "net_balance": "16071.50",
  "account_count": 3
}
```

---

### GET `/accounts/connections/`
Danh sách kết nối ngân hàng qua Plaid.

### DELETE `/accounts/connections/<uuid>/`
Ngắt kết nối. **Response `204`**

---

### GET `/accounts/payment-methods/`
Danh sách phương thức thanh toán.

**Response `200`**
```json
[
  {
    "id": "...",
    "type": "credit_card",
    "display_name": "Visa ***4242",
    "last4": "4242",
    "brand": "Visa",
    "is_default": true
  },
  {
    "type": "apple_pay",
    "display_name": "Apple Pay",
    "is_default": false
  }
]
```

### POST `/accounts/payment-methods/`
```json
{
  "type": "debit_card",
  "display_name": "Mastercard ***9876",
  "last4": "9876",
  "brand": "Mastercard",
  "is_default": false
}
```

### GET|PATCH|DELETE `/accounts/payment-methods/<uuid>/`

---

## 4. Transactions

### GET `/transactions/`
Danh sách giao dịch với filter, search, sort, phân trang.

**Query params**

| Param | Type | Ví dụ | Mô tả |
|-------|------|-------|-------|
| `date_from` | date | `2026-01-01` | Từ ngày |
| `date_to` | date | `2026-03-31` | Đến ngày |
| `amount_min` | number | `10` | Số tiền tối thiểu |
| `amount_max` | number | `500` | Số tiền tối đa |
| `merchant` | string | `coffee` | Tìm kiếm merchant (icontains) |
| `type` | string | `debit` / `credit` | Loại giao dịch |
| `status` | string | `completed` | Trạng thái |
| `category` | uuid | `abc-...` | Lọc theo category |
| `account` | uuid | `abc-...` | Lọc theo account |
| `is_recurring` | bool | `true` | Chỉ recurring |
| `search` | string | `uber` | Tìm trong merchant + description + note |
| `ordering` | string | `-date` / `amount` | Sắp xếp |
| `page` | int | `2` | Trang (25 items/trang) |

**Ví dụ request**
```
GET /transactions/?date_from=2026-03-01&type=debit&ordering=-amount&page=1
```

**Response `200`**
```json
{
  "count": 48,
  "next": "http://localhost:8000/api/v1/transactions/?page=2",
  "previous": null,
  "results": [
    {
      "id": "...",
      "date": "2026-03-07",
      "merchant": "Blue Bottle Coffee",
      "description": "",
      "amount": "6.50",
      "type": "debit",
      "signed_amount": "-6.50",
      "status": "completed",
      "category_name": "Food & Dining",
      "category_color": "#10B981",
      "account_name": "Chase Sapphire",
      "note": "",
      "is_recurring": false
    }
  ]
}
```

### POST `/transactions/`
Tạo giao dịch mới.

**Request**
```json
{
  "date": "2026-03-07",
  "merchant": "Blue Bottle Coffee",
  "amount": "6.50",
  "type": "debit",
  "category": "<category_uuid>",
  "account": "<account_uuid>",
  "note": "Morning coffee"
}
```

### GET|PATCH|DELETE `/transactions/<uuid>/`

---

### GET `/transactions/categories/`
Tất cả categories (system + custom của user).

**Response `200`**
```json
[
  { "id": "...", "name": "Food & Dining", "icon": "restaurant", "color": "#10B981", "is_system": true },
  { "id": "...", "name": "Transport",     "icon": "directions_car", "color": "#F97316", "is_system": true },
  { "id": "...", "name": "My Category",  "icon": "star",            "color": "#FF0000", "is_system": false }
]
```

### POST `/transactions/categories/`
Tạo custom category.

```json
{ "name": "Pets", "icon": "pets", "color": "#F59E0B" }
```

### GET|PATCH|DELETE `/transactions/categories/<uuid>/`
Chỉ edit/delete được custom category của mình. System category → `403`.

---

### GET `/transactions/analytics/by-category/`
Tổng chi tiêu theo category trong khoảng thời gian.

**Query params:** `date_from`, `date_to`

**Response `200`**
```json
[
  {
    "category_id": "...",
    "category_name": "Food & Dining",
    "category_color": "#10B981",
    "total": "420.50",
    "count": 18,
    "percentage": 34.2
  },
  {
    "category_name": "Transport",
    "total": "280.00",
    "percentage": 22.8
  }
]
```

---

### GET `/transactions/analytics/monthly-trend/`
Thu nhập vs chi tiêu theo tháng.

**Query params:** `months` (default: `6`)

**Response `200`**
```json
[
  { "month": "2026-01-01", "income": "5200.00", "expenses": "3100.00", "net": "2100.00" },
  { "month": "2026-02-01", "income": "5200.00", "expenses": "3450.00", "net": "1750.00" },
  { "month": "2026-03-01", "income": "5200.00", "expenses": "4250.00", "net": "950.00" }
]
```

---

### GET `/transactions/analytics/dashboard/`
KPI tháng hiện tại cho Dashboard.

**Response `200`**
```json
{
  "monthly_spend": "4250.00",
  "monthly_income": "5200.00",
  "daily_average": "141.67",
  "month": "2026-03-01"
}
```

---

## 5. Budgets & Goals

### GET `/budgets/`
Danh sách budget. `spent` và `progress_percent` được tính động.

**Response `200`**
```json
[
  {
    "id": "...",
    "name": "Food Budget March",
    "amount": "600.00",
    "spent": "420.50",
    "remaining": "179.50",
    "progress_percent": 70.1,
    "period": "monthly",
    "start_date": "2026-03-01",
    "end_date": "2026-03-31",
    "status": "on_track",
    "category_name": "Food & Dining"
  }
]
```

### POST `/budgets/`
```json
{
  "name": "Transport Budget",
  "amount": "300.00",
  "period": "monthly",
  "start_date": "2026-03-01",
  "end_date": "2026-03-31",
  "category": "<category_uuid>"
}
```

### GET|PATCH|DELETE `/budgets/<uuid>/`

---

### GET `/budgets/goals/`
Mục tiêu tiết kiệm (Vacation Fund, Emergency Fund...).

**Response `200`**
```json
[
  {
    "id": "...",
    "name": "Vacation Fund",
    "target_amount": "3000.00",
    "current_amount": "1250.00",
    "remaining_amount": "1750.00",
    "progress_percent": 41.7,
    "deadline": "2026-08-01",
    "status": "in_progress",
    "icon": "flight",
    "color": "#0EA5E9"
  }
]
```

### POST `/budgets/goals/`
```json
{
  "name": "Emergency Fund",
  "target_amount": "10000.00",
  "deadline": "2026-12-31",
  "icon": "savings",
  "color": "#10B981"
}
```

### POST `/budgets/goals/<uuid>/contribute/`
Nộp tiền vào goal. Tự động cập nhật status → `completed` khi đạt mục tiêu.

**Request** `{ "amount": "250.00" }`
**Response `200`** — Goal object đã cập nhật.

---

## 6. Recurring Payments

### GET `/recurring/`
Danh sách thanh toán định kỳ / subscriptions.

**Query params:** `status` (`active`/`paused`/`cancelled`), `frequency`

**Response `200`**
```json
[
  {
    "id": "...",
    "merchant": "Netflix",
    "amount": "15.99",
    "frequency": "monthly",
    "next_due_date": "2026-03-15",
    "days_until_due": 8,
    "status": "active",
    "auto_pay": true,
    "category_name": "Entertainment"
  }
]
```

### POST `/recurring/`
```json
{
  "merchant": "Spotify",
  "amount": "9.99",
  "frequency": "monthly",
  "next_due_date": "2026-03-20",
  "category": "<category_uuid>",
  "account": "<account_uuid>",
  "auto_pay": true
}
```

### GET|PATCH|DELETE `/recurring/<uuid>/`

### POST `/recurring/<uuid>/pause/`
Toggle pause/resume. Không cần body.
**Response `200`** — Recurring object với status mới.

---

### GET `/recurring/summary/`
Tổng hợp cho widget trên trang Recurring.

**Response `200`**
```json
{
  "total_monthly": "143.86",
  "active_count": 7,
  "due_this_week": 2
}
```

---

## 7. Notifications

### GET `/notifications/`
**Query params:** `type`, `is_read` (`true`/`false`)

**Response `200`**
```json
[
  {
    "id": "...",
    "type": "budget_alert",
    "title": "Food budget at 70%",
    "body": "You've spent $420 of your $600 food budget.",
    "is_read": false,
    "action_url": "/budgets/<uuid>/",
    "metadata": { "budget_id": "...", "percent": 70 },
    "created_at": "2026-03-07T09:30:00Z"
  }
]
```

### GET `/notifications/unread-count/`
**Response** `{ "unread_count": 3 }`

### POST `/notifications/mark-all-read/`
**Response** `{ "detail": "All notifications marked as read." }`

### PATCH `/notifications/<uuid>/read/`
Mark một notification là đã đọc.
**Response `200`** — Notification object với `is_read: true`.

---

## 8. AI Insights

### GET `/insights/`
Danh sách insight còn hiệu lực, chưa bị dismiss.

**Query params:** `type`

**Response `200`**
```json
[
  {
    "id": "...",
    "type": "saving_opportunity",
    "title": "Có thể tiết kiệm $45/tháng",
    "body": "Bạn đang chi $145 cho 5 subscriptions streaming. Xem xét gộp lại.",
    "cta_label": "Xem Subscriptions",
    "cta_url": "/recurring/",
    "score": 87,
    "is_dismissed": false,
    "generated_at": "2026-03-07T08:00:00Z",
    "expires_at": "2026-03-14T08:00:00Z"
  }
]
```

### POST `/insights/generate/`
Trigger async tạo insights mới (Celery).
**Response `202`** `{ "detail": "Insight generation queued. Check back shortly." }`

### POST `/insights/<uuid>/dismiss/`
Ẩn insight. **Response `204`**

---

## 9. Exports

### GET `/exports/`
Lịch sử các lần export.

**Response `200`**
```json
[
  {
    "id": "...",
    "format": "csv",
    "status": "completed",
    "date_from": "2026-01-01",
    "date_to": "2026-03-31",
    "file_url": "https://s3.amazonaws.com/...",
    "file_size": 24576,
    "requested_at": "2026-03-07T10:00:00Z",
    "completed_at": "2026-03-07T10:00:15Z"
  }
]
```

### POST `/exports/request/`
Yêu cầu export (async — poll status bằng GET detail).

**Request**
```json
{
  "format": "csv",
  "date_from": "2026-01-01",
  "date_to": "2026-03-31",
  "filters": {
    "type": "debit",
    "category_ids": ["<uuid1>", "<uuid2>"]
  }
}
```

**Response `201`** — ExportJob với `status: "queued"`

### GET `/exports/<uuid>/`
Poll trạng thái job. Khi `status == "completed"`, dùng `file_url` để download.

---

## 10. Error Codes

| HTTP Code | Meaning | Khi nào xảy ra |
|-----------|---------|----------------|
| `400` | Bad Request | Validation lỗi — xem field `errors` |
| `401` | Unauthorized | Không có token / token hết hạn |
| `403` | Forbidden | Token hợp lệ nhưng không có quyền |
| `404` | Not Found | Resource không tồn tại hoặc thuộc user khác |
| `422` | Unprocessable | Logic validation (ví dụ: end_date < start_date) |
| `500` | Server Error | Lỗi server — xem log |

**Format lỗi validation (`400`)**
```json
{
  "email": ["This field is required."],
  "password": ["This password is too short."]
}
```

**Format lỗi non-field (`400`)**
```json
{
  "non_field_errors": ["Passwords do not match."]
}
```

---

## 11. Filter & Pagination

### Pagination
Tất cả list endpoints đều trả về dạng:
```json
{
  "count": 100,
  "next": "http://.../api/v1/transactions/?page=2",
  "previous": null,
  "results": [ ... ]
}
```
Mặc định: **25 items/trang**. Dùng `?page=<n>` để chuyển trang.

### Search
`?search=<keyword>` — tìm trong các text field được khai báo.

| Endpoint | Search fields |
|----------|--------------|
| `/transactions/` | merchant, description, note |
| `/recurring/` | merchant, description |

### Ordering
`?ordering=<field>` — thêm `-` để giảm dần.

```
?ordering=-date        ← mới nhất trước
?ordering=amount       ← nhỏ nhất trước
?ordering=-amount      ← lớn nhất trước
```

### Kết hợp nhiều filter
```
GET /transactions/?date_from=2026-03-01&type=debit&category=<uuid>&ordering=-amount&page=1
```
