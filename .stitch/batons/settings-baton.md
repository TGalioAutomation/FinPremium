---
page: settings
---
Redesign the FinPremium `settings.html` page with interactive UI states. Keep full standard layout.

## SIDEBAR STANDARD
- Logo: "F" in `bg-[#2563EB] rounded-lg` 40px
- Brand: "FinPremium" bold + "Personal Finance" subtitle
- Nav: Dashboard → Expenses → Accounts → Reports → **Settings** (ACTIVE `bg-[#EBF2FF] text-[#2563EB]`)
- Upsell: `bg-[#1E293B]` + "Upgrade Now" `bg-[#EF4444]` rounded-full
- Header: "Pro Account" text-[#2563EB], bell icon with red dot, avatar → profile.html

## PAGE DESIGN — Settings with Interactive States

### 1. Toggle Switches (iOS-style)
Show notification settings section with beautiful toggle switches:
- Email Notifications — ON (blue pill `#2563EB`, white circle knob right)
- Push Notifications — ON (blue)
- Budget Alerts — ON (blue)
- Weekly Reports — OFF (gray `#CBD5E1`, white circle knob left)
- Marketing Emails — OFF (gray)
Each toggle: 44px wide × 24px tall pill, smooth transition appearance.

### 2. Success Toast (bottom-right)
Show a success toast notification fixed bottom-right:
- White card, `rounded-xl shadow-lg border border-slate-100`, padding 16px
- Green checkmark circle icon (✓ `#10B981`)
- Title: "Settings saved!" bold
- Subtitle: "Your preferences have been updated." text-slate-500 text-sm
- Auto-dismiss progress bar at bottom (thin green line, ~70% remaining)

### 3. Delete Account Confirmation Dialog
Show a danger confirmation modal overlaid:
- `bg-red-50 border border-red-200 rounded-2xl` card inside a backdrop
- Red warning icon (warning `#EF4444`) at top center
- Title: "Delete Account?" font-bold text-red-700
- Body: "This action is permanent and cannot be undone. All your data, transactions, and settings will be permanently deleted."
- Input: type "DELETE" to confirm — text input with placeholder "Type DELETE to confirm"
- Footer: Cancel (outline) + "Delete My Account" (solid red `#EF4444`)

## DESIGN TOKENS
- Primary: `#2563EB`, Background: `#F8FAFC`, Sidebar: `#EFF3F8`
- Navy upsell: `#1E293B`, Coral CTA: `#EF4444`
- Success green: `#10B981`, Font: Inter, Icons: Material Symbols Outlined

## BATON — after completing settings.html, set next-prompt.md to transactions baton.
