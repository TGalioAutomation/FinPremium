---
stitch-project-id: "13424691820368632132"
---
# Project Vision & Constitution

> **AGENT INSTRUCTION:** Read this file before every iteration. It serves as the project's "Long-Term Memory." If `next-prompt.md` is empty, pick the highest priority item from Section 5 OR invent a new page that fits the project vision.

## 1. Core Identity
* **Project Name:** FinPremium — Personal Finance Dashboard
* **Stitch Project ID:** `13424691820368632132`
* **Mission:** A premium personal finance dashboard that gives users complete visibility into their financial health — balances, spending, budgets, and transactions — in a clean, trustworthy SaaS interface.
* **Target Audience:** Financially aware individuals, young professionals, freelancers, and anyone wanting organized personal finance tracking.
* **Voice:** Professional, trustworthy, data-driven, approachable.

## 2. Visual Language (Stitch Prompt Strategy)
*Strictly adhere to these descriptive rules when prompting Stitch. Do NOT use code.*

* **The "Vibe" (Adjectives):**
    * *Primary:* **Structured** (Card-based, organized data modules, clear hierarchy).
    * *Secondary:* **Trustworthy** (Sapphire blue brand, professional typography, clean lines).
    * *Tertiary:* **Data-first** (Monetary values dominate, charts visualize trends, tables show detail).

* **Color Philosophy (Semantic):**
    * **Backgrounds:** Whisper-Soft Cloud Gray (#F8FAFC). Calm canvas reducing eye strain.
    * **Cards:** Pure Clean White (#FFFFFF) with hairline silver borders.
    * **Accents:** Trustworthy Sapphire Blue (#2563EB) for interactive elements and brand.
    * **Positive:** Fresh Emerald Green (#10B981) for growth indicators and success states.
    * **Text:** Deep Charcoal Ink (#111827) for headings, Muted Slate Gray (#6B7280) for labels.

## 3. Architecture & File Structure
* **Root:** `site/public/`
* **Asset Flow:** Stitch generates to `.stitch/designs/` -> Validate -> Move to `site/public/`.
* **Navigation Strategy:**
    * **Sidebar (Persistent):** FinPremium logo, Dashboard, Expenses, Accounts, Reports, Settings, Premium Upsell card.
    * **Header (Persistent):** Search bar, Notification bell, Messages icon, User avatar + name.

## 4. Live Sitemap (Current State)
*The Agent MUST update this section when a new page is successfully merged.*

* [x] `index.html` — Dashboard: Overview with KPI stat cards, spend analysis chart, category breakdown, recent transactions.
* [x] `expenses.html` — Expenses: Full transaction list with filters, search, date range, export.
* [x] `accounts.html` — Accounts: Connected bank accounts and cards, balances, connection status.
* [x] `accounts-connect-step2.html` — Connect Account modal Step 2 (Account Details): institution search, nickname, Link Account.
* [x] `accounts-connect-success.html` — Connect Account success: "Account Linked Successfully" modal, Done / Link Another.
* [x] `reports.html` — Reports: Deep analytics, income vs expenses, category trends, budget adherence.
* [x] `settings.html` — Settings: Preferences, notifications, security, subscription management.
* [x] `transactions.html` — All Transactions: Paginated, filterable, searchable transaction history.
* [x] `detailed-report.html` — Detailed Report: Category spending deep-dive with pie charts and trends.
* [x] `upgrade.html` — Premium Upgrade: Plan comparison, pricing, FAQ, trust badges.
* [x] `profile.html` — User Profile: Edit name, email, avatar, plan details.
* [x] `tax-summary.html` — Tax Summary: year-end overview, YTD income/deductions/tax withheld, deductions by category, export for tax.
* [x] `security.html` — Security: 2FA status, change password, active sessions table, security tips.
* [x] `workspace.html` — Workspace collaboration: switch workspace, invite members, role permissions, shared data scope.

## 5. The Roadmap (Backlog)
*If `next-prompt.md` is empty or completed, pick the next task from here.*

### High Priority
- [x] **Dashboard (index.html):** The main overview page — stat cards, spend chart, category breakdown, recent transactions.
- [x] **Expenses (expenses.html):** Full expense tracking with filters and table.
- [x] **Accounts (accounts.html):** Connected accounts overview with balances.

### Medium Priority
- [x] **Reports (reports.html):** Analytics dashboard with charts and insights.
- [x] **Settings (settings.html):** User preferences and security settings.
- [x] **All Transactions (transactions.html):** Extended transaction history.

### Low Priority
- [x] **Detailed Report (detailed-report.html):** Category spending deep-dive.
- [x] **Premium Upgrade (upgrade.html):** Plan comparison and payment.
- [x] **User Profile (profile.html):** Profile editing and account management.

## 6. Creative Freedom Guidelines
*When the backlog is empty, follow these guidelines to innovate.*

1. **Stay On-Brand:** New pages must fit the "Structured + Trustworthy + Data-first" vibe.
2. **Enhance the Core:** Support the personal finance tracking experience.
3. **Naming Convention:** Use lowercase, descriptive filenames.

### Ideas to Explore
*Pick one, build it, then REMOVE it from this list.*

- [x] `budget.html` — Budget planning and goal setting with progress visualization
- [x] `insights.html` — AI-powered spending insights and recommendations
- [x] `recurring.html` — Recurring payments and subscriptions tracker
- [x] `export.html` — Data export center (CSV, PDF reports)
- [x] `onboarding.html` — First-time user onboarding and account linking
- [x] `notifications.html` — Notification center feed with alerts, updates, and tips
- [x] `income.html` — Income: income sources, totals, breakdown by source, recent income table.
- [x] `goals.html` — Financial Goals: savings goals with target/current amount, progress bars, status pills (On Track / In Progress / At Risk).
- [x] `categories.html` — Categories: manage expense and income categories; table with icon, name, type, transaction count, edit/delete.
- [x] `help.html` — Help Center: FAQ accordion, support search, Contact Support card.
- [x] `workspace.html` — Workspace collaboration: switch workspace, invite members, role permissions, shared data scope.

## 7. Design Issues Backlog (Redesign Queue)
*Agent MUST fix these issues when redesigning or regenerating a page. Mark `[x]` when resolved.*

### Global — ảnh hưởng tất cả pages
- [x] **Primary color** — Tất cả 5 pages chính đã chuẩn hóa `#2563EB`: expenses ✅, accounts ✅, reports ✅, settings ✅, transactions ✅.
- [x] **Sidebar nav order** — Fixed: expenses ✅, accounts ✅, reports ✅, settings ✅, transactions ✅, profile ✅. Không còn vi phạm trong danh sách ban đầu.
- [x] **Sidebar active state** — Fixed: expenses ✅, accounts ✅, reports ✅, settings ✅, profile ✅ (none active), index ✅ (Dashboard active). Không còn vi phạm.
- [x] **Sidebar width** — Không còn vi phạm.
- [x] **Upsell card** — Fixed: expenses ✅, accounts ✅, reports ✅, settings ✅, transactions ✅, profile ✅, budget ✅. Không còn vi phạm.
- [x] **Brand subtitle** — Fixed: expenses ✅, accounts ✅, reports ✅, settings ✅, transactions ✅, profile ✅, budget ✅, upgrade ✅, index ✅. Không còn vi phạm.
- [x] **User role text** — Fixed: expenses ✅, accounts ✅, reports ✅, settings ✅, transactions ✅, profile ✅, budget ✅, upgrade ✅, index ✅. Không còn vi phạm.
- [x] **Notification badge** — Fixed: expenses ✅, accounts ✅, reports ✅. Không còn pages bị thiếu trong danh sách vi phạm ban đầu.

### Page-specific
- [x] **index.html** — KPI stat card icons now circle blob 48px with colored tint bg (blue/green/orange/purple). Monetary values `text-[30px] font-bold`. Dashboard active state `bg-[#EBF2FF]`. Nav order correct. Upsell navy+red. "Personal Finance" subtitle + "Pro Account" added. Primary `#2563EB`.
- [x] **expenses.html** — Badge colors fixed (Food=green, Transport=orange). Primary `#2563EB`. Nav order + tint pill active. Upsell card navy+red. "Personal Finance" subtitle + "Pro Account" added.
- [x] **reports.html** — Bar chart → grouped side-by-side bars. Primary `#2563EB`. Sidebar 200px. Nav order + active tint pill. Upsell card + notification badge fixed.
- [x] **settings.html** — Primary `#0f0fb8` → `#2563EB`. Sidebar 240→200px. Nav order + active tint pill fixed. Upsell card fixed. User role → "Pro Account".
- [x] **profile.html** — Nav "Transactions"→"Expenses" fixed. Footer removed. Nav order correct (none active). Upsell navy+red. "Personal Finance" subtitle + "Pro Account" added. Primary `#2563EB`.
- [x] **budget.html** — Vacation Fund "In Progress" amber badge added. All 3 goals have status badges. Upsell navy+red. Nav order correct (none active). "Personal Finance" subtitle + "Pro Account" added. Primary `#2563EB`.
- [x] **transactions.html** — Table now has Date + Category columns. No active nav (correct for secondary page). Primary `#2563EB`. Nav order fixed.
- [x] **upgrade.html** — FAQ items now have full answer text. Extra "Upgrade" nav item removed. 5 standard nav items only (none active). "Personal Finance" subtitle + "Pro Account" added. Primary `#2563EB`.
- [x] **recurring.html** — Full redesign. Primary `#2b6cee`→`#2563EB`. Wrong nav (Transactions/Subscriptions/Budgets)→standard 5 items. Solid fill active→none (secondary). Wallet icon→"F" logo. Subtitle+Pro Account added. Upsell navy+coral red. Help/Logout removed.
- [x] **insights.html** — Full redesign. Primary `#6c2bee` (purple!)→`#2563EB`. Wrong nav→standard 5 items. Wallet icon→"F" logo. Subtitle+Pro Account added. Upsell navy+coral red.
- [x] **notifications.html** — Full redesign. Primary `#2b6cee`→`#2563EB`. 6-item nav→standard 5 items. Payments icon→"F" logo. Colored FinPremium text→default. White upsell btn→coral red. Subtitle+Pro Account added.
- [x] **detailed-report.html** — Full redesign. Primary `#245feb`→`#2563EB`. Solid fill active→tint pill `bg-[#EBF2FF]`. Wallet icon→"F" logo. Storage upsell→navy+coral red. Subtitle+Pro Account added. Dashboard icon `grid_view`→`dashboard`.
- [x] **export.html** — Full redesign. Primary `#2b6cee`→`#2563EB`. Wrong active color→none (secondary page). Wallet icon→"F" logo. Primary btn upsell→coral red. Subtitle+Pro Account added.
- [x] **onboarding.html** — Primary `#2b6cee`→`#2563EB`. Wizard page (no sidebar, intentional).

### Global — icon sidebar (RESOLVED)
- [x] **Logo icon** — All 14 sidebar pages now use "F" letter in `bg-primary rounded-lg` square (per CLAUDE.md spec).
- [x] **Nav icons** — All pages now use correct standard icons: `dashboard`, `receipt_long`, `account_balance_wallet`, `bar_chart`, `settings`.
- [x] **Nav structure** — All pages use exactly 5 standard nav items in correct order.

### Icon Fix Queue (ALL COMPLETED)
*Pages 1-5 were fully regenerated via Stitch. Pages 6-11 were fixed via direct edit or already correct from earlier regeneration.*
- [x] 1-5: notifications, recurring, insights, detailed-report, export — fully regenerated with correct icons
- [x] 6. accounts.html — `monitoring`→`bar_chart` fixed
- [x] 7. expenses.html — already correct from regeneration
- [x] 8. reports.html — `analytics`→`bar_chart` fixed
- [x] 9-11. profile, settings, transactions — already correct from regeneration

### Navigation Wiring — 10 secondary pages chưa được link (COMPLETED ✅)
*Tất cả secondary pages đã được wire — bell → notifications.html, avatar → profile.html, upsell → upgrade.html, page-specific links.*

**Cần wire vào các pages sau:**

| Fix ở page | Thêm link tới |
|------------|--------------|
| Tất cả pages — sidebar upsell "Upgrade Now" | `upgrade.html` |
| Tất cả pages — header avatar / tên Alex Rivera | `profile.html` |
| Tất cả pages — header bell icon | `notifications.html` |
| index.html — "View All" / "See all" (transactions section) | `transactions.html` |
| index.html — "View Detailed Report" link | `detailed-report.html` |
| index.html — budget summary card hoặc quick-link | `budget.html` |
| expenses.html — "Export CSV" button | `export.html` |
| expenses.html — recurring/subscription row | `recurring.html` |
| reports.html — "View Detailed Report" | `detailed-report.html` |
| reports.html — AI Insights section | `insights.html` |
| settings.html — "Connect accounts" / onboarding link | `onboarding.html` |

- [x] Wire tất cả links trên (direct HTML edit — completed)

## 8. Button Action Design Queue
*Redesign các pages để bao gồm interactive states, modals, và UI feedback.*

### Queue (stitch-loop sẽ xử lý theo thứ tự)
- [x] **expenses.html** — Add Expense modal ✅
- [x] **accounts.html** — Add Account modal Step 1 ✅
- [ ] **budget.html** — Create Budget modal + color-coded progress states (green/amber/red) → `next-prompt.md` ← CURRENT
- [ ] **settings.html** — Toggle switches ON/OFF + save success toast + delete confirmation dialog → `batons/settings-baton.md`
- [x] **transactions.html** — Advanced filter panel + active filter chips + row hover actions ✅
- [ ] **notifications.html** — Tab filter active state + unread/read visual distinction → `batons/notifications-baton.md`
- [x] **index.html** — API endpoints split correctly array/metrics. Dashboard Analytics linked! ✅

## 9. Rules of Engagement
1. Do not recreate pages in Section 4 that are marked `[x]`.
2. Always update `next-prompt.md` before completing.
3. Consume ideas from Section 6 when you use them.
4. Keep the loop moving.
5. Every page MUST include the persistent sidebar navigation and header bar.
6. Always include the design system block from `.stitch/DESIGN.md` Section 7 in prompts.
