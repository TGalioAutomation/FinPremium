# FinPremium — Personal Finance Dashboard

> A premium personal finance dashboard giving users complete visibility into their financial health — balances, spending, budgets, and transactions — in a clean, trustworthy SaaS interface.

---

## 📸 Screenshots

| Dashboard | Expenses |
|:---------:|:--------:|
| ![Dashboard](.stitch/designs/index.png) | ![Expenses](.stitch/designs/expenses.png) |

| Reports | Accounts |
|:-------:|:--------:|
| ![Reports](.stitch/designs/reports.png) | ![Accounts](.stitch/designs/accounts.png) |

| Transactions | Budget |
|:-----------:|:------:|
| ![Transactions](.stitch/designs/transactions.png) | ![Budget](.stitch/designs/budget.png) |

| Insights | Recurring |
|:--------:|:---------:|
| ![Insights](.stitch/designs/insights.png) | ![Recurring](.stitch/designs/recurring.png) |

---

## 📐 Project Architecture

```
FinPremium/
├── backend/          # Django REST API
├── react-app/        # React + Vite frontend
├── site/public/      # Static HTML pages (Stitch-generated)
├── .stitch/          # Stitch design system & page generation loop
├── .agents/skills/   # Agent skills for automation
└── docs/             # Documentation
```

---

## 🗂️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend (SPA)** | React 19, TypeScript, Vite, TailwindCSS v4 |
| **Backend** | Django 5.1, Django REST Framework |
| **Auth** | JWT (SimpleJWT) + TOTP 2FA |
| **Task Queue** | Celery + Redis |
| **Database** | SQLite (dev) / PostgreSQL (prod) |
| **Storage** | AWS S3 (avatars, exports) |
| **Bank Integration** | Plaid API |
| **API Docs** | drf-spectacular (OpenAPI/Swagger) |
| **Testing** | pytest, Playwright (E2E) |
| **Design Tool** | Google Stitch (AI UI generation) |

---

## 🚀 Getting Started

### Prerequisites

- Python 3.11+
- Node.js 20+
- Redis (for Celery)

### 1. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your values

# Run migrations
python manage.py migrate

# Start development server
python manage.py runserver
```

### 2. Frontend Setup

```bash
cd react-app

# Install dependencies
npm install

# Configure environment
cp .env.example .env   # Set VITE_API_BASE_URL=http://localhost:8000

# Start dev server
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## 🔑 Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | Django secret key |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis broker URL |
| `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | Access token TTL |
| `CORS_ALLOWED_ORIGINS` | Allowed frontend origins |
| `AWS_ACCESS_KEY_ID` | S3 storage key |
| `AWS_SECRET_ACCESS_KEY` | S3 storage secret |
| `ENCRYPTION_KEY` | 32-byte key for 2FA & bank token encryption |
| `PLAID_CLIENT_ID` | Plaid bank integration ID |
| `PLAID_SECRET` | Plaid secret |
| `PLAID_ENV` | `sandbox` / `development` / `production` |

---

## 📦 Backend Apps

| App | Responsibility |
|-----|---------------|
| `users` | User accounts, authentication, profiles |
| `accounts` | Connected bank accounts (Plaid integration) |
| `transactions` | Transaction records, filtering, categories |
| `budgets` | Budget goals and progress tracking |
| `recurring` | Recurring payments and subscriptions |
| `insights` | AI-powered spending insights |
| `notifications` | User notification center |
| `exports` | CSV/PDF data export |

---

## 🖥️ Frontend Pages

| Route | Description |
|-------|-------------|
| `/` | Dashboard — KPI cards, spend chart, recent transactions |
| `/expenses` | Expenses — full transaction list with filters |
| `/accounts` | Connected bank accounts and balances |
| `/transactions` | Paginated, searchable transaction history |
| `/reports` | Deep analytics, income vs expenses, trends |
| `/budget` | Budget planning with progress visualization |
| `/recurring` | Recurring payments & subscriptions tracker |
| `/insights` | AI-powered spending insights |
| `/notifications` | Notification center |
| `/profile` | User profile and account management |
| `/settings` | Preferences, security, 2FA |
| `/upgrade` | Premium plan comparison and checkout |

---

## 🧪 Testing

### Backend

```bash
cd backend
pytest
```

### Frontend (E2E)

```bash
cd react-app
npm run test:ui:automation
```

---

## 🎨 Design System

The design is maintained in [`.stitch/DESIGN.md`](.stitch/DESIGN.md) and generated via the [Google Stitch](https://stitch.withgoogle.com) AI tool.

**Key tokens:**

| Token | Value |
|-------|-------|
| Background | `#F8FAFC` (Whisper-Soft Cloud Gray) |
| Card surface | `#FFFFFF` with `1px #E5E7EB` border |
| Brand accent | `#2563EB` (Trustworthy Sapphire Blue) |
| Positive / Success | `#10B981` (Fresh Emerald Green) |
| Danger / CTA | `#EF4444` (Vibrant Coral Red) |
| Primary text | `#111827` |
| Secondary text | `#6B7280` |
| Font | Inter |

Full design spec → [`.stitch/DESIGN.md`](.stitch/DESIGN.md)

---

## 🤖 Stitch Build Loop

Static HTML pages in `site/public/` are generated by an autonomous AI loop:

1. Read `.stitch/next-prompt.md` for the next page to build
2. Consult `.stitch/SITE.md` (sitemap) and `.stitch/DESIGN.md` (design system)
3. Generate via Stitch MCP (`projectId: 13424691820368632132`)
4. Download HTML + screenshot to `.stitch/designs/`
5. Integrate into `site/public/`, wire navigation links
6. Update `.stitch/SITE.md` sitemap and write next baton to `next-prompt.md`

See [`AGENTS.md`](AGENTS.md) for full agent protocol.

---

## 📄 License

Private project. All rights reserved.
