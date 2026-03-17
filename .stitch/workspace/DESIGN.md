# Design System: FinPremium — Workspace Collaboration
**Project ID:** 13424691820368632132

## 1. Visual Theme & Atmosphere
Workspace functionality should feel like a **controlled collaboration layer** on top of the existing personal finance UI.  
The mood remains **trustworthy, structured, and data-first**, but with stronger cues for ownership and shared context:

- **Ownership clarity:** users always know which workspace they are in.
- **Permission safety:** destructive or admin-only actions must look deliberate and gated.
- **Calm collaboration:** invitation and role management should feel operational, not social/chat-like.

The visual character should be **clean SaaS admin panel** integrated into FinPremium’s current card layout, sidebar, and header rhythm.

## 2. Color Palette & Roles
- **Trustworthy Sapphire Blue** (`#2563EB`) — Primary action color for workspace switching, “Invite Member”, and confirmation buttons.
- **Soft Sapphire Tint** (`#EBF2FF`) — Active workspace row background, selected workspace chip, focused workspace dropdown.
- **Deep Charcoal Ink** (`#111827`) — Workspace names, role labels, and all primary table text.
- **Muted Slate Gray** (`#6B7280`) — Secondary metadata (email, joined date, “Last active”).
- **Delicate Silver Thread** (`#E5E7EB`) — Dividers, table borders, modal outlines.
- **Whisper-Soft Cloud Gray** (`#F8FAFC`) — Page background for workspace management screens.
- **Fresh Emerald Green** (`#10B981`) + **Soft Mint Whisper** (`#ECFDF5`) — “Active” member status and success confirmation states.
- **Warm Amber Orange** (`#F59E0B`) + light amber tint (`#FFFBEB`) — Pending invite status.
- **Vibrant Coral Red** (`#EF4444`) + light red tint (`#FEF2F2`) — Remove member / leave workspace / revoke invite actions.
- **Deep Navy Slate** (`#1E293B`) — Optional highlight container for workspace-level billing/plan info.

## 3. Typography Rules
- **Page title:** 26px, semi-bold, `#111827` (e.g., “Workspace Settings”).
- **Section title:** 18–20px, semi-bold, `#111827`.
- **Workspace name (list/table):** 15–16px, medium, `#111827`.
- **Body text / metadata:** 13–14px, regular, `#6B7280`.
- **Badge text (role/status):** 11–12px, semi-bold, uppercase, slightly expanded letter spacing.
- **Critical action text:** 13–14px, medium, red emphasis only for destructive actions.

Numerical and permission-critical data (member count, role, status) should always maintain strong contrast and aligned columns.

## 4. Component Stylings
* **Workspace Switcher (Header Control):**
  - Pill-like trigger with subtle border (`#E5E7EB`) and white background.
  - Active workspace shown with blue indicator dot or chip.
  - Dropdown list uses compact rows, active row in `#EBF2FF`.

* **Workspace Card / Summary Panel:**
  - White card, 12px rounded corners, soft border, minimal shadow.
  - Top row: workspace name + role badge (Owner/Admin/Member).
  - Secondary row: member count, created date, shared accounts/transactions count.

* **Members Table:**
  - Columns: Name, Email, Role, Status, Joined, Actions.
  - Badge styles:
    - Owner: blue tint
    - Admin: purple/indigo tint
    - Member: neutral gray tint
  - Row actions hidden until hover on desktop; always visible on mobile.

* **Invite Member Modal:**
  - Fields: Email, Role selector.
  - Primary CTA: “Send Invite” (`#2563EB`).
  - Optional inline warning if invitee already exists or already in workspace.

* **Permission Guard Dialogs:**
  - For “Remove member”, “Leave workspace”, “Transfer ownership”.
  - Red-accent confirm CTA only in second step.
  - Include explicit impact text: what data access is lost/retained.

* **States:**
  - Empty state: illustration/icon + one clear CTA (“Invite your first member”).
  - Loading state: skeleton rows/cards instead of spinners where possible.
  - Error state: inline bordered alert with actionable retry.

## 5. Layout Principles
- Keep current global shell: **fixed sidebar + top header + card-based main content**.
- Workspace settings page layout:
  - Top: Workspace identity + switcher + primary actions.
  - Middle: Members management card (largest block).
  - Bottom: Danger zone (leave/delete workspace), visually separated.
- Use 8px spacing scale with 24px section spacing.
- Preserve readability at data density:
  - Desktop: table-first.
  - Tablet/mobile: stacked member cards with condensed action menu.
- Workspace context must be visible in all key pages (small persistent context chip in header).

---

### Workspace UX Behavior Notes
- Every workspace-scoped page should surface current context: **“Workspace: {name}”**.
- Switching workspace must trigger a soft reload of workspace-scoped data (accounts, transactions, budgets, recurring, exports).
- If user has only one workspace, hide complex controls and keep a compact context label.
- Owner-only controls should be disabled/hidden for non-owner roles, with explicit explanation text where needed.
