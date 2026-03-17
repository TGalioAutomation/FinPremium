# FinPremium — Database Reference

**Engine:** PostgreSQL 15+
**ORM:** Django 5.1

---

## Mục lục

1. [ERD — Sơ đồ quan hệ](#1-erd--sơ-đồ-quan-hệ)
2. [Bảng chi tiết](#2-bảng-chi-tiết)
3. [Business Rules](#3-business-rules)
4. [Index quan trọng](#4-index-quan-trọng)

---

## 1. ERD — Sơ đồ quan hệ

```
users (1 user = 1 người dùng)
 │
 ├──1:1── user_settings          preferences, notification toggles
 ├──1:1── onboarding_progress    wizard 4 bước
 ├──1:N── user_sessions          active login sessions
 ├──1:N── auth_tokens            refresh / reset / verify tokens
 ├──1:N── subscription_history   plan upgrade/downgrade log
 │
 ├──1:N── bank_connections       OAuth Plaid tokens
 │         └──1:N── accounts     tài khoản ngân hàng/thẻ
 │                    └──1:N── payment_methods
 │
 ├──1:N── categories (custom)    ← categories cũng có loại system (user=NULL)
 │
 ├──1:N── transactions
 │         ├── category   → categories
 │         ├── account    → accounts
 │         └── recurring  → recurring_payments
 │
 ├──1:N── budgets                → category
 ├──1:N── savings_goals
 ├──1:N── recurring_payments     → category, account
 ├──1:N── notifications
 ├──1:N── ai_insights
 └──1:N── export_jobs
```

---

## 2. Bảng chi tiết

### `users`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | auto `uuid4` |
| `email` | VARCHAR(255) UNIQUE | username field |
| `password` | TEXT | bcrypt hash |
| `full_name` | VARCHAR(100) | |
| `phone_number` | VARCHAR(20) | optional |
| `bio` | TEXT | optional |
| `avatar` | ImageField | upload to `avatars/` |
| `plan` | ENUM | `free` / `premium` |
| `billing_cycle` | ENUM | `monthly` / `annual` / NULL |
| `plan_expires_at` | TIMESTAMPTZ | NULL nếu free |
| `currency` | CHAR(3) | ISO 4217, default `USD` |
| `language` | VARCHAR(10) | default `en` |
| `timezone` | VARCHAR(50) | default `America/New_York` |
| `two_factor_enabled` | BOOL | default FALSE |
| `two_factor_secret` | TEXT | Fernet-encrypted TOTP |
| `is_active` | BOOL | soft delete |
| `created_at` | TIMESTAMPTZ | |
| `updated_at` | TIMESTAMPTZ | auto_now |

---

### `user_settings` (1:1 với users)
| Column | Type | Default |
|--------|------|---------|
| `user_id` | UUID FK | PK + FK |
| `notif_budget_alerts` | BOOL | TRUE |
| `notif_unusual_spending` | BOOL | TRUE |
| `notif_bill_reminders` | BOOL | TRUE |
| `notif_goal_milestones` | BOOL | TRUE |
| `notif_weekly_summary` | BOOL | TRUE |
| `notif_email` | BOOL | TRUE |
| `notif_push` | BOOL | FALSE |
| `theme` | VARCHAR(10) | `light` |
| `date_format` | VARCHAR(20) | `MMM DD, YYYY` |
| `number_format` | VARCHAR(10) | `1,234.56` |

---

### `onboarding_progress` (1:1 với users)
| Column | Type | Ghi chú |
|--------|------|---------|
| `user_id` | UUID PK FK | |
| `current_step` | SMALLINT | 1=Welcome, 2=Connect, 3=Personalize, 4=Done |
| `completed_at` | TIMESTAMPTZ | NULL = chưa hoàn thành |
| `skipped` | BOOL | user bấm "Skip Setup" |
| `metadata` | JSONB | lựa chọn từng bước |

---

### `user_sessions`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `device_name` | VARCHAR(100) | `Chrome on macOS` |
| `ip_address` | INET | |
| `expires_at` | TIMESTAMPTZ | |
| `revoked_at` | TIMESTAMPTZ | NULL = còn hiệu lực |
| `last_active` | TIMESTAMPTZ | |

**is_active** = `revoked_at IS NULL AND expires_at > NOW()`

---

### `auth_tokens`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `token_hash` | TEXT UNIQUE | bcrypt hash — không lưu raw |
| `type` | ENUM | `refresh` / `reset_password` / `verify_email` |
| `expires_at` | TIMESTAMPTZ | |
| `used_at` | TIMESTAMPTZ | NULL = chưa dùng |

---

### `subscription_history`
| Column | Type |
|--------|------|
| `id` | UUID PK |
| `user_id` | UUID FK |
| `event` | ENUM: `upgraded` / `downgraded` / `cancelled` / `renewed` / `trial_started` |
| `from_plan` | ENUM: `free` / `premium` / NULL |
| `to_plan` | ENUM: `free` / `premium` |
| `billing_cycle` | ENUM |
| `amount_paid` | DECIMAL(8,2) |
| `payment_ref` | VARCHAR(100) | Stripe charge ID |

---

### `bank_connections`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `provider` | VARCHAR(50) | `plaid` / `yodlee` |
| `provider_item_id` | TEXT UNIQUE | Plaid item_id |
| `access_token_encrypted` | TEXT | Fernet-encrypted |
| `institution_name` | VARCHAR(100) | |
| `status` | ENUM | `active` / `expired` / `revoked` / `error` |
| `last_synced_at` | TIMESTAMPTZ | |

**Quan trọng:** Không bao giờ expose `access_token_encrypted` qua API.

---

### `accounts`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `connection_id` | UUID FK NULL | → bank_connections |
| `institution_name` | VARCHAR(100) | `Chase`, `Bank of America` |
| `account_name` | VARCHAR(100) | `Chase Sapphire` |
| `account_type` | ENUM | `checking` / `savings` / `credit` / `investment` / `cash` |
| `last4` | CHAR(4) | |
| `balance` | DECIMAL(15,2) | |
| `currency` | CHAR(3) | |
| `status` | ENUM | `connected` / `disconnected` / `error` / `pending` |
| `is_primary` | BOOL | |

---

### `payment_methods`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `account_id` | UUID FK NULL | thẻ liên kết account |
| `type` | ENUM | `credit_card` / `debit_card` / `apple_pay` / `google_pay` / `bank_transfer` / `cash` |
| `display_name` | VARCHAR(100) | `Visa ***4242` |
| `last4` | CHAR(4) | |
| `brand` | VARCHAR(20) | `Visa` / `Mastercard` |
| `is_default` | BOOL | chỉ 1 per user |

**Logic:** Khi set `is_default=True`, tất cả payment_method khác của user tự động `is_default=False` (override trong `save()`).

---

### `categories`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK **NULL** | NULL = system category |
| `name` | VARCHAR(100) | |
| `icon` | VARCHAR(50) | Material Symbol name |
| `color` | CHAR(7) | hex `#RRGGBB` |
| `is_system` | BOOL | TRUE = không xoá được |

**Unique constraint:** `(user_id, name)` — user không tạo trùng tên.

**System categories được seed bằng:**
```bash
python manage.py seed_categories
```

| Name | Icon | Color |
|------|------|-------|
| Food & Dining | restaurant | `#10B981` |
| Transport | directions_car | `#F97316` |
| Shopping | shopping_bag | `#2563EB` |
| Utilities | bolt | `#6B7280` |
| Entertainment | movie | `#8B5CF6` |
| Health | favorite | `#EF4444` |
| Travel | flight | `#0EA5E9` |
| Education | school | `#D97706` |
| Income | payments | `#10B981` |
| Savings | savings | `#2563EB` |
| Subscriptions | subscriptions | `#A855F7` |
| Other | more_horiz | `#9CA3AF` |

---

### `transactions`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `account_id` | UUID FK NULL | |
| `category_id` | UUID FK NULL | |
| `recurring_id` | UUID FK NULL | → recurring_payments |
| `date` | DATE | ngày giao dịch |
| `merchant` | VARCHAR(255) | |
| `description` | TEXT | |
| `amount` | DECIMAL(12,2) | **luôn dương** |
| `type` | ENUM | `debit` (chi) / `credit` (thu) |
| `status` | ENUM | `completed` / `pending` / `failed` / `cancelled` |
| `note` | TEXT | ghi chú thêm |
| `is_recurring` | BOOL | |

**signed_amount** (property): `-amount` nếu debit, `+amount` nếu credit.

---

### `budgets`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `category_id` | UUID FK NULL | |
| `name` | VARCHAR(100) | |
| `amount` | DECIMAL(12,2) | giới hạn budget |
| `period` | ENUM | `weekly` / `monthly` / `quarterly` / `yearly` |
| `start_date` | DATE | |
| `end_date` | DATE | must > start_date |
| `status` | ENUM | `on_track` / `at_risk` / `over_budget` / `completed` |

**spent** được tính động: `SUM(transactions.amount WHERE category=X AND date BETWEEN start/end AND type=debit)`

---

### `savings_goals`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `name` | VARCHAR(100) | `Vacation Fund` |
| `target_amount` | DECIMAL(12,2) | |
| `current_amount` | DECIMAL(12,2) | default 0 |
| `deadline` | DATE | NULL = không deadline |
| `status` | ENUM | `in_progress` / `completed` / `paused` |
| `icon` | VARCHAR(50) | Material Symbol |
| `color` | CHAR(7) | hex |

**progress_percent** = `min(current / target * 100, 100)` — computed property.
**Auto-complete:** khi `contribute()` → `current >= target` → status = `completed`.

---

### `recurring_payments`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `account_id` | UUID FK NULL | |
| `category_id` | UUID FK NULL | |
| `merchant` | VARCHAR(255) | |
| `amount` | DECIMAL(12,2) | |
| `frequency` | ENUM | `daily` / `weekly` / `biweekly` / `monthly` / `quarterly` / `yearly` |
| `next_due_date` | DATE | |
| `last_charged_at` | DATE | NULL = chưa charge |
| `status` | ENUM | `active` / `paused` / `cancelled` |
| `auto_pay` | BOOL | |

**Tính monthly equivalent:**
```python
MONTHLY_MULTIPLIER = {
    'daily': 30, 'weekly': 4.33, 'biweekly': 2.17,
    'monthly': 1, 'quarterly': 0.33, 'yearly': 0.083
}
```

---

### `notifications`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `type` | ENUM | `budget_alert` / `unusual_spending` / `bill_reminder` / `goal_milestone` / `account_sync` / `system` / `tip` |
| `title` | VARCHAR(255) | |
| `body` | TEXT | |
| `is_read` | BOOL | default FALSE |
| `action_url` | TEXT | link khi click |
| `metadata` | JSONB | payload tùy type |

**Ví dụ metadata:**
```json
// budget_alert
{ "budget_id": "...", "percent": 85, "spent": 510, "limit": 600 }

// bill_reminder
{ "recurring_id": "...", "days_until_due": 3, "amount": 15.99 }

// goal_milestone
{ "goal_id": "...", "milestone": 50, "name": "Vacation Fund" }
```

---

### `ai_insights`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `type` | ENUM | `spending_trend` / `budget_suggestion` / `saving_opportunity` / `unusual_activity` / `subscription_review` / `category_breakdown` |
| `title` | VARCHAR(255) | |
| `body` | TEXT | |
| `cta_label` | VARCHAR(100) | `Xem Subscriptions` |
| `cta_url` | TEXT | |
| `is_dismissed` | BOOL | |
| `score` | SMALLINT | relevance 0-100 |
| `metadata` | JSONB | supporting data |
| `expires_at` | TIMESTAMPTZ | NULL = không hết hạn |

---

### `export_jobs`
| Column | Type | Ghi chú |
|--------|------|---------|
| `id` | UUID PK | |
| `user_id` | UUID FK | |
| `format` | ENUM | `csv` / `pdf` / `xlsx` |
| `status` | ENUM | `queued` / `processing` / `completed` / `failed` |
| `date_from` | DATE | NULL = tất cả |
| `date_to` | DATE | |
| `filters` | JSONB | `{ "type": "debit", "category_ids": [...] }` |
| `file_url` | TEXT | S3 URL sau khi completed |
| `file_size` | BIGINT | bytes |
| `error_msg` | TEXT | khi failed |
| `requested_at` | TIMESTAMPTZ | |
| `completed_at` | TIMESTAMPTZ | |

---

## 3. Business Rules

| Rule | Mô tả |
|------|-------|
| `transaction.amount > 0` | Amount luôn dương; `type` xác định chiều tiền |
| `budget.spent` | Không lưu DB — tính động mỗi lần query |
| `category.user = NULL` | System category — không xoá, không sửa icon/color |
| `payment_method.is_default` | Chỉ 1 per user — auto unset khi set mới |
| `savings_goal` auto-complete | `current >= target` → status = `completed` |
| `bank_connection.access_token` | Luôn Fernet-encrypt trước khi lưu |
| `user.is_premium` | `plan = premium AND plan_expires_at > NOW()` |
| `transaction` ownership | `user_id` FK — user chỉ thấy data của mình |

---

## 4. Index quan trọng

```sql
-- Transactions: filter by user + date (query phổ biến nhất)
idx_transactions_user_date   ON transactions(user_id, date DESC)

-- Transactions: filter by category (analytics)
idx_transactions_user_cat    ON transactions(user_id, category_id)

-- Recurring: filter by due date
idx_recurring_user_due       ON recurring_payments(user_id, next_due_date)

-- Notifications: unread count
idx_notifications_user_unread ON notifications(user_id, is_read, created_at DESC)

-- AI Insights: active insights
idx_ai_insights_user_active  ON ai_insights(user_id, is_dismissed, generated_at DESC)

-- Sessions: active sessions
idx_sessions_user_active     ON user_sessions(user_id, expires_at)
                              WHERE revoked_at IS NULL
```
