---
page: notifications
---
Redesign the FinPremium `notifications.html` page with tab filter active states and unread/read visual distinction.

## SIDEBAR STANDARD
- Logo: "F" in `bg-[#2563EB] rounded-lg` 40px
- Brand: "FinPremium" bold + "Personal Finance" subtitle
- Nav: Dashboard → Expenses → Accounts → Reports → Settings — none active (secondary page)
- Upsell: `bg-[#1E293B]` + "Upgrade Now" `bg-[#EF4444]` rounded-full
- Header: "Pro Account" text-[#2563EB], bell → notifications.html, avatar → profile.html

## PAGE DESIGN — Notification States

### 1. Tab Filter Bar
4 tabs: **All** | Transactions | Alerts | Tips
- Active tab "All": bold text, `border-b-2 border-[#2563EB] text-[#2563EB]`
- Inactive tabs: text-slate-500, no border
- Badge count on Alerts tab: small red circle "3"
- "Mark all as read" button top-right (text-primary, hover underline)

### 2. Notification Items — Unread vs Read States

**Unread notifications** (top of list, 3 items):
- Left border: `border-l-4 border-[#2563EB]`
- Background: `bg-[#EBF2FF]` light blue tint
- Bold title text
- Blue dot indicator left of title
- Relative timestamp "2 min ago", "1 hour ago"

**Read notifications** (below, 4 items):
- No left border
- White background `bg-white`
- Normal weight title text, slate-500 color
- Older timestamps "Yesterday", "Oct 22"

### 3. Notification Card Anatomy
Each card shows:
- Icon circle (colored by type: blue=info, green=success, amber=alert, red=warning)
- Material icon inside (payments, trending_up, warning, info)
- Title (bold if unread)
- Body message (2 lines, text-slate-500 text-sm)
- Timestamp (text-xs text-slate-400)
- On hover: "Mark as read" + "Dismiss" text buttons appear on right

### Notification types shown:
1. 🔵 "Budget Alert" — "You've reached 85% of your Food & Dining budget" (unread)
2. 🟢 "Payment Received" — "Salary deposit of $5,200.00 confirmed" (unread)
3. 🔵 "New Feature" — "AI Insights is now available for Pro users" (unread)
4. ⚫ "Weekly Report" — "Your October spending summary is ready" (read)
5. 🟠 "Unusual Activity" — "Large transaction detected: $999 Apple Store" (read)

## DESIGN TOKENS
- Primary: `#2563EB`, Background: `#F8FAFC`, Sidebar: `#EFF3F8`
- Navy upsell: `#1E293B`, Coral CTA: `#EF4444`, Font: Inter, Icons: Material Symbols Outlined

## BATON — after completing notifications.html, set next-prompt.md to index chart baton.
