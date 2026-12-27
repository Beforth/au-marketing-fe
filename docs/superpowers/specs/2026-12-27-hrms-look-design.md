# HRMS look for S&M Hub — design

## Why
S&M Hub and HRMS should look and behave like one product.

## Source of truth
`/Users/ady/Documents/HRMS-ady.edit-fe`: `DESIGN.md`, `src/index.css`, `src/components/ui`, `src/components/shared`, `src/layout`.
Where its document and its code differ, the code wins.

## Goals
- Same colours, fonts (Outfit, Caveat for greetings, empty states and notes), corner sizes, shadows and motion.
- Same frame: floating sidebar, top bar, breadcrumbs from the menu, page heading with icon tile.
- Same parts: buttons, inputs, tables, pagination, cards, popups, side panel, badges and stamps, toasts, empty states.
- Same layout rules: pages start at the left and use the full width, long lists are paged, no sideways scrolling.

## Hard rule: looks only
No feature changes and nothing removed: every column, field, button, filter, tab, menu item, action, click and keyboard behaviour stays.
If the HRMS look has no place for something we have, we keep it and style it to match.
Each stage is checked by comparing every changed page before and after.

## Not changing
- Data, API calls, permissions, who sees what, routes and addresses.
- HRMS-only things (attendance, leave, its report screens, its sign-in animation).
- Dark mode (not now). React Router stays on version 6. Charts stay on Recharts, only recoloured.

## Approaches
| Way | Trade-off |
|---|---|
| **Foundation first (chosen)** | Most pages change at once; checked stage by stage. Short mixed period. |
| Page by page | Safer per page, mixed look for a long time. |
| All in one go | Nothing to check until the end; easy to break things. |

## How
Shared parts keep their current names and props and are rebuilt inside from the HRMS versions, so pages do not need rewriting to pick up the look.

| Stage | What | You will see |
|---|---|---|
| 1. Colours and type | HRMS tokens in `index.css`, warm paper background, Caveat font | Warmer colours everywhere |
| 2. Frame | Sidebar, top bar, breadcrumbs, page heading (`components/layout`, `ui/Sidebar`, `ui/Navbar`). Current menu items and permissions kept | New menu and top bar |
| 3. Shared parts | Button, Input, Select, Card, Badge, Modal, DataTable, Pagination, DetailDrawer, Toast, empty states | Most pages look like HRMS |
| 4. Pages, in groups | Leads and Orders → Database → Events and DSR → Service → Domains, Dashboard, Reports → Settings and the rest | Leftover old colours, hand-made tables and centred layouts gone |
| 5. Documents | `design.md` and the UI rules in `CLAUDE.md` / `AGENTS.md` rewritten to match | — |

Size of stage 4: about 59 pages, about 3,700 hard-coded grey colour classes, 18 files with hand-made tables.

## Rules for the work
- One stage at a time on `tailwind4-befui`. Pushed to `staging` only when you say so. `master` untouched.
- After each stage: type check, tests, and a look at changed pages at 390, 768, 1024, 1440 and 1920 px.
- Printed work orders and quotations must look the same as before.
- Changelog entry when a stage goes to staging.

## My calls (change any)
- Icons: menu, top bar and shared parts move to the befui icon set now; icons inside pages move during stage 4.
- Side panel for rows: restyle the existing drawer now; add the HRMS up/down-key behaviour only where a list already uses a drawer.
