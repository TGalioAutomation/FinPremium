# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**FinPremium** is a personal finance dashboard built as static HTML pages. Pages are generated using **Stitch** (a Google AI design generation MCP tool) and integrated into `site/public/`.

## Key Files & Structure

```
.stitch/
  metadata.json     # Stitch project ID (13424691820368632132) + all screen IDs
  DESIGN.md         # Full design system — colors, typography, component specs
  SITE.md           # Project vision, live sitemap, and backlog roadmap
  next-prompt.md    # Current baton task (page to generate next)
  designs/          # Staging area: Stitch output before moving to site/public/
site/public/        # Production HTML pages (served as-is)
.agents/skills/     # Available agent skills (see below)
skills-lock.json    # Pinned skill hashes
```

## The Stitch Build Loop

This project uses an **autonomous baton-passing loop** to iteratively build pages:

1. **Read** `.stitch/next-prompt.md` — extract `page` from YAML frontmatter and the prompt body
2. **Consult** `.stitch/SITE.md` (sitemap + roadmap) and `.stitch/DESIGN.md` (design system) before generating
3. **Generate** the page via the Stitch MCP tool (`generate_screen_from_text`) using `projectId` from `.stitch/metadata.json`
4. **Download** assets to `.stitch/designs/{page}.html` and `.stitch/designs/{page}.png`
   - Append `=w{width}` to the screenshot URL before downloading (avoids low-res CDN thumbnail)
5. **Integrate**: move HTML to `site/public/{page}.html`, fix relative asset paths, wire navigation links
6. **Update** `.stitch/SITE.md` — mark page `[x]` in sitemap, update roadmap
7. **Write next baton** to `.stitch/next-prompt.md` — must include design system block from `.stitch/DESIGN.md` Section 7

**Critical rules:**
- Never recreate pages already marked `[x]` in `.stitch/SITE.md` Section 4
- Always include the design system block (`.stitch/DESIGN.md` Section 7) in every Stitch prompt
- Always update `.stitch/next-prompt.md` before finishing — this keeps the loop alive
- After generating a screen, call `get_project` and update the `screens` map in `.stitch/metadata.json`

## Current State

Pages completed (in `site/public/`): `index.html`, `expenses.html`, `accounts.html`, `reports.html`, `settings.html`, `transactions.html`, `detailed-report.html`, `upgrade.html`

**Next pending page:** `profile.html` — prompt is already written in `.stitch/next-prompt.md`

Backlog ideas (from `.stitch/SITE.md` Section 6): `budget.html`, `insights.html`, `recurring.html`, `export.html`, `onboarding.html`

## Available Skills

Skills live in `.agents/skills/` and are installed via `skills-lock.json`:

| Skill | Purpose |
|-------|---------|
| `stitch-loop` | The core build loop protocol (read this skill before running the loop) |
| `design-md` | Generate `.stitch/DESIGN.md` from a Stitch screenshot |
| `enhance-prompt` | Improve Stitch prompt quality before generation |
| `react:components` | Build React components from Stitch designs |
| `shadcn-ui` | shadcn/ui component patterns |
| `remotion` | Remotion video composition from designs |

## Design System Quick Reference

All pages must follow these tokens (full spec in `.stitch/DESIGN.md`):

- **Layout:** Fixed 200px sidebar + scrollable main content, 56-64px sticky header
- **Background:** `#F8FAFC` (Whisper-Soft Cloud Gray)
- **Cards:** `#FFFFFF` surface, `1px #E5E7EB` border, `12px` radius, `0 1px 2px rgba(0,0,0,0.04)` shadow
- **Brand accent:** `#2563EB` (Trustworthy Sapphire Blue)
- **Positive:** `#10B981` (Fresh Emerald Green)
- **Danger/CTA:** `#EF4444` (Vibrant Coral Red) — upgrade button only
- **Primary text:** `#111827` | Secondary text: `#6B7280`
- **Font:** Inter, bold 28-32px for monetary values
- Every page must include the persistent sidebar (with Premium upsell card at bottom) and header bar
