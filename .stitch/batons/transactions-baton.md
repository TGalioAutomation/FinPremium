---
page: transactions
---
Redesign the FinPremium `transactions.html` page with advanced filter panel and active filter chips.

## SIDEBAR STANDARD
- Logo: "F" in `bg-[#2563EB] rounded-lg` 40px
- Brand: "FinPremium" bold + "Personal Finance" subtitle
- Nav: Dashboard → Expenses → Accounts → Reports → Settings — none active (secondary page)
- Upsell: `bg-[#1E293B]` + "Upgrade Now" `bg-[#EF4444]` rounded-full
- Header: "Pro Account" text-[#2563EB], bell → notifications.html, avatar → profile.html

## PAGE DESIGN — Advanced Filters

### 1. Filter Panel (expanded/open state)
Show a filter panel slide-down section below the header bar, expanded:
- White card `bg-white border border-slate-200 rounded-xl shadow-sm` with padding
- 4 filter columns in a row:
  - **Date Range**: "From" date input + "To" date input
  - **Category**: checkboxes list (Food ✓, Transport ✓, Shopping, Entertainment, Utilities)
  - **Amount**: "Min $" input + "Max $" input
  - **Status**: radio buttons (All ●, Completed, Pending, Failed)
- "Apply Filters" primary button + "Reset" text link

### 2. Active Filter Chips Row
Show active filter chips row above the table:
- Chip 1: "Food & Dining ×" — `bg-[#EBF2FF] text-[#2563EB]` rounded-full with × remove
- Chip 2: "Transport ×" — same style
- Chip 3: "Oct 1–31 ×" — same style
- "Clear all" text link in slate

### 3. Transaction Table with Row Hover Actions
Table rows: on hover, show action buttons at end of row:
- One row shown in hover state: Edit icon button + Delete icon button (trash, red) appear
- "Showing 1–10 of 247 results" footer text
- Pagination: ← 1 2 3 … 25 → with current page highlighted in primary blue

## DESIGN TOKENS
- Primary: `#2563EB`, Background: `#F8FAFC`, Sidebar: `#EFF3F8`
- Navy upsell: `#1E293B`, Coral CTA: `#EF4444`, Font: Inter, Icons: Material Symbols Outlined

## BATON — after completing transactions.html, set next-prompt.md to notifications baton.
