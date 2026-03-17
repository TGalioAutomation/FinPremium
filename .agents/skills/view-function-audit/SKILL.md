---
name: view-function-audit
description: Scan a web app's frontend URLs, routes, pages, or views starting from a running frontend base URL, inspect what each view actually does, distinguish real features from UI-only or demo behavior, and produce a per-view audit plus a prioritized completion plan. Use when the user asks to quet tat ca url frontend, phan tich chuc nang tung view, review man hinh, audit route/page behavior, or lap plan hoan thanh chuc nang.
---

# View Function Audit

Use this skill when the user wants a route-by-route inventory of current functionality and a concrete plan to finish unfinished views.

## Quick Start

1. If the frontend is a React app with React Router, discover routes from router source first by running `node scripts/discover-react-router-urls.mjs <app-root> <frontend-url>`.
2. If the app is not React Router based, or if router source is unavailable, fall back to `node scripts/crawl-frontend-urls.mjs <frontend-url>`.
3. If the user does not provide a frontend URL, fall back to `bash scripts/discover-view-urls.sh <repo-root>`.
4. Open the discovered routes in a browser when runtime proof matters and click the main CTAs. Use the `playwright` skill when browser automation is required.
5. Map each discovered route back to the files that render it so the audit includes code evidence, not just UI observations.
6. For each route, classify every visible feature as `Working`, `Partial`, `UI-only`, `Broken`, `Missing`, or `Inferred`.
7. Produce a route audit and a prioritized completion plan with acceptance criteria.

## Route Discovery Order

Prefer React Router source plus frontend base URL for React apps.

- React apps: extract routes from router config, then convert them into concrete frontend URLs
- Secondary source: crawl the frontend base URL and follow internal links on the same origin
- Runtime source of truth: open discovered routes in the browser and observe actual behavior
- Code mapping: trace each discovered route back to `site/public/*.html`, router config, templates, or page components
- Backend route registries: `urls.py`, `routes/*.php`, server-side template routes
- Use codebase-only discovery when the frontend URL is unavailable or the app is not running

## React App Workflow

When the frontend is a React app:

1. Identify the app root, for example `react-app`.
2. Run `node scripts/discover-react-router-urls.mjs <app-root> <frontend-url>`.
3. Use the script output as the canonical route inventory for the running frontend.
4. Keep `public`, `private`, `index`, and wildcard redirect routes distinct.
5. For private routes, note whether unauthenticated runtime access redirects to `/login`.
6. After route extraction, inspect each concrete URL in the browser and then trace the rendered behavior back to page files, hooks, and API calls.

## Frontend URL Crawl Workflow

When the user gives a URL such as `http://127.0.0.1:5173`:

1. For React apps, run `node scripts/discover-react-router-urls.mjs <app-root> <frontend-url>` first.
2. If needed, run `node scripts/crawl-frontend-urls.mjs <frontend-url>` as a secondary pass to discover runtime-only links that appear after render.
3. Merge both outputs, then deduplicate by pathname.
2. Keep only same-origin pages or views.
3. Prioritize high-value routes first: dashboard, list pages, detail pages, form pages, settings pages, premium/upgrade pages.
4. For each route, inspect the rendered UI first, then map it back to code files and API handlers.
5. If the frontend is a SPA and runtime crawling still misses routes, trust router-source extraction over DOM-only discovery.

## What To Audit Per Route

- Entry points: how the user reaches the view
- Frontend URL: the exact route visited during the audit
- Read features: KPIs, cards, charts, tables, loading, empty, and error states
- Write features: forms, modals, drawers, toggles, submit flows, destructive actions
- Data wiring: APIs, serializers, handlers, queries, mocks, fixtures, local state
- Statefulness: filters, search, tabs, sort, pagination, persisted state
- Navigation: where buttons and links actually go
- Completion quality: real behavior versus placeholders, demo values, or stub UI

## Evidence Rules

- Do not claim behavior without evidence.
- Prefer file-level evidence first. Add runtime evidence when available.
- When a frontend URL is provided, runtime behavior on that URL is the primary source of truth.
- For React apps, route existence comes from router source; runtime behavior proves whether the route is reachable and functional.
- Use exact verbs: `opens modal`, `navigates to`, `submits POST /api/...`, `updates local UI state only`, `renders demo data`.
- If you are inferring behavior instead of proving it, label it `Inferred`.
- Keep code references tight and directly tied to the claim.

## Output Contract

When auditing many routes, start with an index table:

| Route | Status | Key gaps | Main files |
| --- | --- | --- | --- |

Then use this section format for each route:

```markdown
## Route `/expenses`

Current state: Partial. Core read flow works, but filters and part of the KPI layer are not fully wired.

Confirmed functions
- `Export CSV`: navigates to `/export`; does not download a file directly from this page.
- `Add Expense`: opens a modal with `date`, `amount`, `merchant`, `category`, `account`, and `note`; submit creates a debit transaction.
- `Expense table`: loads expense transactions and shows loading and empty states.
- `Pagination`: `Previous` and `Next` work with page size 10.

UI-only or partial
- `Date Range / Category / Status`: controls render and keep UI state, but do not affect the table query yet.
- `Stat cards`: `Total Expenses` is wired to KPI data; the remaining values or badges still use demo placeholders.

Missing or unclear
- No applied-filter chips or `Clear all` behavior.
- Export UX is split between this page and `/export`, but the intended final behavior is not yet explicit.

Dependencies
- Frontend URL: `http://127.0.0.1:5173/expenses`
- Router source: `react-app/src/App.tsx`
- Frontend: component/template files that render the page
- Backend/API: endpoints, serializers, query params, or mock data that feed the page

Completion plan
1. P0: wire filters into the table query and reset pagination on filter change.
2. P0: define backend filter params for date, category, and status.
3. P1: replace demo KPI values with computed API-backed metrics.
4. P1: add applied-filter chips, `Clear all`, and filter-specific empty states.
5. P2: implement direct CSV download on this page if product UX requires it.

Acceptance criteria
- Changing any filter updates the request and refreshes the table.
- Pagination stays consistent with the active filters.
- KPI cards no longer show placeholder values.
```

## Writing Rules

- Separate `Working`, `Partial`, and `Missing`. Do not hide unfinished behavior inside a success bullet.
- Prefer one behavior per bullet.
- Avoid vague verbs like `supports` or `handles` without concrete follow-up.
- State whether the page is `fully wired`, `UI shell`, or `mixed`.
- End with a next-step offer only if the user is clearly asking for implementation.

## Example Improved Output

Use this tone and level of detail when the user wants natural-language delivery:

```markdown
Trang `/expenses`

Tình trạng hiện tại: Partial. Phần đọc dữ liệu đã có, nhưng bộ lọc và một phần KPI vẫn chưa hoàn thiện.

Chức năng đã hoạt động
- Export CSV: điều hướng sang `/export`, chưa tải file ngay tại trang `/expenses`.
- Add Expense: mở modal tạo chi tiêu mới gồm `date`, `amount`, `merchant`, `category`, `account`, `note`; submit tạo expense/debit transaction.
- Bảng chi tiêu: tải danh sách transaction loại chi tiêu, có loading state và empty state.
- Phân trang: `Previous` / `Next` hoạt động theo page size 10.

Chức năng mới có UI hoặc mới hoàn thiện một phần
- Date Range / Category / Status: dropdown hiển thị và giữ state trên UI, nhưng chưa tác động vào query lấy dữ liệu bảng.
- 4 thẻ thống kê: `Total Expenses` đã lấy từ KPI API; `Daily Average`, `Status`, `Pending` vẫn còn giá trị hoặc badge demo.

Điểm còn thiếu để coi là hoàn chỉnh
- Chưa có filter thật ở frontend và backend cho date/category/status.
- Chưa có applied-filter chips hoặc `Clear all`.
- Chưa chốt rõ export tại chỗ hay export qua trang `/export`.

Plan hoàn thiện
1. P0: wire bộ lọc vào request của bảng và reset page khi filter đổi.
2. P0: bổ sung params filter ở API và test các case kết hợp.
3. P1: thay toàn bộ KPI demo bằng dữ liệu thật.
4. P1: thêm applied chips, `Clear all`, và empty-state theo filter.
5. P2: quyết định UX export và triển khai tải file trực tiếp nếu cần.

Nếu bạn muốn, mình có thể làm tiếp phần `lọc thật` cho `/expenses`.
```

## Bundled Script

- Run `node scripts/discover-react-router-urls.mjs <app-root> <frontend-url>` to extract concrete URLs from React Router source files.
- Run `node scripts/crawl-frontend-urls.mjs <frontend-url>` to crawl the running frontend and list same-origin pages discovered from rendered links.
- Run `bash scripts/discover-view-urls.sh <repo-root>` to map the runtime routes back to likely source files and route registries.
- Treat both script outputs as discovery input. The audit still needs runtime verification plus code evidence before you claim a feature is complete.
