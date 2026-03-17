---
page: budget
---
Redesign existing page `budget.html` for FinPremium with stronger interactive states. Keep the existing global shell exactly consistent with the product: fixed left sidebar (Dashboard, Expenses, Accounts, Reports, Settings), top header with search, notification, messages, and user profile, plus premium upsell card at the bottom of sidebar.

The page purpose is budget planning with clear creation flow and visual progress status.

## Required Sections
1. **Page Header**
- Title: `Budget Planning`
- Subtitle: `Plan monthly limits and track goal progress`
- Right-side primary CTA: `Create Budget` (primary blue button)

2. **Budget Overview KPI Card**
- Show 3 metrics: `Total Budget`, `Spent`, `Remaining`
- Include trend badges and small helper line: `Synced with active workspace and accounts`

3. **Budget Goals Table**
- Card title: `Budget Goals`
- Top-right secondary button: `Filter`
- Include table columns:
  - Category
  - Monthly Limit
  - Spent
  - Remaining
  - Progress
  - Status
  - Actions (`...`)
- Add at least 7 realistic category rows
- Status badge colors:
  - `On Track`: green tint
  - `In Progress`: amber tint
  - `At Risk`: red tint

4. **Create Budget Modal (open state mock)**
- Show a clean modal card in the page mock (as if opened):
  - Field: Category select
  - Field: Monthly Limit input
  - Field: Budget Period (monthly/quarterly)
  - Field: Start Date
  - Buttons: `Cancel`, `Create Budget`
- Add helper line below limit input: `Transactions are auto-mapped from linked accounts`

5. **Progress States Legend Card**
- Title: `Progress Rules`
- 3 rows:
  - `On Track`: spent < 70% of limit
  - `In Progress`: spent 70% to 90% of limit
  - `At Risk`: spent > 90% of limit
- Add small note: `Thresholds are configurable in Settings`

6. **Over-Budget Attention Card**
- Title: `Needs Attention`
- Show top 3 categories closest to limit with warning indicators
- Add CTA: `View Detailed Report` linking style

## Interaction/State Requirements
- Keep spacing generous and card-based, avoid clutter
- Show hover-ready action affordances in table rows
- Include one secondary empty-state panel: `No budgets created yet` with CTA `Create your first budget`
- Preserve FinPremium visual language and component geometry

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
