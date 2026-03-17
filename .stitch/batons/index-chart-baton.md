---
page: index
---
Redesign the FinPremium `index.html` Dashboard page. Focus on improving the Spending Overview chart section with period toggle active states and a bar tooltip. Keep all other sections intact.

## SIDEBAR STANDARD
- Logo: "F" in `bg-[#2563EB] rounded-lg` 40px
- Brand: "FinPremium" bold + "Personal Finance" subtitle
- Nav: **Dashboard** (ACTIVE `bg-[#EBF2FF] text-[#2563EB]`) → Expenses → Accounts → Reports → Settings
- Upsell: `bg-[#1E293B]` + "Upgrade Now" `bg-[#EF4444]` rounded-full
- Header: "Pro Account" text-[#2563EB], bell → notifications.html, avatar → profile.html

## CHART SECTION REDESIGN

### Period Toggle (Week / Month / Year)
- Toggle group: `bg-slate-100 rounded-lg p-1` pill container
- **"Week" active**: white bg `bg-white shadow-sm rounded-md`, bold `text-[#2563EB]`
- "Month" inactive: text-slate-500
- "Year" inactive: text-slate-500

### Bar Chart — Weekly View (7 bars Mon–Sun)
Show 7 bars for the week (Mon–Sun):
- Bar heights vary: Mon 40%, Tue 65%, Wed 55%, Thu 80%, Fri 90%, Sat 70%, Sun 45%
- All bars: `bg-[#2563EB]/20` default color, rounded-t-lg
- **Thursday bar (hovered)**: `bg-[#2563EB]` full primary blue, slightly wider
- X-axis labels: Mon Tue Wed Thu Fri Sat Sun

### Tooltip on Thursday Bar
Show floating tooltip card above the Thursday bar:
- White card `bg-white rounded-xl shadow-lg border border-slate-100` px-4 py-3
- Small arrow pointer at bottom center pointing to bar
- Content:
  - Date: "Thursday, Oct 26" text-xs text-slate-500
  - Amount: "$312.40" text-lg font-bold text-slate-900
  - Category breakdown mini list:
    - 🔵 Food & Dining · $89.50
    - 🟠 Transport · $45.20
    - 🔵 Shopping · $177.70
- Tooltip positioned above the bar, centered

## KEEP INTACT (do not change)
- KPI stat cards row (Total Balance, Monthly Income, Monthly Expenses, Savings Rate)
- Category Breakdown section
- Recent Transactions table
- All navigation links already wired

## DESIGN TOKENS
- Primary: `#2563EB`, Background: `#F8FAFC`, Sidebar: `#EFF3F8`
- Navy upsell: `#1E293B`, Coral CTA: `#EF4444`, Font: Inter, Icons: Material Symbols Outlined

## BATON — after completing index.html, set next-prompt.md:
page: done
All 7 button action design tasks completed. FinPremium dashboard is fully interactive.
