# Design System: FinPremium — Personal Finance Dashboard
**Project ID:** finpremium-dashboard
**Reference Screenshot:** Dashboard Overview (Primary Screen)

---

## 1. Visual Theme & Atmosphere

The FinPremium dashboard embodies a **structured, trustworthy clarity** — the visual language of a modern fintech SaaS product that puts financial data first without overwhelming the user. The interface feels **clean yet information-rich**, balancing data density with generous breathing room so users can scan their finances at a glance.

The overall mood is **professional and reassuring**, evoking the confidence of a well-organized bank statement presented through a contemporary digital lens. The design philosophy is **card-based information architecture** — every data cluster lives inside its own contained surface, creating a modular grid of digestible financial insights.

**Key Characteristics:**
- Card-based compartmentalization separating each data domain (balance, spending, budget, transactions)
- Airy whitespace between modules preventing cognitive overload
- Muted, neutral canvas that lets colorful data indicators (trend badges, category bars) pop naturally
- Fixed sidebar navigation providing persistent wayfinding across all screens
- Subtle elevation hierarchy — cards float gently above the page background without heavy shadows
- Data-first typography where monetary values dominate visual weight

---

## 2. Color Palette & Roles

### Primary Brand & Interactive
- **Trustworthy Sapphire Blue** (#2563EB) — The anchor brand color. Used for active navigation states, the sidebar active pill, brand logo accent, links ("View Detailed Report"), and primary interactive elements. Conveys reliability and financial trust.
- **Soft Sapphire Tint** (#EBF2FF) — A whisper-light blue wash used for active navigation pill backgrounds and hover state fills. Provides selected-state feedback without harshness.

### Semantic Data Colors
- **Fresh Emerald Green** (#10B981) — Positive financial indicators: trend percentages (+2.4%, +5.2%), "On Track" budget badge, "COMPLETED" transaction status. Signals healthy financial behavior.
- **Soft Mint Whisper** (#ECFDF5) — Background tint for green status badges ("COMPLETED", "On Track"). Pairs with Fresh Emerald for accessible contrast.
- **Warm Tangerine Orange** (#F97316) — Category color for Transport spending. Provides warm contrast in the category breakdown palette.
- **Soft Amethyst Purple** (#8B5CF6) — Category color for Entertainment spending. Adds a playful accent to the otherwise professional palette.
- **Vibrant Coral Red** (#EF4444) — High-attention CTA: the "Upgrade Now" button in the Premium upsell card. Reserved exclusively for conversion-critical actions.

### Surfaces & Backgrounds
- **Whisper-Soft Cloud Gray** (#F8FAFC) — Primary page background. An almost-white gray that feels warmer and softer than pure white, reducing eye strain during extended financial review sessions.
- **Pure Clean White** (#FFFFFF) — Card and container surfaces. Creates clear elevation distinction against the cloud gray canvas.
- **Frosted Blue-Gray Mist** (#EFF3F8) — Sidebar background. A cool-toned, slightly blue-shifted gray that visually separates navigation from content while maintaining harmony with the Sapphire brand accent.
- **Deep Navy Slate** (#1E293B) — Premium upsell card background. A rich, dark surface that creates dramatic contrast for the upgrade promotion, signaling exclusivity.

### Typography & Structure
- **Deep Charcoal Ink** (#111827) — Primary text: page titles ("Overview"), section headers ("Spend Analysis"), monetary values ($45,280.00). Maximum readability without the harshness of pure black.
- **Muted Slate Gray** (#6B7280) — Secondary text: subtitles ("Welcome back, here's what's happening with your money"), labels ("Total Balance"), table cell text. Creates clear typographic hierarchy.
- **Light Pewter Gray** (#9CA3AF) — Tertiary text: placeholder text in search bar, disabled states, timestamps in less prominent positions.
- **Delicate Silver Thread** (#E5E7EB) — Borders, dividers, card outlines, table row separators. Structural lines so subtle they guide without distracting.

---

## 3. Typography Rules

**Primary Font Family:** Inter (or equivalent modern geometric sans-serif)
**Character:** Clean, highly legible geometric sans-serif optimized for numerical data display. Tabular number features ensure financial figures align precisely in columns.

### Hierarchy & Weights
- **Page Title (H1):** Semi-bold (600), 24-28px. Used for "Overview" — establishes context for the entire screen. Deep Charcoal Ink.
- **Page Subtitle:** Regular (400), 16px, Muted Slate Gray. Friendly contextual message beneath the title.
- **Monetary Display Values:** Bold (700), 28-32px. The largest text on screen — $45,280.00, $3,120.50, $1,879.50. These are the visual anchors users scan first. Deep Charcoal Ink.
- **Section Headers (H2):** Semi-bold (600), 18-20px. "Spend Analysis", "Category Breakdown", "Recent Transactions". Deep Charcoal Ink.
- **Card Labels:** Regular (400), 14px, Muted Slate Gray. "Total Balance", "Monthly Spending", "Budget Left" — descriptive but visually recessive.
- **Trend Indicators:** Semi-bold (600), 13-14px. Colored text (+2.4% in green) paired with a small trend arrow icon.
- **Table Headers:** Medium (500), 12px, uppercase, expanded letter-spacing (0.05em), Muted Slate Gray. "DATE", "MERCHANT", "CATEGORY", "STATUS", "AMOUNT".
- **Table Body:** Regular (400), 14px, Deep Charcoal Ink for primary cells, Muted Slate Gray for secondary cells.
- **Status Badges:** Semi-bold (600), 11-12px, uppercase. Pill-shaped containers with colored text and tinted backgrounds.
- **Navigation Items:** Medium (500), 14-15px. Active: Trustworthy Sapphire Blue. Inactive: Muted Slate Gray.
- **Small/Meta Text:** Regular (400), 12-13px. "Pro Account", sidebar brand subtitle "Personal Finance".

### Spacing & Rhythm
- Generous line-height (1.5-1.6) for body text ensuring comfortable reading
- Monetary values use tighter line-height (1.2) to feel compact and impactful
- Consistent 4-8px vertical gap between label and value within stat cards

---

## 4. Component Stylings

### Stat Cards (KPI Summary)
- **Shape:** Moderately rounded corners (12px radius) — approachable without being playful
- **Background:** Pure Clean White (#FFFFFF) on Whisper-Soft Cloud Gray page
- **Border:** Hairline 1px stroke in Delicate Silver Thread (#E5E7EB) providing gentle definition
- **Shadow:** Whisper-soft diffused shadow (`0 1px 3px rgba(0,0,0,0.05)`) — barely perceptible elevation
- **Internal Layout:** Icon blob (top-left, 40px circle with brand-colored fill), trend badge (top-right, green text with arrow), label (bottom area, gray), monetary value (bottom, bold large text)
- **Grid:** 3 equal-width columns with 16-20px gap

### Icon Blobs (Stat Card Icons)
- **Shape:** Perfect circle (fully rounded), 40-44px diameter
- **Backgrounds:** Soft tinted fills matching the icon's semantic meaning — Soft Sapphire Tint for balance icon, light amber for spending icon, light teal-green for budget icon
- **Icons:** 20px, white or brand-colored, simple line/fill style

### Sidebar Navigation
- **Width:** Fixed ~200px
- **Background:** Frosted Blue-Gray Mist (#EFF3F8)
- **Brand Area:** Logo icon (Sapphire Blue rounded square) + "FinPremium" bold + "Personal Finance" subtitle in gray, ~60px height
- **Menu Items:** Vertical stack, icon (20px) + label (14-15px medium), ~44px row height, 12-16px left padding
- **Active State:** Soft Sapphire Tint (#EBF2FF) pill-shaped background fill + Trustworthy Sapphire Blue text and icon. Generously rounded pill (8px radius)
- **Inactive State:** Muted Slate Gray text and icon, transparent background
- **Hover State:** Subtle background tint appearing with smooth 150ms transition
- **Bottom Card (Upsell):** Deep Navy Slate (#1E293B) background, white text "PREMIUM PLAN", descriptive text, Vibrant Coral Red (#EF4444) "Upgrade Now" button with full-width pill shape

### Buttons
- **Primary CTA (Upgrade Now):** Vibrant Coral Red (#EF4444) background, pure white text, pill-shaped (fully rounded ends), medium weight, comfortable padding (12px vertical, 24px horizontal)
- **Text Links ("View Detailed Report", "See all"):** Trustworthy Sapphire Blue text, no underline by default, underline on hover, medium weight
- **Dropdown Trigger ("Last 6 Months"):** Outlined style, Delicate Silver Thread border, rounded corners (8px), gray text with chevron-down icon, white background

### Cards & Containers
- **Corner Style:** Moderately rounded corners (12px radius) — consistent across all card types
- **Background:** Pure Clean White (#FFFFFF)
- **Border:** Hairline 1px Delicate Silver Thread (#E5E7EB)
- **Shadow:** Whisper-soft (`0 1px 2px rgba(0,0,0,0.04)`) — cards feel gently lifted, not floating
- **Internal Padding:** Generous 20-24px on all sides
- **Hover State (optional):** Shadow deepens slightly to `0 2px 8px rgba(0,0,0,0.08)` with smooth 200ms transition

### Bar Chart (Spend Analysis)
- **Style:** Vertical grouped bars, rounded top-caps (4px radius on top corners only)
- **Colors:** Trustworthy Sapphire Blue (#2563EB) as primary bar color, lighter blue tints for secondary data series
- **Axis Labels:** Muted Slate Gray, 12-13px, regular weight. Active month (May) in bold Deep Charcoal Ink
- **Grid Lines:** Ultra-faint horizontal lines in Delicate Silver Thread, dashed or solid 1px
- **Container:** Standard card styling with section header "Spend Analysis" and dropdown filter

### Category Breakdown (Horizontal Progress Bars)
- **Bar Height:** 6-8px, fully rounded ends (pill-shaped tracks)
- **Track Background:** Delicate Silver Thread (#E5E7EB) at 30% opacity
- **Fill Colors:** Each category uses its semantic color — Sapphire Blue (Shopping), Emerald Green (Food & Dining), Tangerine Orange (Transport), Amethyst Purple (Entertainment)
- **Label Layout:** Category name left-aligned, percentage right-aligned, bar beneath spanning full width
- **Spacing:** 16-20px vertical gap between each category row

### Transaction Table
- **Header Row:** Uppercase labels, 12px, expanded letter-spacing, Muted Slate Gray, no background fill, bottom border in Delicate Silver Thread
- **Body Rows:** 14px regular, 52-56px row height, bottom border in ultra-light Delicate Silver Thread
- **Merchant Column:** Icon (small colored square, 24px, rounded 6px) + merchant name
- **Status Badges:** Pill-shaped (fully rounded), Soft Mint Whisper (#ECFDF5) background + Fresh Emerald Green (#10B981) uppercase text for "COMPLETED"
- **Amount Column:** Right-aligned, medium weight, negative values prefixed with minus sign

### Search Bar
- **Shape:** Generously rounded (20-24px radius), approaching pill-shape
- **Background:** Pure Clean White or very light gray (#F9FAFB)
- **Border:** Hairline Delicate Silver Thread (#E5E7EB)
- **Placeholder:** Light Pewter Gray (#9CA3AF), "Search transactions, accounts..."
- **Icon:** Search magnifying glass, 16-18px, Muted Slate Gray, left-positioned
- **Focus State:** Border transitions to Trustworthy Sapphire Blue with soft outer glow

### Header Bar
- **Height:** ~56-64px
- **Background:** Transparent or matching page background
- **Layout:** Search bar (center-left, ~400px width), notification icons (right cluster: bell + message, 20px, Muted Slate Gray), user avatar (right-most, 36px circle) + name and role text
- **Notification Badge:** Small dot indicator on bell icon in Vibrant Coral Red

### User Avatar
- **Shape:** Perfect circle, 36-40px diameter
- **Style:** Warm gradient or solid fill (peach/coral tone visible in image)
- **Name Display:** "Alex Rivera" in 14px medium Deep Charcoal Ink, "Pro Account" in 12px Muted Slate Gray beneath

---

## 5. Layout Principles

### Overall Structure
- **Pattern:** Fixed sidebar + scrollable main content — classic SaaS dashboard layout
- **Sidebar Width:** Fixed 200px, does not collapse on desktop
- **Header Height:** 56-64px, sticky at top of main content area
- **Main Content Padding:** 24-32px on all sides from the content edge
- **Max Content Width:** 1200px within the main area for optimal readability

### Grid & Spacing
- **Base Unit:** 8px for micro-spacing, 16px for component-level gaps
- **Stat Cards Grid:** 3 equal columns, 16-20px gutters
- **Analysis Section Grid:** 2 columns, roughly 60/40 split (Spend Analysis chart wider, Category Breakdown narrower), 20-24px gutter
- **Vertical Section Spacing:** 24-32px between major sections (stats → analysis → transactions)
- **Card Internal Padding:** Consistent 20-24px

### Whitespace Strategy
- **Generous but purposeful** — whitespace is used to group related information and separate distinct data domains
- **Card margins** create clear visual separation between modules without needing heavy borders or shadows
- **Sidebar breathing room** — menu items have 44px height providing comfortable click/tap targets
- **Table row height** (52-56px) prevents data rows from feeling cramped

### Responsive Considerations
- Sidebar collapses to icon-only (~64px) or hamburger menu on tablet/mobile
- Stat cards stack to 2-column on tablet, 1-column on mobile
- Analysis section stacks vertically (chart above, breakdown below) on smaller screens
- Transaction table becomes horizontally scrollable or card-based on mobile
- Search bar width reduces, notification cluster remains

### Visual Hierarchy Flow
1. **Primary scan:** Three stat cards — Total Balance, Monthly Spending, Budget Left (largest numbers, top of page)
2. **Secondary scan:** Spend Analysis chart + Category Breakdown (mid-page analytical layer)
3. **Detail layer:** Recent Transactions table (granular data at bottom)
4. **Persistent context:** Sidebar navigation + Premium upsell (always visible, left column)

---

## 6. Pages Map (Derived from Navigation & UI Elements)

### Primary Pages (from Sidebar Navigation)

| # | Page | Route | Description |
|---|------|-------|-------------|
| 1 | **Dashboard** | `/dashboard` | Overview screen (the current screenshot). KPI stat cards, spend analysis chart, category breakdown, recent transactions. The home base for financial health at a glance. |
| 2 | **Expenses** | `/expenses` | Full expense tracking — filterable list/table of all transactions, expense categorization, date range filters, export capability. Extends the "Recent Transactions" section into a dedicated view. |
| 3 | **Accounts** | `/accounts` | Connected bank accounts and cards overview. Account balances, institution logos, account types (checking, savings, credit), connection status, add/remove accounts. |
| 4 | **Reports** | `/reports` | Deep financial analytics — monthly/quarterly/yearly reports, income vs expenses charts, category trend analysis, budget adherence over time. Extends "View Detailed Report" into a full reporting suite. |
| 5 | **Settings** | `/settings` | User preferences, notification settings, connected accounts management, currency/language preferences, security (2FA, password), subscription management. |

### Secondary Pages (Implied from UI Elements)

| # | Page | Trigger Element | Description |
|---|------|----------------|-------------|
| 6 | **All Transactions** | "See all" link | Paginated, filterable, searchable full transaction history with sorting by date/amount/category/status. |
| 7 | **Detailed Report** | "View Detailed Report" link | In-depth category spending report — pie charts, trend lines, comparison with previous periods, budget vs actual per category. |
| 8 | **Premium Upgrade** | "Upgrade Now" button | Pricing/plan comparison page — Free vs Premium feature matrix, billing cycle toggle (monthly/annual), payment form, testimonials. |
| 9 | **User Profile** | Avatar / "Alex Rivera" | Profile editing — name, email, avatar upload, connected services, plan details, account deletion. |
| 10 | **Search Results** | Search bar input | Dynamic search results page — matching transactions, accounts, and categories displayed in grouped sections. |
| 11 | **Notifications** | Bell icon | Notification center — budget alerts, unusual spending warnings, bill reminders, system updates. Possibly a dropdown panel rather than full page. |
| 12 | **Messages** | Chat/message icon | In-app messaging or support chat — financial advisor communication, support tickets, tips. Possibly a slide-over panel. |
| 13 | **Income** | Dashboard link or Reports | Dedicated income view — income sources, totals, breakdown by source/category, recent income entries. Complements Expenses; uses Fresh Emerald Green for amounts. See Section 8. |

### Page Architecture Diagram

```
FinPremium App
├── Sidebar (persistent)
│   ├── Brand Logo
│   ├── Navigation Menu
│   │   ├── Dashboard .............. [1] Overview KPIs + Charts + Transactions
│   │   ├── Expenses ............... [2] Full Transaction List + Filters
│   │   ├── Accounts ............... [3] Bank Accounts + Cards
│   │   ├── Reports ................ [4] Analytics + Deep Insights
│   │   └── Settings ............... [5] Preferences + Security
│   └── Premium Upsell Card ─────── [8] Upgrade Flow
├── Header (persistent)
│   ├── Search Bar ─────────────── [10] Search Results
│   ├── Notifications Bell ─────── [11] Notification Center
│   ├── Messages Icon ──────────── [12] Messages / Support
│   └── User Avatar ────────────── [9] User Profile
└── Main Content Area
    └── (Renders active page)
         ├── Dashboard includes:
         │   ├── "See all" ──────── [6] All Transactions
         │   └── "View Report" ──── [7] Detailed Report
         └── ...
```

---

## 7. Design System Notes for Stitch Generation

When creating new screens for FinPremium using Stitch, reference these specific instructions:

### Atmosphere Language
- "Clean, structured fintech dashboard with card-based information architecture"
- "Professional and trustworthy with generous whitespace between data modules"
- "Data-first typography — monetary values are the largest, boldest text on any screen"

### Color References (always use descriptive name + hex)
- Primary interactive: "Trustworthy Sapphire Blue (#2563EB)"
- Page canvas: "Whisper-Soft Cloud Gray (#F8FAFC)"
- Card surfaces: "Pure Clean White (#FFFFFF)"
- Sidebar: "Frosted Blue-Gray Mist (#EFF3F8)"
- Positive data: "Fresh Emerald Green (#10B981)"
- Upsell/urgent CTA: "Vibrant Coral Red (#EF4444)"
- Primary text: "Deep Charcoal Ink (#111827)"
- Secondary text: "Muted Slate Gray (#6B7280)"

### Component Prompt Templates
- "Create a stat card with moderately rounded corners (12px), hairline silver border, a colored icon circle top-left, trend percentage badge top-right, label in muted gray, and bold large monetary value"
- "Design a sidebar navigation with frosted blue-gray background, pill-shaped active state in soft sapphire tint, and a dark premium upsell card at the bottom"
- "Build a transaction table with uppercase gray headers, merchant icons, pill-shaped status badges in mint green, and right-aligned amounts"
- "Add a horizontal category breakdown with pill-shaped 6px progress bars in blue, green, orange, and purple with percentage labels"

### New Page Generation Guidelines
- Every new page MUST use the same sidebar + header shell (persistent navigation)
- Main content area uses Whisper-Soft Cloud Gray background with white card modules
- All cards use 12px rounded corners, 1px silver border, whisper-soft shadow
- Section headers are 18-20px semi-bold in Deep Charcoal Ink
- Filter controls use outlined dropdown style with silver border and rounded corners
- Data tables follow the same header/body styling as the Recent Transactions table
- Monetary values always use bold 28-32px in Deep Charcoal Ink
- Status indicators use pill badges with tinted backgrounds matching the semantic color

### Incremental Iteration
When refining existing screens:
1. Focus on ONE component at a time (e.g., "Update the stat cards")
2. Reference exact color names and hex codes from this document
3. Maintain the 12px corner radius and hairline border pattern across all new cards
4. Keep the 60/40 split for any two-column analytical sections
5. Ensure all new pages follow the page architecture hierarchy defined in Section 6

---

## 8. Income Page Design

*Semantic design specification for a dedicated Income page. Use this section when prompting Stitch to generate `income.html` or when implementing the Income view in React. The page sits alongside Expenses and Accounts as a core financial view — structured, data-first, and on-brand.*

### Purpose & Atmosphere
The **Income** page gives users a single place to see all income streams, totals, and trends. The mood is **reassuring and growth-oriented**: income is the positive counterpart to spending, so the layout should feel clear and optimistic without being playful. Use the same **card-based, structured** language as Dashboard and Reports — white cards on Whisper-Soft Cloud Gray (#F8FAFC), with **Fresh Emerald Green** (#10B981) as the primary semantic color for income amounts and positive trends (replacing the expense-focused orange/red accents where appropriate).

### Page Structure (Recommended)

1. **Page header**
   - Title: "Income" in 26–28px semi-bold, Deep Charcoal Ink (#111827).
   - Subtitle: One line of context, e.g. "Track and categorize your income sources." in Muted Slate Gray (#6B7280), 14px.
   - Primary action: "Add Income" or "Log Income" — Trustworthy Sapphire Blue (#2563EB) button, pill-shaped or rounded-lg, with plus icon. Same treatment as "Add Account" / "Add Expense".

2. **Summary stat cards (top row)**
   - **Total Income (Period):** One hero card — bold 28–32px monetary value in Deep Charcoal Ink, label "This Month" or "Last 30 Days" in Muted Slate Gray. Optional small trend badge in Fresh Emerald Green (+X% vs last period).
   - **Income Sources Count:** e.g. "5 active sources" — secondary card, smaller value, gray label.
   - **Largest Source:** e.g. "Salary · $5,200" — tertiary card with icon or source type label.
   - Card styling: Same as Dashboard KPI cards — 12px radius, Pure Clean White (#FFFFFF), hairline Delicate Silver Thread (#E5E7EB) border, whisper-soft shadow. Icon blobs in soft green tint (e.g. #ECFDF5 or light teal) for income semantics.

3. **Income by source / category**
   - Section title: "Income by Source" or "Income Breakdown", 18–20px semi-bold, Deep Charcoal Ink.
   - Either:
     - **Horizontal progress bars** (like Category Breakdown): Each row = source name (e.g. Salary, Freelance, Dividends), amount, percentage of total. Bar fill in Trustworthy Sapphire Blue and Fresh Emerald Green; track in light gray. Or
     - **Table:** Columns e.g. Source, Type, Amount, Date, Notes. Same table styling as Recent Transactions — uppercase gray header, pill status badges if needed (e.g. "Recurring" in soft blue, "One-time" in slate).

4. **Recent income entries (optional)**
   - List or table of last 5–10 income transactions: date, source, amount (positive, right-aligned), category/tag. Amounts in Fresh Emerald Green or Deep Charcoal Ink; row styling consistent with transaction tables elsewhere.

5. **Empty state (if no income logged)**
   - Centered card or block: icon (e.g. trending_up or account_balance in soft gray), headline "No income recorded yet", short line of copy, primary CTA "Add first income" in Sapphire Blue.

### Color & Typography (Income-specific)
- **Income amounts:** Prefer **Fresh Emerald Green** (#10B981) for positive totals and list amounts to signal "money in." Alternatively use **Deep Charcoal Ink** (#111827) for neutrality; avoid red or orange for income.
- **Trends:** "+X%" for growth in Fresh Emerald Green with upward arrow icon; same treatment as Dashboard positive trends.
- **Labels:** "Salary", "Freelance", "Dividends" — Muted Slate Gray (#6B7280), 14px. Section headers remain Deep Charcoal Ink, 18–20px semi-bold.
- **Primary button:** Trustworthy Sapphire Blue (#2563EB). No Vibrant Coral Red on this page except if a destructive action (e.g. delete source) exists.

### Layout & Shell
- **Sidebar:** Same as all pages — 200px fixed, Frosted Blue-Gray Mist (#EFF3F8), 5 nav items (Dashboard, Expenses, Accounts, Reports, Settings). Income is a secondary page (e.g. reachable from Dashboard or Reports); if added to sidebar later, use same nav styling, none active on Income page.
- **Header:** Same persistent header — search, Pro Account, notifications bell, avatar. No Messages icon if removed elsewhere.
- **Main content:** Max-width ~1200px, 24–32px padding, Whisper-Soft Cloud Gray (#F8FAFC) background. Vertical rhythm: 24–32px between sections.

### Stitch Prompt Snippet (Income Page)
When generating the Income page with Stitch, include in the prompt:

- "FinPremium Income page: same shell as Dashboard (sidebar 200px, Frosted Blue-Gray #EFF3F8, nav Dashboard Expenses Accounts Reports Settings, upsell card Deep Navy Slate #1E293B and Upgrade Now #EF4444). Header: Pro Account, notifications, avatar."
- "Main content: page title 'Income' and subtitle; primary button 'Add Income' in Trustworthy Sapphire Blue #2563EB."
- "Top row: 3 stat cards — Total Income (large bold amount, optional green trend), Income Sources count, Largest Source. Cards: white, 12px radius, hairline border, soft shadow."
- "Section 'Income by Source': horizontal progress bars or table. Income amounts in Fresh Emerald Green #10B981. Labels Muted Slate Gray."
- "Optional: recent income list/table; or empty state with icon and 'Add first income' CTA."
- "All tokens: Primary #2563EB, background #F8FAFC, card white, positive #10B981, text #111827 / #6B7280. Inter, Material Symbols."
