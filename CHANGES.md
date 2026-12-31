# CHANGES.md — Developer Feature Revision Log

> **Internal-only** history of every change to the S&M Hub, grouped **by feature** rather than by release date.
> Unlike `CHANGELOG.md` (client-facing release notes, one entry per version), this is the dev-side log: whenever a feature is touched again, it gets a **new revision** under its existing section, with date + version, instead of a fresh one-off note.

This file complements, and does **not** replace, the `CHANGELOG.md` conventions (both root and `au-marketing-api/CHANGELOG.md` must still be updated per that convention). It also complements `ISSUES.md` — the full plain-language writeup (what was reported, root cause, fix, edge cases) for any bug fix belongs there; this file just gets the short version tagged `[Issue]`.

## How to update this file (Claude must follow this)

1. On **every** change — frontend, backend, tooling, or script — update this file **in the same turn as the code**.
2. Find the feature section the change belongs to (index below). If none exists, create one and add it to the index.
3. Add a new revision block **at the TOP** of that section, bumping the revision number, and tag it `[Issue]` or `[Revision]` right after the version:
   ```markdown
   ### Rev N — YYYY-MM-DD (vX.Y.Z) — [Issue]
   - Short plain-language description of what changed.
   - Files: `path/to/file.tsx`, `au-marketing-api/app/routers/leads.py`, ...
   ```
   Use **`[Issue]`** for a bug fix — something that was reported (by the client or found internally) and broken, working incorrectly, or missing that should have existed. Use **`[Revision]`** for planned/requested feature work, redesigns, or scope changes that weren't a bug. A block can mix both if it genuinely contains both kinds of changes — say so in the text rather than picking one tag to hide the other.
4. **Never create a second section for the same feature** — always add a revision to the existing one. This keeps per-feature history in one place.
5. Root copy only — do **not** mirror into `au-marketing-api/CHANGES.md`.

## Feature index

- [List Pages — Back-Navigation Memory](#list-pages--back-navigation-memory) — rev 1.4.8
- [Leads Kanban](#leads-kanban) — rev 1.2.1, 1.2.2, 1.2.3, 1.2.4, 1.2.5, 1.2.7, 1.2.10, 1.4.1, 1.4.2, 1.6.3, 1.6.7, 1.6.8
- [Quotations & Quote Numbers](#quotations--quote-numbers) — rev 1.5.1 (3 times), 1.2.3, 1.2.5, 1.2.6, 1.2.8, 1.4.2
- [Orders (Inquiry Log)](#orders-inquiry-log) — rev 1.2.2, 1.2.3, 1.2.7, 1.4.6, 1.4.7, 1.5.9, 1.6.0, 1.6.1, 1.6.2, 1.6.3
- [Database — Contacts & Customers Scoping](#database--contacts--customers-scoping) — rev 1.5.1, 1.2.7
- [Dashboard, Reports & Performance Leaderboard](#dashboard-reports--performance-leaderboard) — rev 1.6.8, 1.6.7, 1.4.9, 1.4.8, 1.2.0, 1.2.1, 1.2.5, 1.2.9, 1.4.2, 1.4.3, 1.4.5
- [Who's Online / Presence](#whos-online--presence) — rev 1.6.7, 1.4.9, 1.2.0, 1.2.1
- [Regions, Domains & Employee Sync](#regions-domains--employee-sync) — rev 1.2.0, 1.2.4, 1.2.5
- [Quotations Page (list & filters)](#quotations-page-list--filters) — rev 1.5.1, 1.2.1, 1.2.2
- [DSR (Daily Status Reports)](#dsr-daily-status-reports) — rev 1.2.7
- [Audit Log](#audit-log) — rev 1.5.1 (4 times), 1.2.7, 1.4.2
- [Global Search](#global-search) — rev 1.4.2
- [Global UI, Formatting & Bug Fixes](#global-ui-formatting--bug-fixes) — rev 1.6.7, 1.4.9, 1.2.2, 1.2.3, 1.2.5, 1.2.10, 1.4.3, 1.4.5, 1.6.3
- [Tooling & Scripts](#tooling--scripts) — rev 1.2.1, 1.2.6, 1.4.8, 1.4.9, 1.4.2, 1.4.5, 1.6.7, 1.6.8
- [Design System Documentation](#design-system-documentation) — rev 1.2.6
- [External Visiting Card Integration](#external-visiting-card-integration) — rev 1.3.0, 1.4.10
- [Events & Exhibitions](#events--exhibitions) — rev 1.3.0, 1.5.3, 1.6.3, 1.6.6
- [API Reference Documentation](#api-reference-documentation) — rev 1.3.0
- [Intranet SSO](#intranet-sso) — rev 1.3.1
- [HRMS Daily Service Reports & Expenses](#hrms-daily-service-reports--expenses) — rev 1.4.2, 1.4.5, 1.4.7
- [Numbering Series](#numbering-series) — rev 1.4.7, 1.6.3
- [Dashboard Star Performer](#dashboard-star-performer) — rev 1.4.7
- [User Guide & Rules Handbook (PDFs)](#user-guide--rules-handbook-pdfs) — rev 1.4.7
- [Service Module](#service-module) — rev 1.4.0, 1.4.1, 1.4.2, 1.4.3, 1.4.4, 1.4.5, 1.4.6, 1.4.7, 1.4.11, 1.4.12, 1.4.13, 1.4.14, 1.4.15
- [Settings Page](#settings-page) — rev 1.5.9

---

## Settings Page

### Rev 5 — 2027-01-01 (after v1.6.9) — [Revision]
- **Kinder words on the closed screen.** New heading "We are fixing our records", plainer text saying some companies and contacts were saved more than one time, and gentle "Tip" reminders that change every few seconds (search before adding, use the name that is already there). Clearer layout: heading, what happened, "your leads and orders are safe" and the tip on the left; the expected date and countdown in a box on the right (stacked on phones). The explanation is bold.
- Files: `pages/MaintenancePage.tsx`, `components/settings/MaintenanceSetting.tsx`, `src/test/maintenance.test.tsx`

### Rev 4 — 2026-12-31 (after v1.6.9) — [Revision]
- **Closed for cleaning.** Settings > Maintenance (super admin only) has a checkbox to close the app for everyone else or open it again, with the expected date and time (India time). Every link shows "We're cleaning up our data" with an animated scene (same simple flat style and person as the "HRMS has moved" page: she gasps at a big heap of pages and fat files, carries armfuls to the CRM screen, joins them into one and drops it into the database while the heap shrinks; rests on a bean bag with chai, naps and cheers, with facial expressions; letters only, no real names) and a live countdown, before login too. "Admin sign in" at the bottom leads to the login page.
- The server refuses everyone except HRMS super admins with 423 while closed (staff and `marketing.admin` do not count), so an open tab cannot save. Reminder jobs wait. HRMS messages are still accepted.
- It never opens by itself on the expected day; screens that are open notice within 15 seconds.
- The switch is row 3 of `marketing_settings`, so there is no migration.
- Files: `au-marketing-api/app/maintenance.py` (new), `au-marketing-api/app/routers/maintenance.py` (new), `au-marketing-api/app/dependencies.py`, `au-marketing-api/app/scheduler.py`, `au-marketing-api/app/main.py`, `components/MaintenanceGate.tsx` (new), `pages/MaintenancePage.tsx` (new), `components/CleaningScene.tsx` (new), `components/settings/MaintenanceSetting.tsx` (new), `lib/maintenance.ts` (new), `lib/api.ts`, `lib/marketing-api.ts`, `App.tsx`, `components/layout/DashboardLayout.tsx`, `pages/SettingsPage.tsx`

### Rev 3 — 2026-12-23 (after v1.6.0) — [Revision]
- **New Approvals tab** (only for `marketing.admin`) with two switches, both off by default: **Skip order terms approval** and **Skip work order approval**. Made so people can test the whole order flow without an approver.
- While a switch is on, "Send for approval" approves straight away: HRMS is not asked and nobody is notified. Required details must still be filled, and it locks after approval as usual. Anything already waiting still needs its approver.
- The history says "Approved automatically (approval is turned off in Settings)" (new history action `auto_approved`), so it is never shown or printed as a person's approval. The audit log records who changed a switch and each automatic approval.
- Stored in the existing settings record (`approvals`), so no migration. Keep both off on the live site. HRMS still needs an `order_terms` approval template before real use.
- Files: `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/orders.py`, `au-marketing-api/app/routers/order_setup.py`, `au-marketing-api/tests/test_skip_approval.py` (new), `pages/SettingsPage.tsx`, `components/orders/OrderTermsCard.tsx`, `components/orders/OrderSetupCard.tsx`, `lib/marketing-api.ts`, `ROLE_SCOPING_RULES.md`, `design.md`

### Rev 2 — 2026-12-16 (v1.5.9) — [Revision]
- **Coloured tab bar.** Each Settings tab has its own colour (Profile blue, Audit Logs amber, Versions violet, Visibility teal, Work Order Formats orange); the open tab is underlined and tinted. Text only, no icons.
- **Work Order Formats list is now a proper table** (same layout as the Events page): search, an equipment filter, columns for format, equipment, company, lines, standard sizes, version, and Edit / Copy / Remove on the right. Clicking a row opens it. Pagination underneath.
- **Icons switched to the befui icon set** (`components/befui/icons.tsx`) on the Settings page (tabs, Profile rows, other tabs on that page) and the whole Work Order Formats screen (list and editor), instead of lucide. The decorative coloured icon chips on the tabs and in the formats table were then removed (plain text), at the user's request.
- **Format editor lines read like sentences, and Edit opens a question form.** Each line shows as e.g. "Capacity · the user types it. Must be filled." Edit asks: what is it called, what does the user fill in (short text / number / pick from a list / Yes or No), should it start with a value, must it be filled before the job counts as complete, what are the choices (lists), does it have a unit, and should it show always or only in some cases. Replaces the spreadsheet-style grid of boxes and switches.
- **Format opens as the real work order page.** Opening a format now shows it laid out like the printed work order / the Word files (logo and company header, Date / WO no / Job no block, section tables, Documentation, Special instruction). Click a value to change what a new job starts with (text, number, pick from list, Yes/No), click the red * beside a line to make it required, and edit the documentation and instruction bullet lines in place. A second tab, "Lines and sizes", keeps the structure editor (add/remove/reorder lines and sections, choices, standard sizes). "Print a blank copy" prints the format through the same code as a real job. The old plain Preview and the documentation boxes were replaced by this page.
Files: `components/settings/WorkOrderDocument.tsx` (new), `components/settings/WorkOrderFormatsSettings.tsx`
- **Work Order Formats editor: edit right in the row, no Edit click.** Each line is one row: name, "Already filled with" (type it, or pick for a list, Yes/No for yes/no lines) and a "Must fill" switch, all editable in place. The `...` button opens a small panel only for the rare things (kind of answer, choices, unit, show-only-when, move, remove). All sections are open by default. The screens sit on the page background (no card) and the Save bar floats at the bottom.
- `design.md` gained three short sections for these patterns (coloured tabs, settings rows, icon-led list table).
Files: `pages/SettingsPage.tsx`, `components/settings/WorkOrderFormatsSettings.tsx`, `design.md`

### Rev 1 — 2026-12-16 (v1.5.9) — [Revision]
- **Profile tab tidied.** The big avatar block, the far-apart Email/Status columns and the mismatched rows are replaced by one compact profile row (small avatar, name, "Active", role and email on one line) and one "Connected services" list. Gmail account, HRMS employees and Permissions now share the same row layout: icon, title, one line, action on the right. Gmail's "Connect account" is the only solid button. Room is left at the bottom so the notification bubble no longer covers "Clear cache". The Save changes / Reset buttons are gone: they only showed a "preferences updated" toast and saved nothing. Other tabs and the page header are unchanged.
Files: `pages/SettingsPage.tsx`

## List Pages — Back-Navigation Memory

### Rev 2 — 2026-10-23 (v1.5.0) — [Issue]
- On Leads, the Won/Lost toggle, date range (preset and from/to), employee filter and "Created by me" were not covered by the Back-navigation memory, so they reset after opening a lead and pressing Back. They now use `useRestorableState` like the other filters. Orders already had these.
- Files: `pages/LeadsPage.tsx`

### Rev 1 — 2026-10-21 (v1.4.8) — [Issue]
- Client reported: open a lead/order from a long list, press Back, and the page is at the top again with search/filters cleared. Cause: the list page is unmounted on navigation and rebuilt on Back, with all scroll and filter state in plain `useState`.
- Fix: new shared hook file with `useRestorableState` (drop-in `useState` that keeps its last value only when arriving via Back/Forward) and `useScrollMemory` (saves page scroll + every inner scroller, e.g. kanban sideways and per-column, and restores after the first data load). Sidebar clicks and new links still start clean. In-memory only, a hard refresh resets.
- Applied to Leads, Orders, Contacts, Organizations, Customers, Events list (search, page, page size, status/date/employee filters, event type).
- Files: `hooks/useListMemory.ts`, `pages/LeadsPage.tsx`, `pages/OrdersPage.tsx`, `pages/ContactsPage.tsx`, `pages/OrganizationsPage.tsx`, `pages/CustomersPage.tsx`, `pages/EventsListPage.tsx`

---

## User Guide & Rules Handbook (PDFs)

### Rev 2 — 2026-10-21 (v1.4.9) — [Revision]
- New short client-facing PDF **"Who Sees What — Role Scoping Explained"** (`docs/user-guide/scoping.html` → `scoping.pdf`, 6 pages, same BeForth styling as the other handbook PDFs): the idea in one minute (permissions vs scoping), the roles in simple terms, the reporting line and who sees a record created by whom, the three adjustments (assignee, filed on someone's behalf, order creator / who can assign), what each area follows (leads, orders, contacts, customers, organizations, events, Domains page, Service), how the dashboard numbers are scoped (incl. Follow-ups Needed, Star Performer), and a "Why can't I see this?" checklist. Source of truth is `ROLE_SCOPING_RULES.md`; the longer `rules.pdf` (app v1.4.7) is untouched.
- To rebuild: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer --virtual-time-budget=20000 --print-to-pdf=scoping.pdf file://$PWD/scoping.html` from `docs/user-guide/`.
- Files: `docs/user-guide/scoping.html`, `docs/user-guide/scoping.pdf`

### Rev 1 — 2026-10-19 (v1.4.7) — [Revision]
- Two BeForth-styled PDFs in `docs/user-guide/`: **User Guide** (48 screenshots across the core pages, daily work, events, service, admin and settings, each with numbered red highlight boxes and a matching legend) and **Rules & How It Works** (roles vs permissions vs Visibility Settings, the reporting-chain scoping tables, and every automatic rule with what / why). Built from HTML and printed with headless Chrome; screenshots are demo data (`india-seed`).
- To rebuild: edit `guide.html` / `rules.html`, then `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer --virtual-time-budget=20000 --print-to-pdf=<name>.pdf file://$PWD/<name>.html` from `docs/user-guide/`. The red boxes were drawn on the live page (positioned from each element) just before capture, so new screenshots need the same treatment.
- Not covered: Login, Schema, Financials, Inventory, Report Templates, region create/edit forms, and the per-lead Lost pop-up. `docs/USER_GUIDE.md` still has its old `[SCREENSHOT]` placeholders.
- Files: `docs/user-guide/guide.html`, `rules.html`, `style.css`, `img/*.jpg`, `guide.pdf`, `rules.pdf`

---

## Dashboard Star Performer

### Rev 11 — 2026-12-27 (v1.6.1) — [Revision]
- Star performer is now a slim dark-blue strip under the greeting banner of every role dashboard (photo with crown, "#1 this month" and a trophy; still no numbers). On hover the card lifts, a shine sweeps across, and the crown and trophy move.
- App background and greys changed from cream to cool neutrals
- Top-bar search is now the befui command palette (⌘K); solid gold animated trophy; Lead Breakdown redrawn with an Open/Won/Lost bar and clickable stage and source rows.
- Domains tab: the domain → region → people tree now uses the befui hierarchy (joined lines, animated open/close, drag or Alt+arrows to reorder regions); the target and quotation bars are four animated quarter bars, now including Q4.
- Changing a person's role on Domains now uses a smaller befui dropdown and asks for confirmation before saving.
- Lead page: new header with name, stage and value, a tidier details grid, befui tabs, and boxed sections in the Edit popup.
- Leads filter bar sits in one white card with clearer on/off filter pills; the lead page's add-log form and first-quotation box use the full width in fewer rows.
- First-quotation box: manual quote number moved below Generate, marked for older backdated leads only, and greyed out once a number is generated.
- Small buttons are now the same height as input fields across the app; quotation lines in the enquiry log are tidy rows with proper buttons.
- Leads: wider search box; the employee filter is now a befui popover with search, ticks and a selected count.
- Quotations page: filters on one row, compact table with clearer quotation number, file, lead and inquiry, and boxed row buttons.
- Fonts: Caveat for the greeting and empty messages; JetBrains Mono for codes and keyboard keys (lead and quote numbers stay in the normal font).
- Orders page: filter bar in one white card with the same employee filter as Leads, dropdown for stages, boxed row buttons, lost leads in the standard table.
- Mark as Won popup, New Order page and order detail page (header and history) redesigned.
- Yes/No switches: taller, with tick and cross, green for Yes and red for No.
- Work order creation: one plain list of companies with befui checkbox, series dropdown, date and FAT in one row.
- Work order block: date, FAT and job count shown as badges under the number; full-width equipment search.
- Job details page follows the lead form: one card with numbered section headings.
- Options and packaging: when jobs are unsaved, lists each job with its status and a link to fill it.
- Organizations: Database tabs as a segmented switch (all four Database pages), initials, industry and status badges, boxed row buttons.
- Customer, Contact and Organization forms follow the lead form: numbered sections with dividers, switch for Active, segmented tabs on Organization.
- Organization form: no step number; plants show as a clear list, plant fields in two columns with full-width address lines.
- My Team: segmented period switch, shared filter pills, headline cards with icons, Team Breakdown uses the app table with progress bars; headline numbers in one strip, table scrolls inside its card, summary shown as bars.
- Events pages: same switches, fields, tables and notices as the rest of the app.
- Quick-view side panel: cleaner header and details laid out two across.
- Tables, cards, page numbers, search box, buttons, popups and side panel follow the HRMS design across the app.
- Hand-built tables (Dashboard, Reports, Settings, DSR, Service and others) use the same table as the rest of the app.
- MIS page uses the same switches, search box, tick box and labels as the rest of the app.
- MIS person side panel: each block in its own card, numbers in a framed grid.
- MIS team table: column headings stay on top again while scrolling; framed totals and tighter rows.
- Service contracts list and New/Edit contract form follow the same design as other lists and forms.
- Service plan, visit report, service work order and the new-complaint form use the same controls, popups and labels as the rest of the app.
- Service visits and work orders lists follow the same design as other lists.
- Store / Dispatch, complaints and service reports follow the same design as the other pages.
- Page backgrounds use the HRMS warm paper colours, and the remaining older dropdowns, text boxes, date boxes, checkboxes and switches now match the rest of the app.
- Lead, order, quotation, organization, customer and contact screens use the same dropdowns, text boxes, date boxes and popups as the rest of the app.
- The Leads page popups and settings boxes use the same fields and checkboxes as the rest of the app. The kanban board is unchanged.
- The last few small boxes in quotations, DSR forms, report templates, numbering series and settings match the other fields.
- Controls are 36px high, text and borders use the HRMS warm colours, and popups are built on the same dialog base as HRMS (v1.6.2).
- The set-goal popup shows the amount in Lakh/Crore, the per-quarter and per-month split, and "Use team sum" / "Clear goal" buttons.
- Create/Edit Domain and Region pages are split into titled sections with on/off switches and a save bar that stays in view; delete and other confirm popups redesigned, and domain/region delete now names what is being deleted.
  Files also: `pages/DomainFormPage.tsx`, `pages/RegionFormPage.tsx`, `components/domains/FormParts.tsx`, `components/ui/ConfirmModal.tsx`
  Files: `pages/DomainsPage.tsx`, `components/befui/hierarchy.tsx`, `components/domains/QuarterTrack.tsx`
- Sign-in page rebuilt to match HRMS; sidebar footer is an account menu (Settings, Support, Logout); page dot pattern removed; `design.md` rewritten from the current code.
- Top-bar quick-add and notification menus now use the befui popover and buttons; Settings and Support are full rows at the foot of the sidebar..
- It appears at once: outline while loading, and this month's winner is remembered in the browser.
- Greeting banner is full width and larger, with a live pipeline by stage, a "what the month needs" line and rotating motivation lines. The hot/open lead counts, date line, role preview and Refresh were removed from it.
- The banner's quick actions are one action bar with New Lead highlighted.
- Pointing at a pipeline stage makes it grow while the others shrink, and shows its share of all leads and its size rank.
- Month numbers (to go, days left, per day) sit above the action buttons; many more motivation lines, chosen to fit the time of day, target and month-end; each line types itself out.
- Files: `components/dashboard/StarPerformerCard.tsx`, `StarPerformerSlot.tsx`, `DashboardHero.tsx`, `pages/dashboards/*`, `index.css`

### Rev 10 — 2026-10-23 (v1.5.0) — [Issue]
- A domain head could still win Star Performer. A person has two numbers (HRMS employee id, Django user id) and leads hold either: a filed-on-behalf lead holds the user id, and a lead with no explicit owner defaults `assigned_to_employee_id` to the creator's user id (`leads.py` create). The exclusion now blocks both numbers of every Domain head, the user id is taken only from that head's own `MarketingEmployee` row (looking the other way round also blocked unrelated people whose user id equals a head's employee id and could empty the card). Known limit: a different person whose employee id equals a head's user id is still skipped (the two id counters can overlap and owner numbers can't be told apart).
- Files: `au-marketing-api/app/routers/dashboard.py`, `au-marketing-api/tests/test_star_performer.py`

### Rev 11 — 2026-11-28 (v1.5.3) — [Revision]
- Cost tabs ask only for money spent. Every cost tab shows Budget, Spent and the difference. Space Booking, Table Booking and Travel & Hotel are single "Amount spent" boxes (budget area/price are no longer re-typed).
- [Issue] Travel tickets vanished after refresh (saved under the vendor field); old ones show again. Local travel proofs now follow a fixed entry id, not the list position.
- Event cost report redone: readable file name, summary, wide graphs (PDF and Excel pictures), details (local travel, gifting, payments, employees); landscape PDF of numbers / graphs / details; Excel tabs Summary, Graphs, Details. Budget plan and yearly budget exports unchanged.
- New **Employees** tab after Overview to add or remove the event's people (saves immediately).
- Files: `pages/EventDetailPage.tsx`, `lib/event-costs.ts`, `lib/marketing-api.ts`, `src/test/event-costs.test.ts`

### Rev 10 — 2026-11-28 (v1.5.3) — [Issue]
- Events list: Budget column shows only the planned budget ("Not set" if none), never spent money. Year and ticked exhibitions survive refresh and Back. Year box no longer overlaps Roadshow on narrow windows.
- Audit log: readable event changes with ₹ amounts and names (budget plan, vendors, local travel, gifting, employees); no entry for a save that changes nothing; creation details; attachment downloads and budget preview/Excel/PDF exports are logged (`POST /api/events/export-log`).
- Files: `pages/EventsListPage.tsx`, `lib/event-costs.ts`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/events.py`, `au-marketing-api/app/schemas.py`

### Rev 9 — 2026-10-21 (v1.4.9) — [Revision]
- Star Performer card restyled: cream-white card with a warm amber glow instead of solid gold, gradient-ring avatar with a pulsing glow and the crown, a slow light sweep across the card, a sparkle icon in the footer. Username-style names ("shubham.badgujar") are shown in two tones; normal names stay one colour. Region/domain still not shown. Animations are CSS in `index.html` (`star-sweep`, `star-glow`) and switch off for reduced-motion users.
- Files: `components/dashboard/StarPerformerCard.tsx`, `index.html`

### Rev 8 — 2026-10-21 (v1.4.9) — [Revision]
- The Star Performer card no longer shows the region/domain chip under the name; it shows just the photo and name. (The API still returns region/domain, unused.)
- Files: `components/dashboard/StarPerformerCard.tsx`

### Rev 7 — 2026-10-21 (v1.4.8) — [Issue]
- Star Performer credited a lead's *owner*, so when a coordinator added a lead "on behalf of" someone (owner defaults to the coordinator) the coordinator got the win. Now a lead with `on_behalf_of_by_employee_id` set is credited to `created_by_employee_id` (the person it was filed for); all other leads still go to the owner. Only the Star Performer tile changed — targets, leaderboards and reports still use the owner.
- Files: `au-marketing-api/app/routers/dashboard.py`, `au-marketing-api/tests/test_star_performer.py`

### Rev 6 — 2026-10-19 (v1.4.7) — [Issue]
- **Star Performer showed "Employee #598".** The name came only from the winner's active region assignment; someone without one fell back to a bare id (and had no region or photo). The name is now looked up in order: region assignment → local employee cache → HRMS (which also gives the photo; it pages through the HRMS employee list when no name is known) → the username on their leads. The region/domain falls back to the region of one of their leads. "Employee #id" only appears if no name exists anywhere.
- A failed HRMS lookup is no longer remembered (it used to be cached for 6 hours); it is logged instead ("Star performer: no HRMS profile found for employee …").
- Files: `au-marketing-api/app/routers/dashboard.py`, `au-marketing-api/tests/test_star_performer.py`

### Rev 5 — 2026-10-19 (v1.4.7) — [Revision]
- **"Leads around the world" map widget** on the Domain Head and Super Admin dashboards (full-width tile under Leads by Region). Uses the befui world map (ported to `components/dashboard/WorldMap.tsx`, lazy-loaded so only these dashboards download its country shapes). Domestic leads all count as **India**; for an **Export** domain each region is a country, matched by region name (with common spellings such as UAE/USA/UK); regions that aren't a country go in a "Not on the map" line, leads with no region are counted in the subtitle. Domain filter pills + a Leads / Won value / Open pipeline switch; hover a country for leads · open · won. New `GET /api/dashboard/world-map` (creator-chain scoped; 403 for anyone except a super admin or a domain head who heads an Export domain — the card hides itself on 403).
- The card grows to fit the map (no inner scrolling); the map is capped at a readable width.
- Files: `au-marketing-api/app/routers/dashboard.py`, `au-marketing-api/tests/test_world_map.py`, `components/dashboard/WorldMap.tsx`, `WorldMapPanel.tsx`, `WorldMapCard.tsx`, `pages/dashboards/DomainHeadDashboard.tsx`, `SuperAdminDashboard.tsx`, `lib/marketing-api.ts`, `src/test/world-map.test.tsx`, `src/test/role-dashboards-ui.test.tsx`

### Rev 4 — 2026-10-17 (v1.4.7) — [Issue]
- **Monthly Target ring no longer breaks on a tiny target.** A target of ₹167 against ₹6.91 Cr achieved showed "41461658%", overflowing the ring and wrapping the Projected amount. The ring now caps at "999%+", the centre text shrinks for long values, the Avg / day and Projected amounts no longer wrap, and when the target is over 5× below what was achieved a small note says the target looks too low and points to the Domains target amounts.
- Files: `components/dashboard/TargetRingCard.tsx`

### Rev 3 — 2026-10-17 (v1.4.7) — [Issue]
- **Chart tooltips no longer blanket the bars.** All ApexCharts tooltips on the dashboards are now compact (global styles in `index.html`). Leads by Region additionally gets a small tooltip pinned in new headroom above the tallest bar (it used to sit on the region's own bars) and the region's ₹ chip lights up on hover.
- **Star Performer card redesigned** — gold card (no shine/sparkles) with a header row (label + month), larger photo with crown, bigger name, region pill, a faint trophy watermark and a "Top closer of the month" footer so the tile is full rather than empty. The old light-sweep animation and its CSS were removed.
- Files: `components/dashboard/LeadsByRegionCard.tsx`, `components/dashboard/StarPerformerCard.tsx`, `index.html`

### Rev 2 — 2026-10-17 (v1.4.7) — [Revision]
- **Star Performer is now its own 3-col tile beside the greeting** (not inside the blue hero); the greeting is 9 cols and the four KPI cards sit in their own row beneath. The star tile hides itself if the request fails.
- Files: `components/dashboard/StandardKpis.tsx`, `components/dashboard/StarPerformerCard.tsx`, `components/dashboard/DashboardFrame.tsx`, `pages/dashboards/*Dashboard.tsx`, `src/test/role-dashboards-ui.test.tsx`

### Rev 1 — 2026-10-17 (v1.4.7) — [Revision]
- **"Star Performer of the Month" card beside the greeting** on every role dashboard: one company-wide winner — the employee with the highest total closed value of leads won this month (by Won date, so backdated Won dates count in their month, same rule as MIS). Domain heads (anyone set as a Domain's head) are not eligible. Gold card with HRMS profile picture (initials if none), name and region; no value or counts are shown or returned by the API. Empty state when nobody has won yet.
- **MIS "leads created" now follows the enquiry date.** A lead is counted in the month of its earliest real enquiry/quotation log when that is earlier than the day it was saved, so a lead entered late with a backdated enquiry date counts in the backdated month (personal MIS and team overview). Past months recalculate automatically; leads with no such log keep their saved date.
- Files: `au-marketing-api/app/routers/dashboard.py`, `au-marketing-api/app/routers/reports.py`, `components/dashboard/StarPerformerCard.tsx`, `components/dashboard/DashboardHero.tsx`, `lib/marketing-api.ts`, `index.html`

---

## Numbering Series

### Rev 2 — 2026-12-29 (v1.6.3) — [Issue]
- **Numbers follow India time.** The day, month and financial year in a number, and the reset to 001, now change at midnight in India instead of 5:30 am (the code used UTC).
- Files: `au-marketing-api/app/routers/series.py`, `au-marketing-api/tests/test_series_india_time.py`

### Rev 1 — 2026-10-16 (v1.4.7) — [Revision]
- "Used for" now also offers **Work Order** and **Job Number**. The Pattern builder has a new **Financial Year** button (`{FY}`, Apr–Mar, e.g. `2026-27`, worked out from the date at generation time), and "Reset counter" has a new **Every financial year (Apr–Mar)** option. No migration (both columns are plain text).
- Files: `pages/NumberingSeriesPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/series.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/models.py`

## Service Module

New module covering everything after the sale — maintenance contracts, service visits, work orders, store material dispatch, complaints and service reports. Built in stages so each is reviewable on its own. Built straight from the client's 22-step requirement doc.

### Rev 21 — 2026-09-30 (v1.4.3) — [Revision]
- **Work order files + "upload the file" reminders.** The client's work order document (PDF / Excel / Word / CSV / image, up to 20 MB, several files allowed) can now be uploaded on the work order — one block per visit of the contract (plus a "General" block), each tagged "File missing" / "N files uploaded"; download and remove are there too. New Work-order flow: create the work order first (parts, departments), save, then attach the client's file per visit.
- **Reminder to upload:** 30, 15 and 7 days before a visit (customer's date first) until at least one file is on that visit, once per step, restarting if the visit date moves. Goes to the **heads of the departments chosen on the work order** and to the work order's creator (so it always reaches someone). A plan visit with no work order yet asks to "Create the work order and upload its file" (to whoever created the visit/plan); a complaint visit is only reminded if it has a work order.
- **Department heads:** when a work order is saved, each chosen department's head is looked up from HRMS and stored with it (`departments` JSON now also holds `head_name`, `head_user_id`, `head_employee_id`). The lookup is best-effort — it reads a `head` / `manager` field off the HRMS department record and, if HRMS only gives an employee id, maps it to a sign-in user through the local employee cache. If nothing is found the reminder still goes to the creator. To make it exact, the shape of HRMS's `/departments/` response is needed. Heads choosing who handles the file ("the head will choose later") is not built — waiting on that module.
- **Work order page: read-only view + Edit.** A saved work order now opens as a tidy read-only view — Customer and the status steps at the top as their own boxes, then ONE box (thin dividing lines) holding Details (departments, store lead time, notes), the Parts & materials table (with which visit each is for, needed-by, sent status and shipments), Work order files (upload / download works here) and the customer checklist. The parts box in edit mode was reworked: a separate store-lead-time strip at the top, aligned columns (Part / Qty / Unit / For visit / Needed by) with the app's table-header labels and a divider between parts instead of a box round every row, the status / customer's name / shipments / proof files on a small line under each part, and a single Add another part button. The Customer box and the one shared box follow the app's own design (shared Card, small uppercase grey labels, Badge, the Card header pattern for each section's title and one-line hint, thin dividers) — no custom gradients or coloured icon tiles. Each section has a title with a one-line hint and a count badge (parts, files, checklist "2/5 ready") so they are easy to tell apart. **Edit** switches to the form; **Save** or **Cancel** goes back. A new work order still starts in the form. People without edit permission only see the view.
- **Work order files moved out of the info box into their own card** (under the Status box). On a contract's work order the upload boxes are shown for the visits coming up within 2 months (and ones with no date yet); later and finished visits are tucked under "Later and finished visits" (still uploadable), each visit shows "Visit in N days" and "File missing" / "N files uploaded".
- **Files are shared with the departments chosen on the work order:** the Work order files box shows "Shared with: <departments>", and when a file is uploaded the heads of those departments get a notification (with a link to the work order) — best-effort, and only where HRMS gave a head. The Work Orders list has a Files count column. Anyone with `service.view` can still open the file; picking who in a department sees it is left to the department head later.
- **Read-only work order box polish:** the parts section heading now says how many parts are sent (e.g. "2 of 5 parts sent — for each visit"); a part's Needed-by date gets a small "Due in 2 days" / "Due today" / "Overdue by N days" tag while it is not fully sent; a small caption under the box shows who prepared it, when, the last update and the revision. Layout unchanged.
- **Work order page layout restored to boxes:** the page had been flattened into one plain sheet; it is back to Customer, Status and Work order files as their own boxes, then ONE box (thin dividers) for Details, Parts & materials and the customer checklist in the read-only view; edit mode shows separate cards.
- **Work order files box made clearer:** a plain subtitle ("The client's work order document (PDF or Excel) — upload one for each visit"), a summary ("1 of 3 upcoming visits has a file") with who it is shared with, then one row per visit: visit name (the nearest marked "Next visit") and date with "in N days" (amber within 30 days, red within 7 while the file is missing) | the files, or "No file uploaded yet" | an Upload button ("Add another" once there is a file). Far-off and finished visits sit under "More visits"; files that are not for one visit are under "Other documents".
- **Work order files: ONE file per visit, with labelled columns.** The box now has column titles — Visit | Visit date | Work order file — the date shows "in 12 days" (or "Date passed N days ago — visit not marked done" in red), and only a visit that is actually coming up is tagged "Next visit". Uploading again **replaces** the visit's file (the button says "Replace file"); the API accepts one file per upload and removes the old one. The "Other documents" row only shows if files that are not for one visit already exist.
- **Work order files: every visit is listed** (soonest first, finished last, no more hidden "More visits"), and the upload button unlocks when the visit is within 2 months; a visit further away shows a disabled button with "Opens <date>" (visit date minus 2 months). A visit with no date yet can be uploaded for; a finished visit shows "Visit done".
- **Work order files rows tidied:** visits are named "Visit 1" / "Extra visit 1" with the typed title as small grey text underneath; far-off dates read "in about 5 months" / "in about 2 years"; an unfinished past visit shows "N days overdue" with "Visit not marked done" beneath; the file shows its size and uploader on a second line; a not-yet-open upload shows a lock and "Opens <date>" instead of a greyed button; summary reads "Work order file uploaded for 1 of 2 visits".
- **Work order approval now follows the HRMS approval template (category "Service Work Order").** When a work order is created the API asks HRMS (`GET /api/rbac/approval-templates/`, key `service_work_order`) who approves it for the person preparing it, and keeps that chain on the work order (re-read on each save while it is still Prepared and nothing is approved). The Status box shows the chain (Prepared → Level 1: name → … → Approved), "Waiting for <name> (level k of N)", and a history. Only the person at the current level can **Approve** (a super admin can approve any level); each approval is recorded with who/when; after the last level the work order is Approved and the parts reach the store. The approver can **Send back** with a reason (approvals restart from level 1, the preparer is notified and can **Send for approval** again); an approved work order can be sent back by any approver in the chain. The next approver (and the preparer on approval / send-back) gets an in-app notification where the person's sign-in id is known. **If HRMS returns no chain (or is unreachable) the old Mark Checked / Approve buttons and permissions still work.** The Work Orders list shows who it is waiting for. Needs HRMS with the `service_work_order` workflow wired (migrations 0085/0086 on the HRMS side); routes saved as `leave` before that fix must be corrected in HRMS.
- **Reopen / send back now asks why.** "Reopen for changes" and "Back to Prepared" (work orders without an approval chain) open a box asking for a reason (required), the same as "Send back" does with an approval chain; the reason is saved (shown in an amber banner on the work order until it is approved again), kept in the history and written to the audit log.
- **"Reopened N×" marker.** A work order that was sent back or reopened shows an amber "Reopened N×" tag next to its status — in the Work Orders list and on the work order — and its History (who, when, why) is listed in the Status box in both modes. Reopen / send-back were already stored in the history table and the audit log.
- **Removed the "Send list to customer" button** from the customer checklist (the checklist and the tick boxes stay). The old "✓ Sent to the customer on …" note still shows on work orders where it was already sent. The `send-prerequisites` API endpoint is left in place, unused.
- **"Report" renamed "Visit report"** on the Service Plan buttons ("Visit report", "Fill visit report"), the complaint page tooltip, the visit report screen's status line and section title, and the close-complaint note.
- **Visit report: "Visit type" and "Which part was fitted?" now line up** (they used different label styles, so one box sat lower than the other; both now use the same label and spacing).
- **Visit report no longer reloads the whole page** after uploading a file, saving, adding calibration etc. — it refreshes quietly in the background (no full-page spinner) and no longer overwrites text that was typed but not saved yet.
- **Visit report: read-only view after saving, with Edit.** Once a visit report exists (draft or submitted) the page shows everything as plain text in ONE box — what was done, calibration, PO difference, photos & documents and the report summary — instead of the typing boxes. **Edit** switches back to the form (Cancel discards); saving the draft or submitting returns to the view. A report that has not been started still opens in the form. Uploading photos / documents and recording a customer's PO answer still work from the view.
- **Customer search now finds the contact person, not just the company** (`GET /api/customers/search`): it matches company name, the primary contact's first / last / full name, email and phone. It is shared by the Lead, Contract and Complaint forms. The complaint form's results now show the person and phone under the company name, the chosen customer reads "Company — Person", and the hint says "company or contact name, email or phone".
- **Numbering series is now picked from a dropdown** (active series only, shown as name — pattern) on the Service contract and complaint forms instead of typing the code — a mistyped code used to be skipped silently, leaving "—" in the Contract # / Complaint # column. New `components/service/SeriesSelect.tsx`.
- **Look-alike customers can now be told apart in the customer pickers** (complaint form and contract form): each result gets a third line "Customer #12 · <plant> · <customer number>". The customer search now also returns each customer's plant name.
- **Complaint form: the contract dropdown tells contracts apart.** Each line now reads "number · type · period · plant · status" (e.g. "AMC-0012 · AMC · 1 Apr 2026 – 31 Mar 2027 · Kalinganagar Plant · Active"), active contracts come first (soonest to end first), and after choosing one a small summary shows its status, plant, dates and what is included / chargeable.
- **Contract form: a person who is already a customer is connected, not duplicated.** Picking a contact from the "Did you mean an existing contact or customer?" list who is already a customer now connects the contract to that customer (toast: "… is already a customer — connected to it"); when a new customer is created from a contact, that contact is marked as converted (same as converting a contact on the Leads side), so the next contract for the same person finds the customer. Customers already duplicated are not merged.
- **Complaints show their contract number:** a new "Contract #" column in the complaints table (number + type, or "Not under a contract"), a "Contract …" line on each kanban card, the contract number in the complaint page's header line, and the complaint search also matches the contract number.
- **Editing a contract can now give it a number.** Picking a numbering series while editing a contract that has no number yet makes its number on save (before, the edit form sent the series but the API ignored it, and numbers were only ever made on create). A contract that already has a number shows it read-only and is never renumbered; a series that cannot make a number now gives a clear error instead of being skipped.
- **Edit fixes (audit of the Service edit screens):** (1) changing a contract's plant now also updates the plant on its plan visits and its work order (visits raised from a complaint keep their own site); (2) on a work order, a saved part is now edited by its **id**, so renaming it or moving it to another visit keeps its shipments, dispatch status and proof files (before, a rename / visit change deleted the line and made a new one); if a part is moved to another visit and its "Needed by" was still the old automatic date, it is worked out again for the new visit. Not yet done: an Edit screen for complaints, and choosing the visit's engineer.
- **Engineer on a visit can now be chosen.** New search-and-pick Engineer field in the Service Plan's Add / Edit visit box and in "Schedule a visit" on a complaint (`components/service/EngineerPicker.tsx`), an Engineer column in the plan's visit table, and the choice is saved (the API already stored it). The engineer now receives that visit's reminders and the Reports "By person" tab counts the visit under them. People who manage visits or complaints can now search employees for this (the employee list previously needed `marketing.view_domain`).
- **The engineer assigned to a visit can fill in and submit its visit report** even without `service.manage_visit` / `service.manage_report`: the report page, attachments, calibration, PO difference, the report summary and Submit all accept either the permission or being the assigned engineer of that visit (they still need `service.view` to open the page). As the assigned engineer they can only change the visit-report details on the visit (visit type, part fitted, migration details, what the engineer did) — not its dates, status or engineer. Sending the report to Accounts / feedback email stay permission-only.
- **Service reminders for the whole module (SRS REM-01).** One job (every 30 minutes, `app/service_reminders.py`) now also sends, once per stage / day / week (remembered in the new `service_reminder_log` table): **contracts** — ending (60 / 30 / 15 / 7 days before), ended but still Active (weekly), Active with no visits planned (7 days after start), still a Draft after its start date (weekly) → the contract's creator; **visits** — overdue (daily for 2 weeks, then weekly) → the engineer and the visit's creator, done but the visit report not submitted (after 1 / 3 / 7 days, visits finished in the last 30 days) → the engineer, and a straight-away message to the engineer when the visit's date is changed or rescheduled; **work orders** — stuck waiting for approval 2+ days (daily) → that approver, parts overdue (daily) → the creator, customer checklist not confirmed 3 days before a visit → the creator; **complaints** — not assigned after 1 day, issue waiting for approval after 1 day, no movement after 3 and 7 days, resolved but not closed after 3 days; **PO difference** — customer has not answered after 3 days. A contract is never switched to Expired automatically. Earlier reminders (visit countdown 15/7/3/1, parts to send 30/15/7, work order file 30/15/7, approval turn) are unchanged. Not built yet: a "Needs attention" list on the Service screens.
- **DB (add to the pending migration):** new table `service_reminder_log`.
- **Deleting an order now takes its value off the target.** The target's "Achieved" adds up the won leads' closed value (not the orders), so a deleted order used to keep counting. Deleting an order now also reduces its lead's closed value by the order's value (never below 0) — e.g. an order of ₹10,000 removes ₹10,000 from the target — and the audit log records the change. The delete boxes on the Orders page and the order page now say how much will be taken off. The lead itself stays Won.
- **"Waiting for me" button on the Work Orders list** (with a count): shows only the work orders where it is the signed-in person's turn to approve, so approvers do not depend on the notification. An approver needs `service.view` (not `service.approve_work_order`).
- **DB (add to the pending migration):** `service_work_orders` + `approval_template_name`, `approval_chain` (JSON), `current_level`, `rejection_reason`; new table `service_work_order_approvals`. Also earlier in this Rev: new table `service_work_order_files`; `service_visits.file_reminder_stage`.
- Files: `au-marketing-api/app/models.py`, `schemas.py`, `scheduler.py`, `routers/service_work_orders.py`, `routers/service_plans.py`, `lib/marketing-api.ts`, `pages/ServiceWorkOrderPage.tsx`

### Rev 20 — 2026-09-29 (v1.4.3) — [Revision]
- **Rest of the SRS Update 1 list (WO-13, MAT-01/02, WO-14/15, TCK-10, TCK-11, RPT-04).**
- **WO-13 — customer ↔ work order both ways.** The work order page has a "Customer" card (company, contact person with phone/email, plant and address; the company links to the customer). The customer's edit page has a "Service work orders" list (number, contract, plant, status) that opens each one.
- **MAT-01/02 — sending a part several times.** The store can "Record a shipment" on a part as many times as needed: date, quantity sent, docket / consignment no., courier, note, and "this completes the part". Each shipment is its own record ("Sent so far" on the store screen; read-only on the work order). Status follows: partly sent, or fully sent when the shipment completes the part. A wrongly entered shipment can be removed. The older single status dropdown still works.
- **New permission `service.view_departments`** lets Service users load the HRMS department list for the work-order and complaint department pickers, without being given `marketing.view_domain` (which still works too). The API address `/api/employees/departments/` now accepts either. Without either permission the pickers are hidden (existing choices still show). Add the code in HRMS (listed in `au-marketing-api/REQUIRED_PERMISSIONS.md`).
- **WO-14/15 — departments on a work order (one or several).** A "Send to departments" box on the work order: pick a department and it is added as a chip; add as many as needed, remove with the ✕ (departments come from HRMS). Stored as a list `service_work_orders.departments` (JSON) — replaces the single `department_id`/`department_name` columns that were briefly in this Rev; if the migration for those was already applied, run autogenerate again and expect it to drop those two (empty) columns and add `departments`. The Department column, filter and "My department" button match if any of the departments fit; reports count the work order once for each department. The Work Orders list gets a Department column, a department filter and a "My department" button (matches the signed-in person's HRMS department).
- **TCK-11 — complaint to a department.** A complaint can be assigned to a department, a person, or both (Assign dialog has a department picker and "Assign to department only"). Shown on the complaint, the kanban card and the list; searchable.
- **TCK-10 — extendable issue types.** Issue types are now a list (Hardware, Software, PLC built in). People with `service.manage_complaint` can add a type from the complaint form ("Type not listed? Add…"); the complaints filter and labels follow the list. The API also lets a type be renamed or switched off. `service_complaints.issue_type` widened from 10 to 30 characters.
- **RPT-04 — reports.** New Service → Reports page (`/service/reports`): by company, by equipment (parts/material listed on work orders, grouped by name), by person (engineer on visits; person a complaint is assigned to, with planned vs actual hours) and by department; optional date range; totals row; CSV export. Assumption: "equipment" = the parts listed on work orders, as the app has no separate equipment list.
- **DB changes for the whole Service update (one `alembic revision --autogenerate` + `alembic upgrade head`, not yet run):** new tables `service_contract_part_aliases`, `service_work_order_dispatches`, `service_issue_types`; `service_work_order_materials` + `unit`, `unit_note`, `visit_id`; `service_work_orders` + `departments` (JSON list), and `visit_id` becomes nullable with a partial unique index `uq_service_wo_one_per_contract`; `service_visits` + `material_reminder_stage`; `service_complaints` + `assignee_department_id`, `assignee_department_name` and `issue_type` widened to 30 characters.
- Files: `au-marketing-api/app/models.py`, `schemas.py`, `routers/service_work_orders.py`, `routers/service_complaints.py`, `routers/service_reports.py`, `lib/marketing-api.ts`, `constants.tsx`, `App.tsx`, `pages/ServiceWorkOrderPage.tsx`, `pages/ServiceWorkOrdersPage.tsx`, `pages/ServiceStorePage.tsx`, `pages/ServiceComplaintDetailPage.tsx`, `pages/ServiceComplaintsPage.tsx`, `pages/CustomerFormPage.tsx`, `pages/ServiceReportsPage.tsx`, `components/service/ServiceComplaintFormFields.tsx`, `components/service/useIssueTypes.ts`

### Rev 19 — 2026-09-29 (v1.4.3) — [Revision]
- **One work order per contract, all visits inside it** (SRS WO-10 — the client's real process: one work order for the year). A contract now has a single work order, opened from the new **Work order** button on its Service Plan page (`/service/contracts/:contractId/work-order`). Every part on it says **which visit it is for** ("Whole year" is allowed); a part's default "needed at site by" date comes from its own visit's date minus the store lead time. Approval (Prepared → Checked → Approved), revisions, prerequisites and notes work as before, once for the contract.
- **Kept as they were:** work orders already created per visit still open and work; a visit raised from a complaint has its own single-visit work order (it has no plan). Creating a *new* per-visit work order for a plan visit is now refused (the API says to use the contract's work order). A contract's visit rows open the contract work order (or the older single-visit one if that visit already has it).
- **Parts reminders (30 / 15 / 7 days) now count down per visit** for the parts linked to that visit — `service_visits.material_reminder_stage` (moved from the work order). Parts marked "Whole year" have no visit, so they get no countdown. Notification links now open the right work order (they pointed at a page that did not exist).
- **Store / Dispatch** groups a contract work order's parts by visit, soonest first, each with its own "Visit in N days" tag.
- **DB changes** (need `alembic revision --autogenerate` + `alembic upgrade head`, not yet run — check the generated file): new table `service_contract_part_aliases`; `service_work_order_materials` gets `unit`, `unit_note`, `visit_id` (FK, set null on visit delete); `service_visits.material_reminder_stage`; `service_work_orders.visit_id` becomes **nullable**; new partial unique index `uq_service_wo_one_per_contract` on `service_work_orders(contract_id) WHERE visit_id IS NULL`.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/scheduler.py`, `au-marketing-api/app/routers/service_work_orders.py`, `au-marketing-api/app/routers/service_plans.py`, `lib/marketing-api.ts`, `App.tsx`, `pages/ServiceWorkOrderPage.tsx`, `pages/ServiceWorkOrdersPage.tsx`, `pages/ServiceContractPlanPage.tsx`, `pages/ServiceVisitsPage.tsx`, `pages/ServiceComplaintDetailPage.tsx`, `pages/ServiceStorePage.tsx`

### Rev 18 — 2026-12-02 (v1.5.5) — [Revision]
- Event page tabs tidied: shorter names (Travel, Machine Transport, Hotel), underline-style tabs with a hidden scrollbar (the row still scrolls sideways). No money on the tabs. Content of each tab unchanged.
- Files: `pages/EventDetailPage.tsx`

### Rev 17 — 2026-09-29 (v1.4.3) — [Revision]
- **Work order "Parts & materials needed" box redesigned.** With no parts it shows a dashed empty-state ("No parts added yet — add the parts the engineer needs…") with a clear "Add parts" button; once parts exist there is a column-label row (Part / material, Qty, Unit, Needed by) and a full-width dashed "Add another part" button at the bottom instead of the small outline button. The per-work-order "days the store needs to get parts ready" field is unchanged.
- Files: `pages/ServiceWorkOrderPage.tsx`

### Rev 16 — 2026-09-29 (v1.4.3) — [Revision]
- **Service Plan: visits are added one by one.** Removed the "Number of scheduled visits" box, the "Create service plan" button and the "Quick-add blank slots" button. The Visits card and its "Add scheduled / unscheduled visit" buttons are there straight away; the plan is created automatically behind the scenes on the first visit added (or when the customer's preferred dates note is saved). The plan's stored visit count is kept in step automatically. No backend or database change.
- **Customer's preferred date is now entered on each visit** instead of a separate free-text box. The visit form has "Customer's preferred date (optional)" and "Our visit date" (same two fields as before, relabelled; table columns "Customer's date" / "Our date"). An older plan note, if any, shows as a read-only line.
- **The customer's date takes priority when it's set.** Visit reminders (15/7/3/1 days), the all-visits list and its date filter/sort, complaint and work-order screens, and the work order's default "needed by" dates now use the customer's date first, then ours (`ServiceVisit.effective_date`). Rescheduling moves the customer's date too when one is set, so a reschedule always takes effect.
- Files: `pages/ServiceContractPlanPage.tsx`, `pages/ServiceVisitsPage.tsx`, `pages/ServiceComplaintDetailPage.tsx`, `au-marketing-api/app/models.py`, `au-marketing-api/app/scheduler.py`, `au-marketing-api/app/routers/service_plans.py`, `au-marketing-api/app/routers/service_work_orders.py`, `au-marketing-api/app/routers/service_complaints.py`

### Rev 15 — 2026-09-29 (v1.4.3) — [Issue]
- **Creating a new customer from a contract now also creates/links its Organization and Plant.** Before, the "New customer" box saved only a bare company name and a plant attached straight to the customer — no Organization, so these customers never appeared under Database → Organizations and had no proper plant. The box now follows the Lead form's order: contact person (title, first/last name, designation, phone with country code, email) → company (search and link an existing organization, or create a new one with code/website/industry/size) → plant (pick one of that company's plants, or add a new one with full address; required for a new company) → domain/region. The customer is saved linked to the organization and plant, and the contract uses that plant.
- Plant list for an existing customer (create and edit) now also includes the plants on its organization, so customers linked to an organization no longer show "No plants".
- Permissions respected like the Lead form: creating an organization needs `marketing.create_organization`, a new plant needs `marketing.create_plant`; without them the user can only link existing ones. If a later step fails after the organization was created, a retry re-uses it instead of creating a duplicate.
- **"Did you mean an existing contact?"** — typing a first/last name in the new-customer box now searches existing contacts (same dropdown as the Lead form). Picking one re-uses that contact instead of creating a duplicate, fills its details, and brings its company and plant along (fields lock, with an "unlink" link). If the contact had no company yet, the company/plant chosen here is saved onto it.
- **The form now opens directly on Primary contact → Organization → Plant** for a new contract (no more "Find customer" box you had to type in and click "Create as a new customer"). The name search also suggests existing *customers*; picking one uses that customer and shows its plant picker. Users without `marketing.create_customer` still get the plain "Find customer" search.
- **A plant is now required on every contract.** For an existing customer the plant picker is mandatory ("Plant / Site *") with a "New plant" button that adds one to the customer's organization (or to the customer directly if it has none). The API also rejects a contract create with no plant, and an update that clears it. Older contracts saved without a plant must be given one the next time they are edited.
- Customers already created from contracts without an organization are unchanged.
- Files: `pages/ServiceContractFormPage.tsx`

### Rev 14 — 2026-09-29 (v1.4.3) — [Revision]
- From the client's "Service & AMC SRS — Update 1" (MAP-01/02, MAT-03/04). Only additive changes so far; the bigger items (one work order per contract, department routing, repeat dispatches, reports) are waiting on open questions.
- **Customer part names, per contract.** A contract can now hold a list of "our name ↔ customer's name" pairs (new "Customer's part names" section on the contract form). Work order material lines whose part name matches show "Customer calls this: …", and the store queue shows the customer's name in brackets. Nothing else changes — both names are the same part, and the mapping applies only to the contract it was set on.
- **Unit dropdown on material lines** (Nos, Set, Pair, Kg, Litre, Metre, Box, Other); picking "Other" shows a note box. Quantity stays free text.
- **New DB objects** (need `alembic revision --autogenerate` + `alembic upgrade head`, not yet run): table `service_contract_part_aliases`; columns `service_work_order_materials.unit` and `.unit_note` (both nullable, so existing rows are unaffected).
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/service_contracts.py`, `au-marketing-api/app/routers/service_work_orders.py`, `lib/marketing-api.ts`, `pages/ServiceContractFormPage.tsx`, `pages/ServiceWorkOrderPage.tsx`, `pages/ServiceStorePage.tsx`

### Rev 13 — 2026-09-14 (v1.4.15) — [Revision]
- **Kanban board for Complaints**, matching how Leads/Orders work — a `Kanban | Table` toggle on `/service/complaints`, kanban as the default view. Columns: Needs approval, Open, In progress, Resolved, Closed. Cards drag between columns; a "+" on the Open column opens an inline "New Complaint" modal so a complaint can be raised without leaving the board (same fields as the full-page form — see below).
  - Dragging isn't a blind status write on every column: dropping on **Closed** opens the same Close modal the detail page uses (needs actual hours; refused server-side if a linked visit's report isn't submitted); dragging a **Closed** card anywhere opens the Reopen modal (mandatory reason); a **Needs approval** card can only move to Open, via Approve; everything else (Open/In progress/Resolved) is a plain status change, same as the detail page's buttons.
  - **Reused, not duplicated**: extracted the complaint creation form into `components/service/ServiceComplaintFormFields.tsx` (used by both the full-page form and the new modal), and pulled the Close/Reopen modals out of the detail page into `components/service/CloseComplaintModal.tsx` / `ReopenComplaintModal.tsx` so the board and the detail page share one implementation instead of risking the kind of drift the Won-flow entry points already have.
  - Fixed stale copy on the Close modal while extracting it — it still said "once service reports are added (later stage)..." even though that gate shipped in Stage 5.
- Files: `pages/ServiceComplaintsPage.tsx`, `pages/ServiceComplaintFormPage.tsx`, `pages/ServiceComplaintDetailPage.tsx`, `components/service/ServiceComplaintFormFields.tsx`, `components/service/NewComplaintModal.tsx`, `components/service/CloseComplaintModal.tsx`, `components/service/ReopenComplaintModal.tsx`

### Rev 12 — 2026-09-11 (v1.4.14) — [Revision]
- **Inline "New customer" form on the Contract page — name fields moved up.** The contact's Title/First name/Last name used to sit lower down in a separate "Contact person" block, below Company name/Domain/Region, with an unused blank space next to Company name at the top. They now sit in that top row, next to Company name; Email/Phone stay in the "Contact person" block below.
- Files: `pages/ServiceContractFormPage.tsx`

### Rev 11 — 2026-09-11 (v1.4.13) — [Revision]
- **"New Complaint" form reorganized.** It was one flat list of 8 fields in a row — Customer, Contract, Plant, Issue type, Title, Description, Planned hours, Numbering series — with the actual complaint content (issue type/title/description) sandwiched between two optional fields, and almost every field boxed into a `max-w-xl` wrapper regardless of the page's actual width, so the whole form sat bunched on the left with empty space to the right. Now: Customer first, then a numbered "1 The problem" section (issue type, title, description, planned hours), then a numbered "2 Coverage & location (optional)" section (contract, plant) using the card's full width via a 2-column grid instead of a narrow fixed cap. Also added a "No matching customers" empty state to the customer search — it previously went silent on zero results, unlike the same search on the Contract form.
- Files: `pages/ServiceComplaintFormPage.tsx`

### Rev 10 — 2026-09-11 (v1.4.12) — [Revision]
- **Visit rows on the Service Plan page decluttered.** Each visit used to show 7 equal-weight buttons at once (Work order / Report / Report issue / Edit / Reschedule / Done / Delete), with nothing indicating which one to actually use next. Now the row shows just the status-appropriate primary action — "Mark done" while the visit is upcoming, then a highlighted "Fill report" once it's done and the report hasn't been submitted — plus "Work order" and a "⋯" overflow menu (Report issue / Reschedule / Edit / Delete) for the rest. No capability removed, just reordered by what the visit's current status actually calls for.
- Files: `pages/ServiceContractPlanPage.tsx`

### Rev 9 — 2026-09-11 (v1.4.11) — [Revision]
- **A visit can now be scheduled directly against a complaint, with or without a contract.** Previously a visit could only exist under a contract's service plan — so a complaint raised on its own (no AMC/CMC contract, which is a normal, supported case) had no way to get an engineer sent out at all; even a contract-linked complaint had no "schedule a visit" action anywhere.
  - Complaint detail page gets a new **"Visits"** card: a "Schedule a visit" button (date/title/notes, `service.manage_visit`), the resulting visit(s) listed with links straight to their Work order / Report screens, and — separately — a link to the visit an issue was originally *found on*, when the complaint came from one (this reverse link existed in the data but was never shown before).
  - `ServiceVisit.plan_id` / `contract_id` are now nullable, and gained a `complaint_id` link, so a visit tied only to a complaint is a first-class case, not a workaround. `ServiceWorkOrder.contract_id` is nullable too, so opening "Work order" from one of these visits doesn't hit a database constraint.
  - The all-visits list (`/service/visits`) shows "Complaint CMP-XXX" in place of a contract for these, and its row-click / plan icon route to the complaint instead of a nonexistent contract plan. The visit-reminder push notification's deep link does the same instead of linking to `/service/contracts/None/plan`.
  - **New DB columns**: `service_visits.complaint_id` (nullable FK); `service_visits.plan_id`, `service_visits.contract_id`, `service_work_orders.contract_id` become nullable — needs `alembic revision --autogenerate` + `alembic upgrade head` (not yet run — do this before relying on the feature).
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/service_plans.py`, `au-marketing-api/app/routers/service_complaints.py`, `au-marketing-api/app/scheduler.py`, `lib/marketing-api.ts`, `pages/ServiceComplaintDetailPage.tsx`, `pages/ServiceVisitsPage.tsx`

### Rev 8 — 2026-09-09 (v1.4.7) — [Revision]
- **Renamed every Service permission from `marketing.*` to `service.*`** so the module owns its own namespace. 15 codes:
  `service.view`, `service.create_contract`, `service.edit_contract`, `service.delete_contract`, `service.manage_visit`, `service.manage_work_order`, `service.approve_work_order`, `service.manage_dispatch`, `service.create_complaint`, `service.manage_complaint`, `service.approve_complaint`, `service.reopen_complaint`, `service.close_complaint`, `service.manage_report`, `service.delete`.
  Nothing had shipped yet, so no compatibility concern — the HRMS codes just need to be created under the new names. `marketing.admin` still grants visibility (not action bypass), unchanged.
- Files: all 5 service routers, all 11 Service pages, `App.tsx`, `constants.tsx`, `components/ui/Sidebar.tsx`, `au-marketing-api/REQUIRED_PERMISSIONS.md`, `ROLE_SCOPING_RULES.md`, `SERVICE_MODULE_GUIDE.md`

### Rev 7 — 2026-09-09 (v1.4.6) — [Issue]
- **Saving a work order crashed when it had checklist items** ("Instance … has been deleted"). Both the material list and the site-checklist were rebuilt from scratch on every save — `clear()` on a `delete-orphan` collection deletes every row, then the code re-attached now-dead objects. Also silently wiped the store's dispatch status + proof attachments on parts already handled. Both now do a keyed diff — remove only what was taken out, add only what's new, leave the rest (and their dispatch state / tick state) alone. See `ISSUES.md`.
- Files: `au-marketing-api/app/routers/service_work_orders.py`

### Rev 6 — 2026-09-09 (v1.4.5) — [Revision]
- **Stage 6 — Permissions & scoping review** (Step 22). Mostly verification — per-action permissions were added stage by stage, so there was little to change:
  - **Audited every service endpoint** (5 routers, 40+ routes) — confirmed each has a `require_permission` dependency and that the frontend permission gates on all 11 Service pages match the backend. No gaps found.
  - **HRMS setup checklist** added to `REQUIRED_PERMISSIONS.md` — all 16 permission codes with a recommended role matrix (Engineer / Coordinator / Store keeper / Manager / Accounts) and the two hard splits from Step 22 (prepare/check ≠ approve; manage complaint ≠ close/reopen).
  - **Scoping decision settled** in `ROLE_SCOPING_RULES.md` — visibility stays permission-only (not row-scoped); the domain-scoping option is documented for later if ever needed.
- Files: `au-marketing-api/REQUIRED_PERMISSIONS.md`, `ROLE_SCOPING_RULES.md`

### Rev 5 — 2026-09-09 (v1.4.4) — [Revision]
- **Stage 5 — Visit reports** (Steps 8, 9, 10, 16, 17, 18, 20, 21). New **"Visit report"** page per visit (`/service/visits/:visitId/report`, opened from the "Report" button on any visit row).
  - **What was done** — visit type **Normal / Fitting-only / Migration**. Fitting-only captures which part. Migration captures the machine **MAKE**, whether required material was sent, and the departments involved (Steps 8, 21). Plus an "what the engineer did" narrative.
  - **Calibration / validation** (Step 9) — add any number of records, each **With Load (WL) / Without Load (WOL)**, hours, and compressor count.
  - **PO difference** (Step 10) — record "PO says X / actually needed Y" with an optional extra charge; mark whether the customer **accepted or rejected**; the charge only counts as applying once accepted. "Email customer" button is present but disabled ("email not set up yet").
  - **Attachments** — upload/download/remove photos & documents for the visit.
  - **Service report** (Step 17) — summary + an optional paste box for customer machine-software data. Save draft, then **Submit** (needs a summary). Once submitted: "Send to Accounts" and "Send feedback email" buttons appear but are disabled pending the email decision.
  - **Complaint close gate** (Step 18) — a complaint tied to a visit now **can't be closed** until that visit's service report is submitted; submitting the report unblocks it automatically.
  - **Email deferred** — every record and timestamp exists; the three send endpoints return a clear "email not configured" error and the buttons are disabled. Search `EMAIL_NOT_CONFIGURED` in `service_reports.py` for the wiring spots.
  - **New HRMS permission**: `service.manage_report`. Visit-type / calibration / PO-variance / attachments reuse `service.manage_visit`.
  - **New DB**: `service_visits` gains `visit_type`, `fitting_part`, `migration_machine_make`, `migration_material_sent`, `migration_departments`, `engineer_notes`; new tables `service_visit_attachments`, `service_visit_calibrations`, `service_po_variances`, `service_reports` — one `alembic revision --autogenerate` + `alembic upgrade head`.
  - **Visit report page redesigned for clarity** — a status strip at the top ("report not started / draft / submitted" + what's blocked), five numbered sections (1 The visit · 2 Calibration · 3 PO difference · 4 Photos · 5 Service report), "optional" tags on 2–4, calibration and PO difference moved into proper modals instead of cramped inline rows, the service report card visually emphasised.
  - This completes the Service module's feature stages. Stage 6 (permissions/scoping tidy-up) and the email wiring remain.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/service_reports.py`, `au-marketing-api/app/routers/service_plans.py`, `au-marketing-api/app/routers/service_complaints.py`, `au-marketing-api/app/main.py`, `au-marketing-api/REQUIRED_PERMISSIONS.md`, `lib/marketing-api.ts`, `pages/ServiceVisitReportPage.tsx`, `pages/ServiceContractPlanPage.tsx`, `pages/ServiceVisitsPage.tsx`, `App.tsx`, `ROLE_SCOPING_RULES.md`

### Rev 4 — 2026-09-08 (v1.4.3) — [Revision]
- **Stage 4 — Complaints** (Steps 11–15, 18, 19). New "Complaints" sidebar item.
  - **Raise a complaint** — customer + plant/site (required), issue type **H/W · S/W · PLC** (with the doc's guidance text on what each covers), title, description, optional planned-hours and numbering series. `/service/complaints/new`.
  - **Assign / reassign** to an employee (searchable HRMS picker); the assignee gets an in-app + push notification.
  - **Status flow** — Open → In progress → Resolved, with a "not fixed, resume" step back. `service.manage_complaint`.
  - **Approve** (Step 14) — an issue an engineer reports from a visit ("Report issue" button on the visit row) starts as **Needs approval** and can't be worked until a `service.approve_complaint` holder approves it.
  - **Reopen** (Step 15) — a resolved/closed complaint can be reopened with a mandatory reason; the display number gains an **"i" suffix** per reopen (CMP-1 → CMP-1i → CMP-1ii).
  - **Close** (Step 18) — `service.close_complaint`; captures actual hours. A code comment marks where the "can't close without a service report" gate goes once Stage 5 lands.
  - **Full history** (Step 13) — every action (created, assigned, reassigned, status change, approved, reopened, closed, comment) is logged to a per-complaint timeline shown on the detail page; the list page filters by status, type and free text. Every complaint is tied to a customer plant/site.
  - **Time** (Step 19) — planned vs actual hours shown on the complaint.
  - **Under which contract?** — a complaint can optionally be linked to one of the customer's AMC/CMC contracts ("Not under a contract (chargeable)" is the default). Picking a contract prefills the plant if the contract names one, filters the complaint into that contract's history, and shows the contract on the detail page. `service_complaints.contract_id` (nullable).
  - **Plant / site is optional** — `service_complaints.plant_id` is now nullable. The form's site dropdown just has **"None"** as the first choice (like the rest of the app); when no plant is set, the complaint's "site" shows the customer's own address.
  - **New customers created inline through Service always get a site** — the contract form's "create customer" flow now always creates at least one plant ("Main site" at the company address if you don't name one), and inline-created plants now save their domain/region (`au-marketing-api/app/routers/customers.py` — the `create_customer` inline-plant block was dropping `domain_id`/`region_id`; this also benefits the normal CRM customer form).
  - **New HRMS permissions now required**: `service.create_complaint`, `service.manage_complaint`, `service.approve_complaint`, `service.reopen_complaint`, `service.close_complaint`, `service.delete`.
  - **New DB tables**: `service_complaints`, `service_complaint_activities` — one `alembic revision --autogenerate` + `alembic upgrade head` on the server.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/service_complaints.py`, `au-marketing-api/app/routers/customers.py`, `au-marketing-api/app/main.py`, `au-marketing-api/REQUIRED_PERMISSIONS.md`, `lib/marketing-api.ts`, `pages/ServiceComplaintsPage.tsx`, `pages/ServiceComplaintFormPage.tsx`, `pages/ServiceComplaintDetailPage.tsx`, `pages/ServiceContractFormPage.tsx`, `pages/ServiceContractPlanPage.tsx`, `App.tsx`, `constants.tsx`, `ROLE_SCOPING_RULES.md`

### Rev 3 — 2026-09-08 (v1.4.2) — [Revision]
- **Stage 3 — Work Orders, Material Dispatch & Site Prerequisites** (Steps 3, 4, 5, 7).
  - Each visit can have one **work order**, opened from the visit row on the Service Plan (or the new "Work Orders" list). Route `/service/visits/:visitId/work-order`.
  - **Prepared → Checked → Approved** pipeline with who/when stamps. **Mark Checked** and **Back to Prepared** use `service.manage_work_order`; **Approve** / **Reopen** use the separate `service.approve_work_order`. Editing an already-approved work order bumps a **revision** counter (Step 3: "can still be revised" after approval).
  - **Material list** — item, quantity, description, required-by date. Required-by defaults to the visit date minus a per-work-order **store lead time** (default 3 days) but is editable per line.
  - **Store / Dispatch** screen (new sidebar item) — the store's worklist: approved work orders with pending material, earliest required-by first, overdue/urgent dates flagged red/amber. Per line the storekeeper sets **Not / Partly / Fully dispatched**, adds a "what was actually sent" note, and uploads proof files (challan/photo). Gated by `service.manage_dispatch`. Dispatch status also shows on the work order.
  - **"What the customer must have ready before the visit"** checklist (Step 7) — add items on the work order, "Send list to customer" stamps a sent date, and each row has a confirm checkbox (who/when recorded) for when the customer says the site is ready. Rendered as a compact bordered list; unsaved rows are tagged "not saved".
  - **Plain-language labels** throughout the work-order and store screens — "Days the store needs to get parts ready" instead of "lead time", "Parts & materials needed", "Not sent yet / Partly sent / Fully sent", "edited N× after approval" instead of "revision N".
  - **Save is always in reach** — a Create/Save button sits in the page header and in a **sticky bar at the bottom** of the work-order page, with a note that parts and checklist items are only stored on save (they were easy to lose to a refresh before). "Add" buttons moved out of the card header (which the shared Card component only reveals on hover) into the card body.
  - The Work Orders and Service Visits lists now have **action icons** per row (open work order / open plan / jump to Store) and the Work Orders list shows a plain **"next step" hint** under each status ("Next: coordinator marks it Checked", etc.). Parts column reads "0 of 1 parts sent" instead of "0/1 dispatched". A blank "needed by" date on a part no longer breaks the save.
  - The work-order status bar is now a **3-step progress tracker** — numbered/ticked circles for Prepared → Checked → Approved with who did each step and when, a "This work order is [status]" line, and a plain "→ Next: …" sentence next to the action button (instead of three greyed pills that were hard to read).
  - **Store nudge** — a scheduler job flags the work order creator once when an approved work order has material due within a day and not fully dispatched (`service_work_orders.material_reminder_sent`).
  - New sidebar items: **"Work Orders"** (`/service/work-orders`) and **"Store / Dispatch"** (`/service/store`).
  - Built self-contained inside the Service module — no dependency on the not-yet-built Production module (as agreed). When Production lands, this can link to or be replaced by it.
  - **New HRMS permissions now required**: `service.manage_work_order`, `service.approve_work_order`, `service.manage_dispatch`.
  - **New DB tables**: `service_work_orders`, `service_work_order_materials`, `service_work_order_material_attachments`, `service_work_order_prerequisites` — one `alembic revision --autogenerate` + `alembic upgrade head` on the server.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/service_work_orders.py`, `au-marketing-api/app/scheduler.py`, `au-marketing-api/app/main.py`, `au-marketing-api/REQUIRED_PERMISSIONS.md`, `lib/marketing-api.ts`, `pages/ServiceWorkOrderPage.tsx`, `pages/ServiceWorkOrdersPage.tsx`, `pages/ServiceStorePage.tsx`, `pages/ServiceContractPlanPage.tsx`, `App.tsx`, `constants.tsx`, `ROLE_SCOPING_RULES.md`

### Rev 2 — 2026-09-08 (v1.4.1) — [Revision]
- **Stage 2 — Service Plan & Visits.**
  - Each contract gets one **service plan**: a "number of scheduled visits" reference count + a free-text note for the customer's preferred service dates. Reached from the contracts list (calendar icon) or the "Service plan" button on the contract form. Route `/service/contracts/:id/plan`.
  - **Add scheduled visits with their dates, one at a time** — an Add-visit modal takes a title, planned date and scheduled/confirmed date (Step 2: "the customer's preferred service dates are entered"). Each visit row also has an **Edit** action to set/adjust its dates, status and notes without a reason.
  - **Quick-add blank slots** — optional shortcut that pre-creates N dateless scheduled visits up to the reference count (tops up the difference, never duplicates); dates filled in afterwards via Edit.
  - **Unscheduled visits** — add ad-hoc visits any time, no limit (Step 2).
  - **Reschedule** (Step 6) — moving a visit's date requires a typed **reason**; every move is kept as history (`service_visit_reschedules`), shown as "rescheduled ×N" with the details on hover.
  - **Mark done** (Step 16) — completed visits are highlighted green; a completed-at timestamp is recorded.
  - **Countdown reminders** — as a visit's date approaches, an in-app + web-push notification fires at **15, 7, 3 and 1 day(s) before** (uses the confirmed date, falling back to the planned date). Each bucket fires once; changing or rescheduling the date re-arms them. Goes to the visit creator and the plan creator (and the assigned engineer once engineer assignment exists). Runs off the existing APScheduler worker every 5 min; tracked by a new `service_visits.reminder_stage` column.
  - New sidebar item **"Service Plan"** → `/service/visits`, a filterable list of every visit across all contracts (status, kind, search), each row linking back to its contract's plan.
  - **New HRMS permission now required**: `service.manage_visit` (create plan, generate/add/edit/reschedule/complete/delete visits). View still uses `service.view`.
  - **New DB tables** `service_plans`, `service_visits`, `service_visit_reschedules` (plus a `service_visits.reminder_stage` column for the countdown reminders) — one `alembic revision --autogenerate` + `alembic upgrade head` on the server covers it.
  - Visibility: permission-gated only, same as contracts (`ROLE_SCOPING_RULES.md`).
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/service_plans.py`, `au-marketing-api/app/main.py`, `au-marketing-api/REQUIRED_PERMISSIONS.md`, `lib/marketing-api.ts`, `pages/ServiceContractPlanPage.tsx`, `pages/ServiceVisitsPage.tsx`, `pages/ServiceContractsPage.tsx`, `pages/ServiceContractFormPage.tsx`, `App.tsx`, `constants.tsx`, `ROLE_SCOPING_RULES.md`

### Rev 1 — 2026-09-08 (v1.4.0) — [Revision]
- **Stage 1 — Contracts.** New "Service" collapsible group in the sidebar (gated on `service.view`), with a Contracts list + create/edit form.
  - A contract records: customer + plant/site, type (**AMC / AMC-I / CMC / CMC-I**), status (draft/active/expired/cancelled), start/end dates, terms & conditions, an "everything inclusive but extra charges built in" flag + note, internal notes, and an optional numbering-series code (auto-generates a contract number the same way customers/orders do).
  - **Customer field works like the Lead form**: type a name → dropdown of matching existing customers (each row shows **company + contact person name + phone**, not just the company), or a "Create '<name>' as a new customer" row (shown only with `marketing.create_customer`). The inline creator captures company name + domain + region (prefilled from the user's scope) + a **contact person** (title/first/last name, email, phone — shown and name-required when the user has `marketing.create_contact`) + an optional plant/site. On save it creates the contact, then the customer (with that contact as primary), then the contract. Deliberately lighter than the Lead form's inline creator — no inline organization creation, no multi-plant. A shared `<CustomerQuickCreate>` component is worth extracting later (Leads/Customers forms duplicate this logic).
  - **Inclusion/exclusion lines**: each contract holds a list of items (e.g. "Spare parts — included", "Compressor — chargeable", "PLC — chargeable") that can be flipped per customer when something is covered by specific agreement. Stored in a child table, replaced wholesale on save.
  - **Visibility**: permission-gated only — contracts are **not** row-scoped by creator/domain yet (the requirement's Step 22 says "everyone can have basic viewing permissions"). Documented in `ROLE_SCOPING_RULES.md`; revisit in the permissions tidy-up stage.
  - **Work order note**: Step 3's work order belongs to a Production module that doesn't exist yet, so it will be built self-contained inside the Service module in a later stage — not part of Stage 1.
  - **New HRMS permissions required** (listed in `au-marketing-api/REQUIRED_PERMISSIONS.md`): `service.view`, `service.create_contract`, `service.edit_contract`, `service.delete_contract`. Until created + assigned in HRMS, the Service group stays hidden and the endpoints 403.
  - **New DB tables** `service_contracts`, `service_contract_items` — need a plain `alembic revision --autogenerate` + `alembic upgrade head` on the server before use.
  - The contracts list and API response now include `customer_contact_name` (primary contact person) alongside the company name so contracts for the same/similar company are distinguishable.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/service_contracts.py`, `au-marketing-api/app/main.py`, `au-marketing-api/REQUIRED_PERMISSIONS.md`, `lib/marketing-api.ts`, `pages/ServiceContractsPage.tsx`, `pages/ServiceContractFormPage.tsx`, `App.tsx`, `constants.tsx`, `components/ui/Sidebar.tsx`, `ROLE_SCOPING_RULES.md`

---

## Leads Kanban

### Rev 30 — 2026-12-31 (v1.6.9) — [Revision]
- **New kanban filter "Quote series"** (pick one or more: AP-N, AP-TT, APEQ-N, ...). It lists the series found on the loaded leads, most used first. It ignores capitals and also reads older numbers such as `AP/MACLEODS/QUOT-N/...`; anything else (`QTN-1`, no number) is "Other". Works together with search and the other filters, is remembered, and is reset by "Clear filters".
- Files: `pages/LeadsPage.tsx`, `lib/lead-search.ts`, `src/test/lead-search.test.ts`

### Rev 29 — 2026-12-31 (v1.6.8) — [Issue]
- **A super admin can change any entry in a lead's Enquiry log:** edit, delete, quote value, add or remove files. Before, only the person who added the entry could. Everyone else, including people with only `marketing.admin`, can still change only their own. The entry keeps the name of who added it.
- Files: `pages/LeadFormPage.tsx`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/tests/test_enquiry_edit_rights.py`

### Rev 28 — 2026-12-31 (v1.6.8) — [Issue]
- **A lead added on behalf of someone is now visible to that person's managers** (Region Coordinator / Supervisor, Region Head, Domain Coordinator), like any other lead of theirs. The person who added it and the Domain Head still see it. Before, only the submitter, the named person and the Domain Head did, so the Domestic Domain Coordinator saw 90 of 678 leads.
- Applies to everything that uses the lead rule: kanban, opening a lead, dashboard, reports. Orders, contacts and customers are unchanged, and so is who a coordinator may add a lead for (anyone in their domain).
- Files: `au-marketing-api/app/scope.py`, `au-marketing-api/tests/test_on_behalf_visibility.py`, `ROLE_SCOPING_RULES.md`

### Rev 27 — 2026-12-31 (v1.6.8) — [Revision]
- **A won lead shows its PO file and "Won value"** (was "Closed value") at the top of the lead page, with Preview, Download, and Reattach when the file is missing. The View lead panel has the same in a new "Won" section. Won leads without an order had the PO only inside the enquiry log.
- The PO is the file titled "PO File"; older leads without that title use the files attached when the status changed. The order page now uses the same rule (`leadPoFiles`).
- Files: `pages/LeadFormPage.tsx`, `components/leads/LeadDrawer.tsx`, `pages/OrderFormPage.tsx`, `lib/marketing-api.ts`, `src/test/lead-drawer.test.tsx`

### Rev 26 — 2026-12-30 (v1.6.7) — [Revision]
- **View lead** button next to Edit lead: a read-only side panel with everything saved on the lead (contact, organization, enquiry, quotation, domain and region, people, notes). Empty fields show a dash. It has an Edit button.
- People are shown by name. New `GET /api/leads/{id}/people`, because a lead stores employee ids in some columns and login ids in others; a reassigned lead shows the new owner, not the old username still stored on it. No migration.
- Files: `components/leads/LeadDrawer.tsx`, `pages/LeadFormPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/tests/test_lead_people.py`, `src/test/lead-drawer.test.tsx`

### Rev 25 — 2026-12-30 (v1.6.7) — [Issue] + [Revision]
- **[Issue] Mark as Won is all or nothing**: new `POST /api/leads/{id}/won` saves the log entry, the PO, the closed value and the Won date in one transaction, and removes the file it wrote if that fails. Before, these were three separate requests, so a failed upload left "Lead marked as Won" in the log of a lead that was not Won. If saving fails, the popup now stays open with everything filled in.
- Who's Online says "Won lead Acme Corp" for it.
- The Won popup is wider and simpler (no green banner, one short line of help), and is one component used by the board drag and the Won button.
- Several PO files per lead, with a quotation ticked for each, was built and **taken out again the same day** at the user's request. It is one PO file per lead, as before, and needs no migration.
- Files: `components/leads/MarkWonModal.tsx`, `pages/LeadsPage.tsx`, `pages/LeadFormPage.tsx`, `lib/marketing-api.ts`, `src/test/mark-won.test.tsx`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/tests/test_lead_won.py`, `docs/api/*`, `CLAUDE.md`

### Rev 24 — 2026-12-29 (v1.6.3) — [Revision]
- **Move to Orders** button beside Delete on won lead cards (needs the create-lead permission, like creating an order). It opens the New Order page for that lead, and is hidden once the lead has an order. Marking a lead Won still opens that page by itself.
- The lead list now returns `has_order`.
- Files: `pages/LeadsPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/schemas.py`

### Rev 23 — 2026-12-28 (v1.5.9) — [Issue]
- Changing only the first or last name left just that part as the contact's full name (seen on Leads and Orders boards). The server now keeps the unchanged part.
- Lead cards said "No plant" when the plant was saved on the contact only; they now show the contact's plant.
- Files: `au-marketing-api/app/routers/contacts.py`, `au-marketing-api/tests/test_contact_name.py`, `pages/LeadsPage.tsx`

### Rev 22 — 2026-12-28 (v1.5.9) — [Revision] + [Issue]
- New "Revoke" action on open lead cards: typed reason (10+ characters), logged on the lead and in the audit log, cannot be undone. Allowed for superuser (not staff alone), `marketing.admin`, the lead's domain head, or `marketing.revoke_lead`. Revoked leads leave the board, show in a "Revoked" column with Won/Lost on, and are not counted in dashboard, reports or follow-ups. The Quotations page still lists their quotes, tagged "Revoked".
- [Issue] The eye icon (latest attachment) opened a new tab; it now opens in a popup.
- Needs an Alembic migration (three new columns on `leads`) and the new HRMS permission.
Files: `pages/LeadsPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/revoked.py`, `models.py`, `schemas.py`, `routers/leads.py`, `routers/dashboard.py`, `routers/reports.py`, `routers/leads_by_region.py`, `routers/tasks.py`, `routers/events.py`, `routers/orders.py`, `scheduler.py`, `routers/quotations.py`, `pages/EnquiryQuotationsPage.tsx`, `tests/test_revoked_leads.py`

### Rev 21 — 2026-12-11 (v1.5.8) — [Revision]
- Reassigning a lead (Assigned To on the lead form) now also moves all orders made from that lead to the new person (`leads.py`). Nothing else about the lead form changed.
Files: `au-marketing-api/app/routers/leads.py`

### Rev 20 — 2026-12-11 (v1.5.8) — [Revision]
Edit Lead no longer has "Mark as Won" / "Mark as Lost" buttons. Won/Lost is now done from the Leads kanban only. The unused Won/Lost popups, their handlers and helper code were deleted from the form too.
Files: `pages/LeadFormPage.tsx`

### Rev 19 — 2026-12-05 (v1.5.6) — [Revision]
- New **Region filter** on the Leads page (shared `MultiCombobox` dropdown next to "Only mine" — tick one or several regions, nothing ticked = "All regions"; new optional `hideChips` prop keeps it one line tall). Options come from `/reports/scope`, so each role only sees its own regions; hidden when the person has fewer than 2 regions. It only narrows what the creator-chain scoping already allows.
- New **"Clear filters" button** on the Leads filter bar (shows only when a filter is active): resets region, assigned employees, Only mine, Won & Lost and the date range to All Time in one click. Hide Empty is left alone (display preference).
- Backend `GET /api/leads/` now accepts repeated `region_id` (previously the frontend sent it but the backend ignored it). `/reports/scope` now lists **all** of the person's active region assignments (it used to keep only the first one).
- Files: `pages/LeadsPage.tsx`, `components/ui/MultiCombobox.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/routers/reports.py`

### Rev 11 — 2026-10-23 (v1.5.0) — [Revision]
- Cards in the Won and Lost columns now show "Won on <date> · closed value" / "Lost on <date>". Won uses the lead's closed date ("no date" if never set); the backend stores no lost date, so Lost shows the last-updated date.
- Files: `pages/LeadsPage.tsx`

### Rev 18 — 2026-09-25 (v1.4.2) — [Revision]
- **Better kanban search** (`lib/lead-search.ts`): every word must match somewhere on the lead, in any order ("pune ravi" works); now also searches **phone** (however it's typed — "98765 43210", "+91 98765-43210", "9876543210"), **quotation numbers**, **assigned person**, **city** and `#id`, on top of name/company/email/lead no./notes.
- When a search finds nothing and Won/Lost leads are hidden, a hint offers **"Search them too"** (turns on Include Won/Lost).
- Typing in the search no longer refetches all leads — the API ignored `search`; filtering was always client-side.
- Backend: the lead list now returns `quotation_numbers` (base numbers) per lead, taken from the quotation rows it already loads for the quote total.
- Files: `lib/lead-search.ts` (new), `pages/LeadsPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/schemas.py`, `src/test/lead-search.test.ts` (new)

### Rev 17 — 2026-09-22 (v1.4.1) — [Issue]
- **A lead created without a quotation file, then attached later via "Attach file," never moved to the "Quotation submitted" column.** The kanban board reads a lead's column purely from `lead.status_id`. Uploading a *brand-new* quotation attachment already auto-advances `status_id` to whichever status is flagged `set_when_quotation_added` (`leads.py:1073-1088`) — but the separate reattach/`replace` endpoint used to fill in a file-less quotation placeholder (created when a lead is saved with a quote number but no file, e.g. "Inquiry 0") never had this check, so the lead's status silently never changed. Added the same status-advance logic to the reattach endpoint, guarded on `att.is_quotation` and skipped for leads already Won/Lost. Also had `LeadFormPage`'s reattach handler refresh the lead record (not just the activity list) so the status badge updates immediately without a page reload.
- **Already-affected leads**: decided against an automated backfill script (an initial version was written and tested, then scrapped — the pipeline-position comparison needed to safely exclude leads already past this stage added more risk than it was worth for a one-time fix). Instead, CHANGELOG.md tells users to move any already-affected lead to "Quotation submitted" manually on the Leads board.
- Files: `au-marketing-api/app/routers/leads.py`, `pages/LeadFormPage.tsx`

### Rev 16 — 2026-08-20 (v1.2.10) — [Revision]
- **Leads page toolbar redesigned into a single compact command bar.** The 4 separate action buttons (Manage Statuses, Manage Lead Types, Number Series, New Lead) collapsed into a "Manage" dropdown with a popover menu. Search, filter toggles, employee avatars, and date range all sit in one `h-14` row. Filter checkboxes became pill-style toggle buttons (Won & Lost, Only mine, Hide Empty). Custom date pickers moved to a separate row below the command bar so they don't compress other buttons when selected. Fixed a runtime crash from an unresolved `Tag` icon import.
- Files: `pages/LeadsPage.tsx`

### Rev 15 — 2026-08-14 (v1.2.8)
- **A bare lead (no quote number, no file) now shows a real "Inquiry #0" quotation card automatically** at the top of its Enquiry Log — no need to log a Call/Note first and stumble into the composer's "New Quotation" mode as a side effect. Generate-from-series or type manually, attach the file, add more than one in the same action ("+ Add another quotation"). Saving sets the lead's quote number (which is what makes the backend create the real Inquiry 0 entry) and attaches every quotation to it in one upload.
- **Known tradeoff**: clicking "Generate" on a row commits that number from the series immediately, not as a cancelable preview — if the form is abandoned after generating, that number is used up. The Log Activity composer's equivalent flow defers commit until save; this one doesn't, for simplicity across multiple rows. Revisit if this becomes a real problem.
- Files: `pages/LeadFormPage.tsx`

### Rev 14 — 2026-08-14 (v1.2.8)
- **"New Quotation" is now always available in the Log Activity composer, not just for a lead with zero quotations.** Previously it disappeared from the dropdown the moment a lead got its first quote number — so there was no way to add a *second, separate* quotation number at all, only "Revise" (which updates an existing one, not adds a new one). The underlying flow already fully supports this (generate-or-manual per entry, "+ Add to list" for multiple in one go) and already correctly only adopts the *first* quotation as the lead's own `quote_number` — later ones just log as additional quotation entries without disturbing it. Removing the gate was the actual fix; no other logic needed to change.
- Files: `pages/LeadFormPage.tsx`

### Rev 13 — 2026-08-14 (v1.2.8)
- **Fixed a crash on lead creation: `UnboundLocalError: cannot access local variable 'EmployeeRegionAssignment'`.** Introduced in Rev 11 (the on-behalf-of domain check): `EmployeeRegionAssignment` was added as a module-level import, but a leftover local `from app.models import EmployeeRegionAssignment` later in the same `create_lead` function made Python treat the name as local to the *entire* function — so the earlier reference in the new domain check broke, regardless of the top-level import. Removed the now-redundant local import; confirmed no other local shadowing of it remains in the file.
- Files: `au-marketing-api/app/routers/leads.py`

### Rev 12 — 2026-08-14 (v1.2.8)
- **Fixed a redundant "Inquiry 0 (SYSTEM)" placeholder appearing alongside a real quotation entry.** Using the Log Activity composer's "New Quotation" option (added in Rev 9) with a file attached would log the real activity correctly, but the follow-up step that syncs the new number onto the lead itself was blindly triggering pre-existing placeholder-creation logic (originally meant only for a bare number-only edit with no file) — resulting in a confusing duplicate "attach the quotation file here" entry even though the file was already attached. That logic now checks whether a real quotation attachment already exists on the lead first, and skips creating the placeholder if so. The original case it was built for (setting a quote number with no file yet) is unchanged. Verified both cases directly.
- Files: `au-marketing-api/app/routers/leads.py`

### Rev 11 — 2026-08-14 (v1.2.8)
- **Loosened who a Region Coordinator can name when creating a lead on behalf of someone — from "must be in my region" to "must be in my domain."** A Region Coordinator can now file a lead for any employee in their whole domain, not just their own region; a Domain Coordinator's ability to name anyone across their domain was already unrestricted and is unchanged. First pass removed the restriction entirely, then corrected to keep it domain-scoped once clarified. Verified: a region coordinator can name someone in a different region of the same domain, but still can't name someone in a different domain.
- Files: `au-marketing-api/app/routers/leads.py`, `ROLE_SCOPING_RULES.md`

### Rev 10 — 2026-08-14 (v1.2.8)
- **Fixed a real id-space mismatch that could hide subordinates' leads/orders/contacts/customers from a head/coordinator even with a correctly set up org chart.** `Domain.head_employee_id`/`Region.head_employee_id`/`EmployeeRegionAssignment.employee_id` are always the HRMS employee ID, but every create endpoint across the app has always saved `created_by_employee_id` as the Django auth `user_id` instead (pre-existing, not introduced this session — harmless under the old territory-based scoping since it never compared creator identity to org-chart data, but a real gap once creator-chain visibility started depending on it). Rather than changing what 15 create endpoints store (which wouldn't help existing records anyway), `get_chain_visible_creator_ids` now also translates each subordinate's HRMS employee_id to their Django user_id via `MarketingEmployee` (the existing local id-mapping cache) and includes both — no data changes, no creation-code changes. Verified with a mock domain head + subordinate whose employee_id and user_id differ: the subordinate's records are now correctly visible via either id.
- **Caveat**: this only works for people who actually have a `MarketingEmployee` row with `hrms_user_id` populated. If that table is sparse for some employees in production, their records will still be invisible until that row exists — this fix can't invent a mapping that was never recorded anywhere.
- Also fixed a `NameError: name 'user' is not defined` crash on create/update/delete Domain (blocked assigning a Domain Head/Coordinator entirely) and the same typo in `series.py` — see the "Regions, Domains & Employee Sync" section for the full writeup. Documented both this id-space trap and the `log_action` param-name trap in `CLAUDE.md`/`AGENTS.md` so they don't get rediscovered from scratch next time.
- Files: `au-marketing-api/app/scope.py`, `CLAUDE.md`, `AGENTS.md`

### Rev 9 — 2026-08-14 (v1.2.7)
- **"New Quotation" option added to the Inquiry Log's Log Activity composer**, for leads that were created with no quote number and no file at all (previously such a lead had no way to add its first quotation from the log — the option existed in the option list logic but wasn't in the dropdown). It only appears when the lead has no quote number yet and no quotation attached, so it doesn't clutter leads that already have one. Supports generating the number from a series or typing it manually, and — reusing the same "add another" list the composer already had — adding more than one quotation number/file in the same submission. The first number saved is automatically adopted as the lead's own quote number, and the normal Revise Quotation flow picks it up from there with no further changes needed.
- Files: `pages/LeadFormPage.tsx`

### Rev 8 — 2026-08-14 (v1.2.7)
- **On-behalf-of leads now use a narrower, separate visibility rule instead of the normal creator chain (Rev 7).** When a Domain/Region Coordinator files a lead on someone else's behalf, it's now visible only to: the coordinator who actually submitted it, the employee it was filed for, and the Head of the lead's domain — nobody else. Previously (and still, for normal leads) the full chain applied; on-behalf-of leads deliberately skip levels — e.g. a Region Coordinator filing for an Employee no longer makes it visible to the Region Head or Domain Coordinator.
- Added `Lead.on_behalf_of_by_employee_id` / `on_behalf_of_by_username` to record the actual submitter separately from `created_by_employee_id` (which stays the named "for" person) — needed because the two are no longer the same person for on-behalf-of leads. **Requires a migration** (`alembic revision --autogenerate` + `alembic upgrade head`) before this takes effect on the server.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/routers/orders.py`, `au-marketing-api/app/scope.py`, `ROLE_SCOPING_RULES.md`

### Rev 7 — 2026-08-14 (v1.2.7)
- **Lead visibility flipped from territory-shared to creator-chain-only.** Previously, any lead automatically became visible to everyone in its domain/region (so a domain head's own lead was visible to their whole domain). Now a lead is visible only to its creator and to whoever is *above* the creator in the chain (Domain Head → Domain Coordinator → Region Head → Region Coordinator/Supervisor → Employee) — never to peers, never to anyone below the creator, and no longer based on the lead's own domain/region. The assignee can still always see it, same as before. Super Admin still sees everything. Example: an employee's lead is visible to that employee plus their Region Coordinator, Region Head, Domain Coordinator, and Domain Head — but not to other employees, even on the same team. A Domain Head's own-created lead is now visible only to that Domain Head.
- This only changes **Leads** — Orders, Contacts, Customers, Organizations, Events, and Dashboard widgets keep their existing territory-based scoping unchanged.
- Files: `au-marketing-api/app/scope.py`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/routers/reports.py`, `ROLE_SCOPING_RULES.md`

### Rev 6 — 2026-08-13 (v1.2.7)
- **Assigned To properly gated & scoped**: the field is now only available to users who can actually assign (super admin / domain head / region head; hidden for region coordinators, supervisors, employees) and lists only their own team via the reports scope — not the whole company directory. The backend independently enforces the same rule on create/update.
- **Simpler lead form**: sections reordered (enquiry details → quotation), every section has a plain-language description, and "Through" / "Referred By" each show a short hint right next to their label ("Where the enquiry came from." / "Who sent this lead to you.").
- Files: `pages/LeadFormPage.tsx`, `components/ui/Select.tsx`, `ROLE_SCOPING_RULES.md`

### Rev 5 — 2026-08-10 (v1.2.5)
- Follow-up-highlighted cards now show a **steady** colored halo instead of a pulsing/blinking glow — urgency stays easy to spot without the distracting motion.
- Files: `pages/LeadsPage.tsx`

### Rev 4 — 2026-08-09 (v1.2.4)
- **Card cleanup**: removed the "Source" line and lead-type badge; merged "Next follow-up" + "Last inquiry" into a single "Next follow-up" line.
- **Automatic follow-up highlighting**: leads whose status carries a "follow up every N days" rule but no manually scheduled follow-up now get the same graded urgency highlighting as manually scheduled ones (previously only manual dates highlighted).
- Files: `pages/LeadsPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/follow_up.py`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/routers/tasks.py`, `au-marketing-api/app/scope.py`

### Rev 3 — 2026-08-06 (v1.2.3)
- **Plant field fix**: cards were showing "No plant" even when a plant was selected — the card read the wrong field name; now reads the correct one.
- Files: `pages/LeadsPage.tsx`

### Rev 2 — 2026-08-05 (v1.2.2)
- **Graded follow-up urgency highlighting**: red (overdue) / orange (today) / amber (tomorrow) / yellow (this week) / blue (later), each with a looping glow-pulse + "· Overdue"/"· Today" label — replaces the single amber "due" state.
- **Follow-up date picker timezone fix** (`LeadFormPage`): the custom follow-up picker displayed the wrong hour/minute because it built its value from a UTC ISO string instead of local time — display fixed (saved value was always correct).
- Files: `pages/LeadsPage.tsx`, `pages/LeadFormPage.tsx`, `components/ui/DatePicker.tsx` (indirect), `lib/marketing-api.ts`

### Rev 1 — 2026-08-04 (v1.2.1)
- **Card redesign**: phone, email, domain/region/lead-type badges, source, contact designation/location, plant name now shown directly on the card (previously only in a hover tooltip); every field renders with a muted placeholder when empty; quote number as a badge with a "view latest attachment" icon (fetched on click, not per card); owner shown only to `marketing.admin`.
- Removed the hover tooltip + dead `getFileTypeIcon` helper/imports; widened columns (`w-72`→`w-80`); board bleeds to page edge; smooth auto-scroll when dragging near edges.
- Files: `pages/LeadsPage.tsx`

---

## Quotations & Quote Numbers

### Rev 17 — 2026-12-30 (v1.6.7) — [Revision]
- **Create Lead, quotation box redesigned (user request):** number, file and value are in one box instead of two grey ones.
- **Generate quote number button:** solid blue, light sweeps over it on hover, the icon spins while it works, and it turns into a green "Generated" (before, it stayed clickable and gave the same number again). The number rolls like a counter and settles left to right. Also used for "Change" and the first quotation box on the lead page. No motion for people who turned animations off. Still a preview only: the real number is taken on save.
- **Choose file** is a blue box with a solid icon and turns green with the file name; also in the Won popup, which shares it. The same file can be picked again after removing it. Create Lead now also takes Excel quotations, like the lead page.
- **Edit value / Add value / Remove** on the lead's quotation and file rows have icons, like the buttons beside them.
- Files: `components/ui/GenerateNumber.tsx`, `components/ui/FilePicker.tsx`, `pages/LeadFormPage.tsx`, `src/test/one-quotation.test.tsx`

### Rev 16 — 2026-12-30 (v1.6.7) — [Revision]
- **One lead, one quotation (client request).** A lead gets one quote number; a new price is a revision of it. A second, separate quotation needs a new lead.
- **Older leads are not changed.** A lead that already had a quotation or a quote number when this went live works exactly as before, including several quotations. It is told apart by when its first quotation was saved (`ONE_QUOTATION_SINCE` in `leads.py`: set it to the go-live time when deploying). No migration.
- **Server:** every way of adding a number (create lead, upload, revise, number without a file, changing the lead's quote number) refuses a second one with a clear message, also when two people save at the same moment. Until a file is saved, the number can be replaced; the new one takes the place of the old one everywhere on the lead.
- **Lead page:** Create Lead and the first quotation box take one quotation, with no "Add to list". "Add another quotation" is now "Revise quotation", "Which quotation?" is not asked, and "Change" next to the quote number disappears once the quotation file is saved. The first quotation box now needs the value (the server refused it without one, after the number was already taken).
- Files: `pages/LeadFormPage.tsx`, `lib/marketing-api.ts`, `src/test/one-quotation.test.tsx`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/tests/test_one_quotation_per_lead.py`

### Rev 15 — 2026-12-11 (v1.5.7) — [Issue]
- **Same quote number on two leads (031 twice) — investigated; no counter bug.** The numbering counter and the Generate button work correctly (tested: two saves at the same time got different numbers). The duplicate came from a number typed in through "Use manual number instead": that saves plain text and never takes a number from the counter, so the counter later handed out the same number. Typing by hand stays allowed (the team backfills older quotes this way), so no block was added.
- **Create Lead is now all-or-nothing.** The lead, its numbers from the counter, the "quote number generated" status and the "Inquiry 0" placeholder used to be saved in 3 separate steps; they are now saved with one commit. If any step fails nothing is saved and the counter numbers are given back. Tested: a save made to fail in the placeholder step created no lead and the counter did not move.
- **Create Lead quote-number card redesigned:** a two-option switch ("New quote" | "Backdated") replaces the "Use manual number instead" link. New quote = series picker + Generate button + a highlighted "Preview" box; Backdated = one number box with a bold line ("type the number only for backdated quotes"). Switching clears the other side, so a generated and a typed number can never both be set. Create Lead form only (the edit-lead activity box is unchanged).
- **Create Lead form:** blue note under the title ("the quote number you generate is only a preview…"); bold line next to the manual number ("use the manual number only to enter backdated (older) quotes — for new quotes use Generate"); after saving you stay on the new lead's edit page (before: back to the Leads list) with a message showing the real quote number; a failed save shows "Lead not saved — nothing was changed."
- Not done (decided with the user): counter skipping numbers already in use, blocking duplicate typed numbers, auto-refreshing the preview.
- Files: `au-marketing-api/app/routers/leads.py`, `pages/LeadFormPage.tsx`

### Rev 14 — 2026-11-17 (v1.5.1) — [Issue]
- **Two "Generate" buttons could waste real numbers; now fixed.** (1) Numbering Series page: the `#` button used up a real number on every click (so testing it made quotes skip ahead). It is now preview only (tooltip "Preview next number (does not use it)", message "Next number (not used yet): …"). (2) Leads-board status-change pop-up, "Lead number not set" box: the button took a number in one request and wrote it on the lead in a second, so a failure between them lost the number, and Cancel left a number on a lead whose status never changed. The button is now **"Preview lead number"** (shows what it will be, takes nothing); the real number is taken at **Confirm**, in one request (`updateLeadSeries`), before the log/files/status steps. Confirm now needs a chosen series instead of an existing number. If a later step fails, the lead keeps the number it just got and a retry does not take another.
- Not tested: the real Confirm click (it would use a number in the local database). Preview and Cancel were checked in the app and the series counters did not move.
- Files: `pages/NumberingSeriesPage.tsx`, `pages/LeadsPage.tsx`

### Rev 13 — 2026-11-17 (v1.5.1) — [Issue]
- **Inquiry #0 "System Quote" box is now really series OR typed number.** It let you pick a series *and* type a number; on "Save quotation" the series won, your typed number was silently thrown away and a series number was used up for nothing. Now typing a number clears the chosen series (and picking a series already cleared the typed number), so only one can be active. The other three quote-number boxes on the lead page (create form, edit form, activity form) were checked: in each, typing already cancels the generated number, so the typed number wins; left unchanged.
- **Leads-board status-change pop-up: quotations removed (client request).** The file section now takes plain attachments only (Choose file, Title, + Add file). "New Quotation" / "Revise Quotation", the Quote Value box and the "Which quotation?" picker are gone; quotations are added from the lead page. Statuses that require an attachment still work. Left as is: the "Lead number not set" box and its Generate button.
- Files: `pages/LeadFormPage.tsx`, `pages/LeadsPage.tsx`

### Rev 12 — 2026-11-17 (v1.5.1) — [Issue]
- **A failed save no longer uses up a quote number, and long company names now fit.** The quote number includes the company name, and the lead's quote-number box held only 100 characters. For a long company name (114 characters) every save failed *after* the number had been taken, leaving a blank lead and a lost number each time (APEQ-N went 003 → 010 on 4 Nov: six clicks, six lost numbers, six blank leads). Fixes: (1) `leads.quote_number` and `leads.series` now hold 255 characters; (2) numbers are now saved together with the lead/quotation, so if the save fails the counter is rolled back (create lead, edit lead, lead number action, add quotation, upload quotation); (3) a database refusal now returns a plain message ("Not saved, and no number was used: a value is too long…") that the existing error toast shows, instead of a generic server error.
- Not changed: the Won-screen "Generate lead number" button (it still takes a number and saves it in a second request), and the other number columns (contact/customer/order `series`, still 100 characters).
- Database: needs the usual `alembic revision --autogenerate` + `alembic upgrade head` (two column widenings).
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/routers/series.py`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/tests/test_series_give_back.py`

### Rev 11 — 2026-10-14 (v1.4.6) — [Revision]
- **"New Quotation" removed from the Log Activity file dropdown on the lead page (client request).** The dropdown now offers only Revise Quotation and Attachment. New quotations can still be added from the Inquiry 0 entry ("Attach quotation file" / "Add another quotation") and the quote-number widget. The Leads-page status-change popup still has its own "New Quotation" option (not changed). The now-unreachable new-quotation branches in the Log Activity form were left in place.
- Files: `pages/LeadFormPage.tsx`

### Rev 10 — 2026-09-28 (v1.4.2) — [Issue]
- **Leads list failed with "1 validation error for PaginatedResponse — total … None".** Introduced by Rev 7 (latest-revision quote value): the per-lead quote total was stored in a variable named `total`, the same name the list endpoint uses for the lead count, so the count was overwritten by the last lead's quote value — `None` whenever that lead had no quotation. Renamed to `quote_total`/`quote_count` (also in single-lead and post-Won paths). See ISSUES.md.
- Files: `au-marketing-api/app/routers/leads.py`

### Rev 9 — 2026-09-28 (v1.4.2) — [Issue]
- **Revisions now go under the quote number you picked.** The Inquiry 0 "Add another quotation" box showed "Using this lead's quote number: X" but sent no number, so the server saved the file as a revision of the lead's *first* quotation; and the server's revise path ignored the "Which quotation?" pick everywhere. Server now revises the given number (fallback to first only when none sent); the Inquiry 0 box has a "This file is for:" picker + "Will be saved as: …" preview, blocks upload when the picked quote still has an empty row (use its Attach file), and requires the quote value. Reworded the stale "won't be reflected in the kanban quotation bar" note on revisions. See ISSUES.md.
- Files: `pages/LeadFormPage.tsx`, `au-marketing-api/app/routers/leads.py`

### Rev 8 — 2026-09-28 (v1.4.2) — [Revision]
- **"Remove" on a quotation or attachment row now asks first.** Clicking the red "Remove" link in a lead's Enquiry log used to delete the row (and its file) immediately, with no way back — one mis-click lost a quote number. It now opens a "Remove quotation" / "Remove attachment" warning that names the quote number (or file) and says it will be permanently deleted; nothing is removed until "Remove" is confirmed. Reuses the existing `ConfirmModal` (same as "Delete enquiry").
- Files: `pages/LeadFormPage.tsx`

### Rev 7 — 2026-09-25 (v1.4.2) — [Issue]
- **Revised quote prices now count.** The kanban card's quote total and the Domains page **Quotation target** bar ("All Domains Quotation (FY …)") summed only the *original* quotation numbers and skipped every `(revN)` revision, so after a quote was revised (up or down, any number of times) they kept showing the first price. Now each quotation (base number + all its revisions) is counted **once at its latest revision's value**; a revision saved without a price falls back to the previous priced one. On the Quotation bar a quotation still counts in the period it was **first sent** — revising it later updates the value, it doesn't move it to another quarter.
- The **Target (sales) bar is unchanged** — it counts the Won value (`Lead.closed_value`) in the month/quarter won, never quote prices.
- Computed live from the stored quotation rows, so existing leads are corrected automatically — no migration. Past quarters' Quotation-bar figures change for any lead that had revisions. Backend redeploy needed.
- Files: `au-marketing-api/app/quote_values.py` (new — shared rule), `au-marketing-api/app/routers/leads.py` (lead list, single lead, post-Won response), `au-marketing-api/app/routers/dashboard.py` (quotation_submitted_value), `au-marketing-api/tests/test_quote_values.py` (new)
- See `ISSUES.md` for the full writeup.

### Rev 6 — 2026-08-14 (v1.2.8) — [Issue]
- **Fixed the "Attach quotation file" button/label still showing after a quotation already has a file attached**, making it look like something was missing on Inquiry #0 even when it wasn't. The button is intentionally always present (it lets you add another quotation later), but its label was hard-coded to always say "Attach quotation file" for Inquiry #0 regardless of state — now it reads "Add another quotation" once a real file is already attached, matching how every other log entry's equivalent button ("Add attachments") already reads fine either way.
- See `ISSUES.md` for the full writeup.
- Files: `pages/LeadFormPage.tsx`

### Rev 5 — 2026-08-14 (v1.2.8) — [Issue] + [Revision]
- **[Issue] Fixed the Enquiry log showing stale data right after saving a quotation from the "Inquiry #0 / System Quote" box** — e.g. a file the user had just attached could still show a "+ Attach quotation file" prompt immediately after save, even though it was correctly saved server-side (confirmed via direct DB check). Root cause: `loadActivities` didn't `return` its fetch promise, so `await loadActivities()` resolved immediately without actually waiting for the refreshed activity/attachment data — the "Saving…" state cleared and the UI re-rendered using data from before the save. Fixed by returning the promise chain.
- **[Revision] Reworked the "Inquiry #0 / System Quote" box to a review-list pattern**, matching the create-lead form's quotation UX: fill in a series/generated-or-manual number, value, and file, click **"+ Add to list"** to stage it (reviewable, removable), repeat for more, then a single **"Save quotation"** commits everything in the list together. Previously "Save quotation" acted on the currently-filled row(s) directly with no staging/review step, and multi-row support meant separate always-editable rows rather than a confirmed list. Requested by the client to be able to review/build a batch before it actually saves.
- **[Revision] "Generate" is now a true preview, same as the create-lead form (Rev 15's tradeoff, now closed here too).** Clicking it no longer reserves a real number immediately — it only shows what the next number would look like. Real numbers are only reserved, for every entry in the list together, atomically, at the moment "Save quotation" is clicked — the primary's real number comes back from the same `updateLead` call that sets it on the lead (sending its series code, not a stale literal), and every other generated entry in the list is grouped by series and generated fresh in the same upload call, mirroring the create-lead form's `generatedBySeries` batching exactly. Removing an entry from the list before saving now costs nothing, even if "Generate" was clicked for it — nothing was ever reserved.
- Files: `pages/LeadFormPage.tsx`

### Rev 4 — 2026-08-14 (v1.2.8) — [Issue]
- **Fixed the "Inquiry #0" banner reappearing on a lead that already has a quotation.** The banner's visibility check only looked at `lead.quote_number` and a literal `inquiry_number = 0` activity, never at whether a quotation existed anywhere else in the log — now also checks the existing `hasExistingQuotation` helper.
- **Fixed the lead record silently failing to record that a quotation exists**, which was the underlying cause of the above: adding a quotation via the Log Activity composer only synced a *typed* number back onto `lead.quote_number`, never a *system-generated* one, and the sync call swallowed failures silently. Now reads the number back from the upload response (covers generated numbers) and surfaces a toast if the sync itself fails.
- **Fixed an extra quote number silently vanishing when creating a lead with more than one generated number.** Extra quote numbers were resolved to a preview value client-side when added to the list, but only the *primary* number was regenerated for real at Save — if the series advanced in between (a second employee, or another tab, generating from the same series), the freshly-committed primary could coincidentally match a stale "extra" preview, and a backend rule silently deleted the extra as a "duplicate." Fix: extras generated from a series are no longer resolved client-side at all — the frontend now sends the series code, and the backend generates every extra number for real, atomically, in the same request as the primary, only at the moment of Save. Nothing is reserved before Save (so cancelling costs nothing), and concurrent saves were already safe (series generation row-locks). The silent-drop rule was removed. New `extra_quote_series_codes` field on `LeadCreate`; caught and fixed before it shipped that it was initially missing from `create_lead`'s `model_dump(exclude=...)` set, which would have crashed the `Lead(...)` constructor (no such column) the first time a request used it.
- See `ISSUES.md` for the full writeup of all three issues, including one known remaining edge case (partial number waste on a mid-loop generation failure) flagged there as not yet fixed.
- Files: `pages/LeadFormPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/schemas.py`, `ISSUES.md`

### Rev 3 — 2026-08-11 (v1.2.6)
- **Quote number stays visible** when uploading a quotation file — picking a file no longer wipes the generated/typed number.
- **No duplicate quote numbers**: generated numbers (numbering series) and manually typed numbers are now committed separately at save — the series counter advances exactly once; manual numbers stored as typed.
- **File-less quotation values count toward targets**: quotation rows without a file carry a value counted the same as file-based ones; value can be added/edited directly from the enquiry log after the lead is created.
- **Backend**: `ActivityAttachment` gains `quote_value`; new endpoint to update a quotation's value without touching its file; create payload handles file-less values + `extra_quote_values`.
- Files: `pages/LeadFormPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/schemas.py`

### Rev 2 — 2026-08-10 (v1.2.5)
- **Multiple quote numbers without files**: a lead can register more than one quotation number before any file is uploaded — file-less quotation rows can have a file attached later without retyping the number.
- Quotations without a file now show "No file yet" instead of "Media Missing"; attachment file fields made optional.
- Files: `pages/LeadFormPage.tsx`, `pages/LeadsPage.tsx`, `pages/EnquiryQuotationsPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/storage.py`

### Rev 1 — 2026-08-06 (v1.2.3)
- **Auto quote-number placeholder ("Inquiry 0")**: creating/editing a lead with a quote number but no quotation file auto-creates a system entry in the enquiry log holding that number; attaching a file to it reuses the lead's existing quote number (no series/number selection needed).
- Files: `pages/LeadFormPage.tsx`, `au-marketing-api/app/routers/leads.py`

---

## Orders (Inquiry Log)

### Rev 40 — 2026-12-29 (v1.6.4) — [Issue]
- **Work order people can open orders without lead access.** Someone with `marketing.view_work_order` but not `marketing.view_lead` now gets the Orders menu and sees every order that has a work order (with `marketing.create_work_order`, also the orders ready for one: terms approved, drawing and advance answered). They never get the lead, order value, terms, log, PO or drawing / advance files; the server leaves them out (`limited: true`). People with `view_lead` keep the usual rules, even if they also hold the work order permission.
- **The approver whose turn it is can open that one order** (terms or work order) even when it is outside their chain, and only while it waits for them. They can decide, not edit. They still need `view_lead` or `view_work_order`.
- **HRMS "staff" no longer counts as super admin** for approving order terms or work orders, or for opening Order setup before the terms are approved. Only `is_superuser` does. The Service module's own approval check still accepts staff.
- **Orders only from Won leads, one per lead.** The server refuses anything else; the lead is locked while the order is made, so a double click cannot make two. The single check in `create_order` is all that limits it (no database rule), so more than one order per lead can be allowed later by removing it. Leads that have an order are left out of the New Order list and lose the "Create Order from this lead" button.
- **New Order** on the empty Orders page is hidden without `marketing.create_lead`.
- **Deleting an order** that has a work order, or setup files, now says what to remove first. An order with history still cannot be deleted; the message now says so instead of asking to remove the entries.
- Files: `au-marketing-api/app/order_access.py` (new), `au-marketing-api/app/routers/orders.py`, `order_setup.py`, `leads.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/tests/test_order_access.py` (new), `test_skip_approval.py`, `pages/OrdersPage.tsx`, `pages/OrderFormPage.tsx`, `pages/LeadFormPage.tsx`, `components/orders/OrderSetupCard.tsx`, `components/ui/Sidebar.tsx`, `components/ui/Navbar.tsx`, `constants.tsx`, `lib/marketing-api.ts`, `ROLE_SCOPING_RULES.md`

### Rev 39 — 2026-12-29 (v1.6.3) — [Revision]
- **Created by and Approved by on the work order print:** in two large boxes on the first page and on every job. Approved by shows the approver's name once the work order is fully approved, "Not yet approved" before that, and "Approved automatically" when Settings skips the approval. An older job revision printed from the history always says "Not yet approved", because the approval covers only the latest one.
- Files: `lib/job-spec-print.ts`, `components/orders/OrderSetupCard.tsx`, `pages/OrderJobPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/order_setup.py`

### Rev 38 — 2026-12-29 (v1.6.3) — [Issue]
- **Order setup stuck on "Loading…":** when the server returned an error, the card kept saying "Loading…". It now says it could not load and offers **Try again**.
- **Skeleton loaders** replace the "Loading…" text on the order page, the Order setup card, the job page and its history.
- Files: `components/orders/OrderSetupCard.tsx`, `pages/OrderFormPage.tsx`, `pages/OrderJobPage.tsx`

### Rev 37 — 2026-12-29 (v1.6.3) — [Revision]
- **Print work order (AP):** one button on an AP work order prints a first page (logo, work order number, dates, jobs, then options and packaging) followed by every job. It works once all jobs and the options and packaging are saved. APEQ has no button yet: it has no job formats and the print carries AP's name and logo.
- **Job print follows the form:** sections print in the same order as the job page, instead of the page layout stored with the format. This also applies to printing one job and to "Print a blank copy" in Settings. The revision is no longer printed, and options and packaging print only on the first page.
- Files: `lib/job-spec-print.ts`, `lib/job-spec.ts`, `components/orders/OrderSetupCard.tsx`, `pages/OrderJobPage.tsx`, `components/settings/WorkOrderFormatsSettings.tsx`

### Rev 36 — 2026-12-29 (v1.6.3) — [Revision]
- **Simpler New Order page:** one card with the won lead, the order value, Cancel and Create Order. The three numbered steps, the side summary and the order number step are removed. An order still gets a number by itself if a default order series is set (`ORDER_SERIES_CODE`); otherwise it shows as `#id`. The page shows that next number beside the buttons (a preview: if someone else creates an order first, the real one is the next after it). A series can no longer be picked by hand here.
- The warnings stay when the value differs from the lead's won value, or the lead has no value.
- Files: `pages/OrderFormPage.tsx`, `au-marketing-api/app/routers/orders.py`

### Rev 35 — 2026-12-29 (v1.6.3) — [Revision] [Issue]
Client changes to the starting work order formats:
- **[Issue] RHS system was asked twice** on the Walk In Humidity Chamber: the separate "RHS system" Yes / No is removed from the form and the print. Technology integration (Conventional / RHS) stays.
- **Rack quantity fills from the standard size** (locked, like trays) on Walk In Humidity, Cold and BOD: 2, 2, 4, 4, 6, 8, 10 for 2,000 to 14,000 Ltr. Odd size and the Walk In Deep Freezer are typed.
- **Standard sizes stop at 14,000 Ltr** on those three walk-ins (16,000 / 18,000 / 20,000 removed; use Odd size).
- **PQ set points** (Aurole scope, every machine): "Validation at how many set points" (starts at 1) and "PQ validation set point(s)", as given by the customer; both required and printed.
- **Validation with compressor** (Single / Both) on every machine except Hot Air Oven, Vacuum Oven, Muffle Furnace and Bacteriological Incubator. Starts as Both on Walk In BOD and Walk In Deep Freezer (as in the Word files; they printed "one compressor" before), Single on the rest. The printed validation sentence follows these answers.
- To apply: restart the backend, then Settings -> Work Order Formats -> **Update starting formats**. Saved jobs keep their version; admin-edited formats are skipped and need the change by hand. No migration.
- Files: `au-marketing-api/app/work_order_format_seed.py`, `au-marketing-api/app/work_order_sizes.json`, `au-marketing-api/tests/test_work_order_format_seed.py`

### Rev 34 — 2026-12-27 (v1.6.1) — [Revision]
Client changes to work order formats:
- **S.G. system removed** from Cold Chamber, Dual Zone Chamber, Walk In Cold Chamber, Walk In Deep Freezer and Deep Freezer (-80) (other equipment keeps it).
- **Hot Air Oven:** tray type can be "Perforated" or "Mesh".
- **"Other" MOC** on every equipment: inner body, outer body and model name are then typed by hand.
- Only the *starting* formats change in code. Formats already loaded in the database must be edited in Settings → Work Order Formats.
- Files: `au-marketing-api/app/work_order_format_seed.py`, `lib/job-spec.ts`, `src/test/jobSpecOtherMoc.test.ts`

### Rev 33 — 2026-12-23 (v1.6.0) — [Revision]
Changes to the lines of the starting work order formats (form and print):
- **Humidity sensor make:** "Rotronic" and "Hygroflex" are one choice, "Rotronic Hygroflex". Enviro stays.
- **S.G. system** is removed from the humidity machines (Humidity Chamber, Walk In Humidity Chamber, Photostability cum Humidity Chamber). Other machines keep it; the walk-in RHS line stays.
- **Compressor make** starts as "Emerson" (can be changed) and shows only when the standby refrigeration system is Yes.
- **Wooden box package:** the four quantity lines are now one "Wooden box type" dropdown (rubber / pine wood, crate / full box) and one "Wooden box quantity (Nos)". Both must be filled when the package is Yes.
- **Standby sensor make** is removed from every machine; the Standby sensor Yes / No stays.
- To apply: restart the backend, then Settings -> Work Order Formats -> **Update starting formats**. Saved jobs keep the version they were filled with. Admin-edited formats are skipped, so Walk In Deep Freezer and Walk In Humidity Chamber (RHS System) need these changes by hand.
- Files: `au-marketing-api/app/work_order_format_seed.py`

### Rev 32 — 2026-12-17 (v1.6.0) — [Revision]
Send a work order to approval, through an HRMS approval template (same flow as the order terms). In the work order box on the order page there is an **Approval** row with a **Send to approval** button (always shown; greyed with the reason until every job and the Options and packaging are saved). It asks HRMS for the chain of the template `production_work_order` (an admin must create it in HRMS), notifies the first approver, and shows "Level n of N: name". The current approver (or a super admin) sees **Approve** and **Send back** (a reason is needed to send back). Approved at the last level = Approved. Sent back = the creator sees the reason, edits the jobs (new revision) and sends it again. While waiting or approved the work order is locked (no new jobs, no saving or revising jobs; the job page hides Edit). Printing is allowed any time; once approved the printed page also shows "Approved by: names". The order status is not changed by the approval. A history list shows who did what and when.
- The Approval row is the footer of the work order box (below Add equipment, on a light background). Once sent (or approved) the Add equipment row is replaced by a note that no more jobs can be added; the backend refuses it too. After a send back, jobs can be added again.
- Needs a migration (new approval columns on `order_work_orders`): `docker exec marketing_api alembic revision --autogenerate -m "work order approval"`, `alembic upgrade head`, restart.
- Files: `au-marketing-api/app/models.py`, `routers/order_setup.py`, `lib/marketing-api.ts`, `lib/job-spec-print.ts`, `components/orders/OrderSetupCard.tsx`, `pages/OrderJobPage.tsx`
- **Own work order permissions** (created in HRMS; the old lead permissions still work, so nobody loses access): `marketing.view_work_order` (see, print, approve / send back as an approver), `marketing.create_work_order` (create a work order, add jobs, delivery date), `marketing.fill_work_order` (fill and save jobs, options and packaging, send to approval), `marketing.edit_work_order` (change a saved job = new revision), `marketing.delete_work_order` (created, no delete action yet), `marketing.manage_work_order_format` (Settings -> Work Order Formats; `marketing.admin` still works). A person with only these cannot edit leads. Drawing approved, advance received and the files keep the lead permissions. Files: `routers/order_setup.py`, `routers/work_order_formats.py`, `pages/OrderJobPage.tsx`, `pages/OrderWorkOrderOptionsPage.tsx`, `components/orders/OrderSetupCard.tsx`, `pages/SettingsPage.tsx`
- **Delete job / delete work order** (permission `marketing.delete_work_order`, no old fallback): trash icon on each job row and in the work order header, each with a confirmation popup. Saved jobs can be deleted too (their revisions go with them). Blocked while the work order is waiting for approval or approved (works again after a send back). Numbers are never reused, so the series skips them. Order status is recalculated. Each delete is written to the audit log with the job / work order numbers. Files: `routers/order_setup.py`, `lib/marketing-api.ts`, `components/orders/OrderSetupCard.tsx`
- Removed the unused kanban/table switch from `pages/OrdersPage.tsx` (Orders has been a table only) and renamed this file's section to "Orders (Inquiry Log)".

### Rev 31 — 2026-12-16 (v1.5.9) — [Revision]
Options and packaging is now asked once for the whole work order, not on each job. The job page has sections 1 to 5 only. After the last job of a work order is saved, the "Options and packaging" page opens (hooter, RASS, GSM, URS, export packaging; LUX / UV meter only if there is a Photostability Chamber). It shows only the lines the machines in that work order need. Once saved it is locked (no Edit). A job cannot be printed until it is saved; the answers then print on every job of the work order. The order page shows an "Options and packaging" row on each work order.
- Formats: the last section of each format is marked `scope: work_order` (Update starting formats; older formats without the mark keep it on the job).
- Needs a migration (new `options` column on the work order): `alembic revision --autogenerate`, `alembic upgrade head`.
- **New N type product: Photostability cum Humidity Chamber** (own format, in the equipment list): sizes of the Photostability Chamber, lines of the stand-alone Humidity Chamber (humidity values, sensor make, Technology integration, water level, "Standby refrigeration and humidity system"), control system PLC (AB) only with the HMI dropdown, LUX / UV meter as the last optional lines of Options and packaging. Prints like the Humidity Chamber plus a LUX / UV row. RASS, GSM and hooter are asked like the Humidity Chamber. Model code `AP_SA_PHC-...` is a placeholder; temp values are the Photostability ones.
- **Muffle Furnace and Vacuum Oven moved to the numbered flow** (Production, QC, Third party sensor calibration certificates, PQ protocol, then the work order's Packaging page with URS and export packaging only; no hooter / RASS / GSM). Muffle QC: temp range 300°C to 1150°C, accuracy ± 5°C (no trays). Vacuum Oven QC: temp range, accuracy, uniformity (keeps its trays). PQ validation hours (with / without load) are typed, starting at 6, for both; calibration starts at 1 hour. Old short-form lines (packaging NA, FAT, technology banner) are gone.
- The "Make a copy" icon on each row of Settings -> Work Order Formats is removed (the "+ New format" dialog can still start from a copy of a similar format). Files: `components/settings/WorkOrderFormatsSettings.tsx`.
- Fix: a job on an older copy of a format (no `scope` mark) still showed "6. Options and packaging" inside the job form. A section named "Options and packaging" or "Packaging" now counts as the work order page even without the mark (backend `_options_needed` and `isWoSection` in `lib/job-spec.ts`), so no format refresh or re-pick is needed.
- The job page shows a yellow notice at the top when the work order's options and packaging are not filled (with a "Fill options and packaging" button once every job is saved), so the step is not missed at the bottom.
- A job added after the options are saved just uses the format's usual values for those lines.
Files: `au-marketing-api/app/models.py`, `routers/order_setup.py`, `routers/work_order_formats.py`, `work_order_format_seed.py`, `lib/job-spec.ts`, `lib/marketing-api.ts`, `pages/OrderJobPage.tsx`, `pages/OrderWorkOrderOptionsPage.tsx`, `App.tsx`, `components/orders/OrderSetupCard.tsx`, `src/test/job-spec.test.ts`

### Rev 30 — 2026-12-16 (v1.5.9) — [Revision]
- **Delivery date and FAT are set once, on the work order.** The Create work order form asks for a required **Delivery date** and a **FAT** text (starts "Depends on client confirmation") per company. Every job in that work order shows them read-only and they print (FAT sits under the delivery date in the print header). They are locked after creation; work orders made before this show "Not set" and can be set **once**. New columns `order_work_orders.delivery_date` and `fat` (run alembic autogenerate + upgrade), `PUT /api/orders/{id}/work-orders/{woId}/delivery` (only while the date is empty).
- **New job page flow, numbered:** 1 Job (job number, delivery date, FAT, all read-only) → 2 Production (size, model, caster wheels, trays, control system, door access, water level (humidity chambers only), standby refrigeration, scanner sensors) → 3 QC (temp / humidity values, data backup) → 4 Third party sensor calibration certificates → 5 PQ protocol (Aurole scope by default; calibration and validation only in Aurole scope; with load and without load hours picked separately; one sensor number) → 6 Options and packaging (hooter with 4 or 8 chamber connectivity, RASS, GSM, URS, export packaging with wooden box and four typed quantities). The Equipment box is hidden (it prints from the format). Lines show in the order they are asked; the old "asked first / standard values after" split is gone.
- **Model dropdown fills the bodies.** "Model (MOC)" starts empty and is required; picking it fills Inner and Outer body, which cannot be typed. A standard size fills capacity, sizes, trays and the model name (read-only); Odd size opens the size lines and the model name. HMI is one dropdown (AB / Delta 4.3, 7, Delta 10 inch, shown for PLC (AB)); Software is "SIS APP 2.0" or "No"; humidity chambers get a Humidity sensor make (Rotronic, Hygroflex, Enviro); standby refrigeration is Yes by default on walk-in chambers (named "Standby refrigeration and humidity system" on the humidity chambers); tray type (Perforated) and rack quantity only on walk-in.
- **Technology integration (Conventional system / RHS system) is a dropdown on the humidity / stability chambers only** (stand-alone and walk-in); no other machine has the line. The walk-in humidity chamber is one format; its RHS-only line and documentation lines show only for RHS. The separate "Walk In Humidity Chamber (RHS System)" format is no longer seeded: remove its old row in Settings.
- **Tray MOC is removed; Extra trays takes its place** (form and print cell), on every format including Dual zone.
- **Equipment list on the order page now only has products that have a standard format:** the 6 TT products without a format (baths, air sampler), the 4 CL cabinets and LF are removed (APEQ untouched; its formats come from another team). Jobs already made keep working. The removed names are noted in `order_setup.py` to add back when their formats exist.
- **Water level sensor is asked on the humidity / stability chambers only** (stand-alone and walk-in). Section 4 is named "Third party sensor calibration certificates".
- **Tray type shows on every machine with trays** (a dropdown with the one choice, Perforated) except the Muffle Furnace. Rack quantity stays walk-in only.
- **Both humidity / stability chambers (stand-alone and walk-in) call the standby line "Standby refrigeration and humidity system"**; no walk-in chamber has caster wheels (Walk-in BOD included).
- **Set point (Deep Freezer -20, Walk-in BOD) and the emergency stop button (Deep Freezer -20) are removed** from the form and the print.
- **Deep Freezer -80 now starts with temp range -40°C to -80°C, accuracy ± 5°C, uniformity ± 10°C** (editable per job). Tray quantity is still not required (the sheet has no tray count).
- **Photostability Chamber** now has password / biometric door, standby refrigeration and scanner sensors like the other chambers (RASS stays off; water level sensor is humidity-only). LUX meter and UV meter are optional accessories, the very last questions of section 6; Real time reading and PT 100 are removed. Print cells for the lines its Word file never had are added when the formats are built.
- **Fix: "Update starting formats" gave every refreshed format the version number 2** each time; it now adds one to the current version (so a job's "version N" label tells versions apart). Files: `routers/work_order_formats.py`.
- **Removed:** Pipe length, FAT on the job, the duplicate SIS-APP / Stand by system / Extra scanner accessories, and the DQ / IQ / OQ yes-no lines (the documentation line still says protocols are provided). PQ, hooter, RASS and GSM are for N type jobs only. The Bacteriological Incubator is an N type product (moved from TT in the equipment list) and has the full flow, the same as the BOD Incubator but without the standby refrigeration lines. The TT type is gone (it only had the baths and this incubator).
- **Fill the jobs one after another:** each job shows "n% filled" (required lines done / required lines that apply); the first Save (Rev 00) opens the next unsaved job of the same work order with a message, and the order page shows "2 of 5 jobs saved (40%)" per work order and Saved Rev NN / Draft badges per job.
- Documentation lines can start with `[line=value]` to show only for that choice, and a line that mentions a hidden line (e.g. calibration hours under the client's PQ scope) is left out of the print. A line whose parent line is hidden stays hidden (export packaging → wooden box → crates).
- Printed grid: the Word grid is adapted when the starting formats are built (cells of removed lines go, new lines get cells; the -80 freezer prints like the -20). Run **Update starting formats** in Settings → Work Order Formats to refresh the formats; formats an admin edited more than once are not touched.
- Files: `au-marketing-api/app/models.py`, `routers/order_setup.py`, `work_order_format_seed.py`, `lib/job-spec.ts`, `lib/job-spec-print.ts`, `lib/marketing-api.ts`, `components/orders/OrderSetupCard.tsx`, `pages/OrderJobPage.tsx`, `src/test/job-spec.test.ts`

### Rev 29 — 2026-12-16 (v1.5.9) — [Revision]
- **Equipment no. starts as the job number** (from the numbering series) and is read-only (taken from the numbering series, not typed).
- Files: `pages/OrderJobPage.tsx`

### Rev 28 — 2026-12-16 (v1.5.9) — [Revision]
- **Work order revisions.** A job's details still autosave as a draft. The first **Save work order** (needs every required line filled) stores them as **Rev 00** and locks the page (read-only). **Edit** unlocks it (autosave off); **Save as Rev 01** (then 02, ...) stores the next revision, **Cancel** puts the saved details back. Every revision is kept: **History** lists each with date, who saved it and which lines changed, and any revision can be printed. The printout header shows the current revision ("Rev.: 01"). Backend: `order_work_jobs.revision` (null = draft) and new table `order_work_job_revisions`; endpoints `POST .../jobs/{id}/issue`, `POST .../revise`, `GET .../revisions`; the old autosave `PUT` is refused once saved (409). **Needs a migration** (`alembic revision --autogenerate`, `alembic upgrade head`).
- Rule added to `CLAUDE.md` and `AGENTS.md`: saved records are read-only until Edit is clicked.
Files: `pages/OrderJobPage.tsx`, `lib/marketing-api.ts`, `lib/job-spec-print.ts`, `au-marketing-api/app/models.py`, `au-marketing-api/app/routers/order_setup.py`, `CLAUDE.md`, `AGENTS.md`

### Rev 27 — 2026-12-16 (v1.5.9) — [Revision]
- Standard sizes updated from the new "Final Standard Sizes 16-12 (1).xlsx": only the Hot Air Oven changed. Now 90 (2 trays), 150, 200, 250 and 300 Ltr; 120 Ltr removed; 250 and 300 Ltr added with outer sizes. Every other sheet is identical to the previous file.
Files: `au-marketing-api/app/work_order_sizes.json`

### Rev 26 — 2026-12-16 (v1.5.9) — [Revision]
- Standard sizes now come from "Final Standard Sizes 16-12.xlsx" (`work_order_sizes.json`, loaded by the seed): capacity, inside, outside, tray count, **tray dimension** and **power supply** fill (and lock) when a standard size is picked. Covers humidity, cold, BOD / bacteriological, deep freezer (-20/-40), photostability, dual zone (3 combinations), hot air oven and the walk-in humidity, cold and BOD chambers (2000 to 20000 Ltr). New format: Deep Freezer (-80) (Ultra Low Deep Freezer (-80°C)), sizes only, temperature values filled per job. Walk-in deep freezer stays odd-size only. Muffle furnace and vacuum oven keep the brochure sizes (not in the file). Power supply is a new line.
- "Update starting formats" now also refreshes version-2 starting formats whose sizes differ from the file; formats edited more than once are never touched.
Files: `au-marketing-api/app/work_order_sizes.json` (new), `au-marketing-api/app/work_order_format_seed.py`, `au-marketing-api/app/routers/work_order_formats.py`

### Rev 25 — 2026-12-16 (v1.5.9) — [Revision]
- Job page: "Step 1: Standard size or odd size" now comes first (a standard size fills and locks capacity, dimensions, trays; Odd size unlocks them). The "Standard values" fold is gone: accuracy, uniformity and the other standard lines are shown on screen.
- Formats (seed): added Stand by system, Extra scanner sensors, SIS-APP (Yes/No), Extra trays, and a QA block (DQ / IQ / OQ, PQ protocol, probes 8/12/14/16, calibration hours, validation 24/48/72, third-party sensor certificates). Calibration documentation line now follows the chosen hours. Lines not in the Word grid print under "Other details", so nothing is left off the printout. Not built: Service section from the PQ protocol; tray dimensions per size (not in the brochure).
Files: `pages/OrderJobPage.tsx`, `au-marketing-api/app/work_order_format_seed.py`

### Rev 24 — 2026-12-16 (v1.5.9) — [Revision]
- Work Order Formats editor is one page, no tabs: the work order page (edit values in place), then "Add or remove lines" (short rows with an Edit button, Add line / Add section), then Standard sizes. Starting values are only edited on the work order page.
Files: `components/settings/WorkOrderFormatsSettings.tsx`

### Rev 23 — 2026-12-16 (v1.5.9) — [Revision]
- **Work order print and the format page now match the Word work orders cell for cell.** Each format stores a page grid (`definition.layout`: column widths, banner / heading / cell rows, cell spans, text with `{line}` slots) copied from its own Word file (all 15 AP formats), so every equipment prints with its own grid (3, 4 or 5 columns), the "Label: **value**" cells, the big "Controlling System" / "Technology Integration" banners, and the Documentation / Special Instruction bullet boxes. The print has the boxed company header (logo, "Aureole Pharma Pvt. Ltd.", Malegaon address, "Page n of N", "Title: - Machine Work Order (Domestic) -", "Rev.: 00") repeated on every page, then Date / Work Order No / Job No / Equipment No / Delivery Date, on A4. Pages are split by the print window itself (not CSS page counters) so "Page n of N" works in every browser. AP only for now (APEQ formats are being made); "Rev.: 00" is fixed text.
- A cell whose line is hidden by "show only when" (e.g. HMI when the controller is Eva) drops out and the last cell widens. Lines an admin adds later (not in the grid) print under "Other details". Formats without a grid (custom ones) get one built from their sections.
- The format page in Settings draws the same grid and edits in place (click a yellow value to change it, red * = required, edit the bullets). Removed from the seed to match the Word files: pipe length on walk-ins, packaging on photostability, S.G. system on the RHS chamber; added: emergency stop on the deep freezer.
- After deploying: Settings -> Work Order Formats -> **Update starting formats** (adds the grid to formats you have not edited; edited ones keep their old look until re-saved from a refreshed copy).
Files: `lib/job-spec.ts`, `lib/job-spec-print.ts`, `lib/marketing-api.ts`, `components/settings/WorkOrderDocument.tsx`, `components/settings/WorkOrderFormatsSettings.tsx`, `au-marketing-api/app/work_order_layouts.json` (new), `au-marketing-api/app/work_order_format_seed.py`, `au-marketing-api/app/routers/work_order_formats.py`, `src/test/job-spec.test.ts`

### Rev 22 — 2026-12-16 (v1.5.9) — [Revision]
- **Controlling system now matches the shop's machines.** Chambers pick **PLC (AB) / Eva-t Pro / Eva-t** (humidity chambers: **PLC (AB) / Eva-ht Pro / Eva-ht**), default PLC (AB). "HMI make" (Delta or AB (Allen Bradley)) and "HMI size" show only for PLC (AB), since Eva has its own screen. The old "PLC Based / NPLC Based" choice and the separate "Controller (PLC make)" line are gone. The documentation line now reads "{control} System validation will be carried out." One **Hot Air Oven** format replaces "Hot Air Oven (PLC)" and "(NPLC)". Muffle Furnace and Vacuum Oven keep their plain digital controller.
- After deploying, in Settings -> Work Order Formats click **Update starting formats**, then **Remove** the two old oven formats ("Hot Air Oven (PLC)", "Hot Air Oven (NPLC)") and any format you have already edited keeps its old controls until you change it by hand. Jobs already filled keep their saved values.
Files: `au-marketing-api/app/work_order_format_seed.py`

### Rev 21 — 2026-12-16 (v1.5.9) — [Revision]
- **Work order format form easier to read.** Each line is now one compact row (name, type, pre-filled value, Required switch) instead of a big boxed card; choices, "also fill", unit and "only show when" open under the row from its arrow. Sections are headed bands with a line count and the first one is open when you edit a format. A short explanation of "Pre-filled with" and "Required" sits above the lines. Tighter spacing. List page, Preview, sizes table and documentation lines are unchanged.
- **Sign-off removed from formats.** Names will come from approvals (HRMS approval template, to be built). The editor no longer has the section, the starting formats carry none, saving a format drops any old sign-off, and the printed work order ignores it. Run "Update starting formats" to refresh unedited starting formats.
Files: `components/settings/WorkOrderFormatsSettings.tsx`, `lib/job-spec.ts`, `au-marketing-api/app/work_order_format_seed.py`

### Rev 20 — 2026-12-16 (v1.5.9) — [Revision]
- **Standard sizes and MOC from the Aureole Pharma brochure.** Formats can now hold a standard sizes table (capacity, inside size, outside size, trays; walk-in tables go from 2,000 L to 50,000 L). On a job, **Standard size** fills those lines and locks them; **Odd size** unlocks them and keeps what was typed. The **MOC** dropdown now has all seven codes (AP_00 to AP_06) and picking one fills the inner and outer body from the brochure's table (G.I. is pre-painted on walk-ins, powder coated on stand-alone). The **model name** (e.g. AP_SA_HC-6.0_V03) is built from the size and the MOC. The Muffle Furnace keeps its ceramic inside: its MOC only sets the outer finish (AP_00, AP_01 and AP_02 are the same). PLC make is now Allen Bradley or Delta.
- **Simpler job page:** lines a person must decide (required, dropdowns, Yes/No) stay open; text and number lines that already have a usual value fold into "Standard values (N), already filled, change only if different" in each section.
- **Simpler format editor:** sections fold to one line (Open all / Fold all), plainer words ("Pre-filled with", "Required", "Only show when"), dropdown choices as tags, a table to edit standard sizes and the model pattern, "When a choice is picked, also fill" for MOC-style dropdowns, a **Preview**, and "New format" asks "Start from a copy of...".
- **Load / Update starting formats is safe to repeat:** it adds missing starting formats and refreshes ones nobody has edited (still version 1) as a new version; edited or admin-made formats are never touched.
- Where the brochure and the Word formats differ, the Word formats are used: body wording (SS304, GI Powder Coated / Powder Painted, M. S. Powder Coated on the Muffle Furnace), Muffle Furnace sizes in cm, Vacuum Oven size with no unit, and the dual zone as two BOD zones. Dual zone format has capacity and inside size for each zone (four standard combinations from the brochure).
Files: `au-marketing-api/app/work_order_format_seed.py`, `au-marketing-api/app/routers/work_order_formats.py`, `components/settings/WorkOrderFormatsSettings.tsx`, `pages/OrderJobPage.tsx`, `lib/job-spec.ts`, `lib/marketing-api.ts`, `src/test/job-spec.test.ts`

### Rev 19 — 2026-12-15 (v1.5.9) — [Revision]
- **Work order formats (Settings -> Work Order Formats, admin only).** Each equipment has its own standard work order format, kept in the database, not in code. A format holds the lines to show (text, number, dropdown, Yes/No, with "show only if", e.g. HMI only for PLC based), the usual values, which lines must be filled, the documentation lines (with {codes} such as {validation_hours} and {probes} filled from the job), the special instruction lines and the sign-off names. Admins can add, edit, copy and remove formats. **Load starting formats** fills the list once, from the 16 AP Word formats (only works while no format exists, so it can never overwrite edits). Customer-specific values (capacity, sizes, tray quantity and size) are left empty and required; the usual ones (temperature range, accuracy, MOC, body, controller, tray type, documentation text) come pre-filled.
- **Saving a change adds a new version.** A job keeps the exact version it was filled with, so old work orders print as they did.
- **Job details page now builds itself from the job's format** (the one named like the equipment; if several fit, e.g. Hot Air Oven PLC / NPLC, the user picks, and it can be switched). It replaces the earlier fixed form (size, trays, MOC, accessories, QA). Autosave, copy-from-another-job and the missing-fields bar stay. Whether a job is "filled" is stored with its details, so the order page shows the status without loading formats.
- **Print follows the standard Word layout:** date, work order no, job no, equipment no, delivery date, the sections as tables, documentation, special instruction and the sign-off block.
- New table `work_order_formats` (run `alembic revision --autogenerate` + `upgrade head`); new routes under `/api/work-order-formats` (restart `marketing_api`). Reading needs `marketing.view_lead`; changing needs `marketing.admin`. No change to the job table (the format id is saved inside the job's details).
Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/routers/work_order_formats.py`, `au-marketing-api/app/work_order_format_seed.py`, `au-marketing-api/app/main.py`, `components/settings/WorkOrderFormatsSettings.tsx`, `pages/SettingsPage.tsx`, `pages/OrderJobPage.tsx`, `lib/job-spec.ts`, `lib/job-spec-print.ts`, `lib/marketing-api.ts`, `components/orders/OrderSetupCard.tsx`, `src/test/job-spec.test.ts`

### Rev 18 — 2026-12-15 (v1.5.9) — [Revision]
- **Work order box calmer:** each job is now one clickable row (job number, equipment, a small coloured status "Fill details / Details incomplete / Details filled", an arrow) instead of a chip, a status pill and a button. The add-equipment row has no label and the Add job button only appears after you pick equipment, together with the next job number. The top "Create work order" button is now an outline button.
- **Unfilled jobs stand out:** a job with no details shows an amber "Details not filled" badge, a tinted row and a solid blue **Fill details** button; a started one shows "Details incomplete" with a **Continue** button; a finished one shows a green "Details filled" badge and a quiet **Open**.
Files: `components/orders/OrderSetupCard.tsx`

### Rev 17 — 2026-12-15 (v1.5.9) — [Revision]
- **Order page, one step at a time:** a new "Order progress" bar (the same Terms, Drawing, Advance, Work order, Jobs pipes as the Orders list) sits under the order summary, with "Next: <step>". It updates live as work orders and jobs are created.
- **Finished steps fold away:** approved Order terms collapse to one line ("Approved, 5% discount, 8 weeks, Aureole scope") with Show / Hide details; once a work order exists, the drawing and advance answers fold to one line with "Show files and details". The step you are on stays open.
- No backend change, no migration.
Files: `pages/OrderFormPage.tsx`, `components/orders/OrderTermsCard.tsx`, `components/orders/OrderSetupCard.tsx`

### Rev 16 — 2026-12-15 (v1.5.9) — [Revision]
- **Order terms: Save, then view, then Edit.** The form had no Save, so it stayed open for editing until sent. Now: fill the terms and click **Save** (a draft, nothing is sent), the card turns into a read-only summary, **Edit** (pencil, top right) reopens the form, and **Send for approval** is a separate step from the summary. Cancel while editing drops unsaved changes. Pending/approved terms stay locked as before.
- New `PUT /api/orders/{id}/terms` (saves the terms without changing the approval status, audit-logged). No migration.
Files: `components/orders/OrderTermsCard.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/orders.py`

### Rev 15 — 2026-12-15 (v1.5.9) — [Revision]
- **Order setup, work order section simplified:** "Create work order" now lets you tick AP, APEQ or both (each gets its own work order number). The series is picked automatically (AP gets the AP series, APEQ the APEQ one) and the next number is shown straight away, with a "Change series" link; the Generate button is gone. The series box no longer runs under other buttons.
- **Adding a job:** pick the equipment, the matching job series is chosen automatically from its type and the next job number is shown; one Add job click. "Change series" only if needed.
- **All-or-nothing save:** creating one or both work orders is one database transaction (numbers and rows together), so a failure uses up no number and leaves nothing half-made. Adding a job was already one transaction.
- **Job details autosave:** details now save by themselves 1.5 s after the last change (status shows Saving / Saved at hh:mm / Unsaved), so refreshing no longer loses what was typed. "Save now" is still there.
- API change: `POST /api/orders/{id}/work-orders` now takes `items: [{company, series_code}]`. No migration.
Files: `components/orders/OrderSetupCard.tsx`, `pages/OrderJobPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/order_setup.py`

### Rev 14 — 2026-12-15 (v1.5.9) — [Revision]
- **New Order page made clearer (befui):** arriving from a won lead now shows that lead as a summary card (number, customer, company, won date, closed value) with a "Change lead" link instead of an open dropdown; with no lead it shows a searchable "Won lead" picker with a note that only Won leads are listed. Three numbered steps: lead, order value, order number.
- **Order value:** pre-filled from the lead's won value (it was staying blank when arriving from a lead). Leave it as is, or change it only if the order value differs; if the box is cleared the lead's value is used. Only when the lead has no value (e.g. reset after an order was deleted) must a value be typed, and Create Order stays disabled until then. A changed value is also saved back on the lead for the target. Form now uses the full page width.
- **Number series:** befui dropdown with plain names; first option reads "Default series: <name>"; shows "Next order number: ..." (a preview that uses nothing up) and a note that the number is fixed on Create.
- **Back to Orders** is now a clear outline button at the top left.
- New read-only endpoint `GET /api/orders/new-order/series-preview` (no migration).
Files: `pages/OrderFormPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/orders.py`

### Rev 13 — 2026-12-15 (v1.5.9) — [Revision]
- **Job details form for each work order job:** every job (equipment) under a work order now has a "Fill details" page. Size (standard or odd, with dimensions), trays (standard + extra), MOC, control system (PLC AB with HMI make/size, or Eva-t / Eva-t Pro, which hide the HMI), the five optional accessories, and the QA block (DQ / IQ / OQ, PQ protocol, probes 8/12/14/16, 1 hr calibration, 24/48/72 hr validation, third-party certificates). Toggles instead of dropdowns for short choices, a "copy from another job" picker, and a bar showing what is still to fill. The job number is already locked and never changes here.
- **Print work order:** the filled details go into a printable work order (Save as PDF) with the company, customer, WO number, job number and a Service block repeating the PQ details. Standard lines (accuracy, uniformity) and the standard-size table are empty placeholders in `lib/job-spec.ts` until the final values are supplied.
- The order's Work orders list shows "Not filled yet / Details incomplete / Details filled" and a Fill details button per job. No migration (the `spec` column already existed).
Files: `pages/OrderJobPage.tsx`, `lib/job-spec.ts`, `lib/job-spec-print.ts`, `components/orders/OrderSetupCard.tsx`, `lib/marketing-api.ts`, `App.tsx`, `public/work-order-logo.png`, `src/test/job-spec.test.ts`, `au-marketing-api/app/routers/order_setup.py`

### Rev 12 — 2026-12-11 (v1.5.8) — [Revision]
- **Screen-size scaling (all pages):** the whole UI now scales with the screen — about 12% smaller at 1280px and below, 6% smaller up to 1500px, 6% larger from 1920px, 15% larger from 2400px (`index.html`, via `--ui-scale`; all rem-based sizes follow). Helps old/low-resolution laptops and 125–150% Windows zoom.
- **Toolbars no longer squeeze the search box:** the search/filter bar on Leads, Orders, Contacts, Customers, Organizations, Visiting Cards and Service Contracts now wraps to a second line on narrow screens and the search box keeps a minimum width (`min-h` instead of fixed `h-14`).
Files: `index.html`, `pages/LeadsPage.tsx`, `OrdersPage.tsx`, `ContactsPage.tsx`, `CustomersPage.tsx`, `OrganizationsPage.tsx`, `VisitingCardContactsPage.tsx`, `ServiceContractsPage.tsx`

### Rev 11 — 2026-12-11 (v1.5.8) — [Revision]
- **An order always follows its lead's assignee:** reassigning a lead moves its orders in the same save; orders can no longer be given a different assignee on create/edit; no assignee picker on the order page. (Local data: 0 of 30 orders differed.)
- **"New Order (from lead)" button removed** from the Orders page (orders only come from Won leads); the order page's own "Edit order" button removed (the page is the edit page).
- **Rules documented:** `ROLE_SCOPING_RULES.md` §2b now covers terms/setup/work orders/jobs access and permissions; `KEEP_IN_MIND.md` (new, repo root) lists the working rules and decisions.
Files: `au-marketing-api/app/routers/leads.py`, `orders.py`, `schemas.py`, `pages/OrdersPage.tsx`, `pages/OrderFormPage.tsx`, `ROLE_SCOPING_RULES.md`, `KEEP_IN_MIND.md`

### Rev 10 — 2026-12-11 (v1.5.8) — [Revision]
- **Order status now follows the pipeline automatically** (new `app/order_pipeline.py`): Pending → Terms in approval → Terms approved → Drawing answered → Advance answered → Work order created → Jobs added = the last step done. It updates by itself when terms are sent / approved / sent back, when the drawing or advance question is answered, and when a work order or job is created; each change is written to the order's History. Nobody sets it by hand any more.
- **Yes and No both count as an answer** for the Drawing and Advance steps (pipeline bars, "next step" and Stage filter now use "answered", not "Yes").
- The pipeline statuses are created in the status list the first time they are needed; the old ones (Drawing Approved, Advance, DQ Approval, Kick off meeting, Work order initiate) are switched off (not deleted). Existing orders were recalculated from their real data.
- **Orders table improved:** Order (ref + date), From lead (name + company/lead no.), Value, Assigned to (avatar), a coloured **Status** badge, **Pipeline** bars with "Next: …", Updated date, quick view / edit / delete icons. The drawer shows the status too.
Files: `au-marketing-api/app/order_pipeline.py` (new), `app/routers/orders.py`, `app/routers/order_setup.py`, `pages/OrdersPage.tsx`, `components/orders/OrderPipeline.tsx`, `components/orders/OrderDrawer.tsx`

### Rev 9 — 2026-12-11 (v1.5.8) — [Revision]
- **Orders are now a table with a quick-view drawer — no Kanban.** Click a row (or the eye) to open the drawer: overview, order terms summary and the pipeline; "Open full page" goes to the order.
- **Pipeline column**: five "pipes" — Terms approved → Drawing → Advance → Work order → Jobs — that fill in only when that information is really filled in on the order (green = done, amber = terms waiting for approval). Nothing is moved by hand any more; the label next to the bars says what the order is waiting for. New **Stage filter** ("Waiting for: …" / Complete) replaces the status filter (backend `stage` query, plus `stage`, `work_order_count`, `job_count` on each order in the list).
- Removed: the Kanban board and its status-change popup, the Manage statuses popups and the Kanban/Table toggle on Orders. Won/Lost tabs, search, assigned-to, date, "created by me" filters and New Order stay.
Files: `pages/OrdersPage.tsx`, `components/orders/OrderPipeline.tsx` (new), `components/orders/OrderDrawer.tsx` (new), `lib/marketing-api.ts`, backend `app/routers/orders.py`, `app/schemas.py`

### Rev 8 — 2026-12-11 (v1.5.8) — [Revision]
- **Order terms:** Payment terms now also need a **Payment amount** (mandatory). When the last approver approves, the order creator, the person who sent the terms and the assignee get a notification.
- **New "Order setup" box** on the order (befui), locked until the terms are approved:
  1. *Has the client approved the machine drawing?* Yes/No — Yes needs a PDF (the approved drawing or the client's confirmation).
  2. *Has the advance been received?* Yes/No — Yes needs the advance invoice PDF.
  3. *Work order* — create an **AP** and/or **APEQ** work order (one each per order). Under it, **Add job**: pick a type, then the equipment. AP: N (stand-alone + walk-in chambers), TT (baths, air sampler, bacteriological incubator), LF (no equipment list), CL (cabinets, pass box). APEQ: N (Wingnut autoclaves, VASL, VSDD, HSDD, super heated sterilizer, MCDP, PSG), V and F (no equipment yet).
- Numbers are server-generated from numbering series (create them in Series settings): work order `wo_ap`, `wo_apeq`; job `job_ap_n`, `job_ap_tt`, `job_ap_lf`, `job_ap_cl`, `job_apeq_n`, `job_apeq_v`, `job_apeq_f`. A missing series gives a clear error.
- **Payment terms are four separate lines** — Advance, Before dispatch, After dispatch, After installation — each with its own **percentage**, and they must total **100%** (the box shows the running total and what is left/over, plus the ₹ value of each line from the order value). "Send for approval" stays off until the total is 100%. This replaces the single payment-terms dropdown and amount from earlier in this revision (migration adds `orders.terms_payment_split`).
- Order terms layout now uses the full width in two columns (discount, delivery, transport, note on the left; the four payment lines on the right).
- Order card slimmed down to **From lead, Value and the PO file** (+ Edit/Delete). Order terms form re-laid out: discount, delivery and transportation in one row; the four payment lines in one row (each with its ₹ share) under a running total; note below, split by thin dividers. Number spinners hidden.
- **Order setup simplified:** Yes/No on the drawing and the advance are just answers — Yes shows a file area (several files of any type, nothing marked required/optional), No needs nothing. Missing files never block anything; only the two answers are needed before a work order can be created. If the order terms contain an Advance %, question 2 shows that % and ₹ and offers the file area straight away.
- **Work order step:** one **Create work order** button → a small panel to pick AP / APEQ → Create. Adding a job is now one searchable equipment list per company (the type N / TT / LF / CL … is picked with the equipment).
- **History** restyled with befui as a timeline (status-change entries show From → To badges instead of repeating the text; who / when with an avatar; files as buttons).
- **Work order / job numbers are now chosen, not automatic:** Create work order → pick AP/APEQ → pick the **numbering series** (work-order series) → optional **Generate** shows the next number (preview only, nothing is used) → Create takes the real number. Each job does the same with a job-number series (the matching one is pre-selected, but you choose). Backend `series_code` is required; preview endpoint `GET /orders/{id}/series-preview`.
- **Orders table:** the eye icon now opens the quick-view drawer; a separate pencil icon opens the order page to edit. The order page's top card is now one compact row (From lead · Value · PO file · Delete). The "Edit order" button was removed — the page itself is the edit page.
- **Permissions (same lead permissions as before, no new ones):** see = `marketing.view_lead`; fill the terms, answer the drawing/advance questions and attach files = `marketing.edit_lead`; **create** a work order and add jobs = `marketing.create_lead`; delete order = `marketing.delete_lead`; approving terms follows the HRMS `order_terms` template.
- **Who sees an order follows the Leads rules** (`ROLE_SCOPING_RULES.md` §2b, creator-chain): every new route (terms, setup, files, work orders, jobs) already goes through the same `_check_order_access` / `apply_scope_to_order_query` as the order itself, so nobody sees terms/setup of an order they can't open. Super admin and `marketing.admin` see everything. No extra visibility was added for approvers.
- **An order always follows its lead's assignee:** reassigning a lead now moves all its orders to the new person in the same save (`leads.py`); orders can no longer be given a different assignee on create or edit. This also covers people who resign — reassign their leads and the orders follow. (Local data: 0 of 30 orders differed from their lead, so no one-time fix was needed.)
- A **super admin** is not held back: Order setup is open for them even before the terms are approved.
- Drawing/advance answers and files are locked once a work order exists. Job details form (per equipment) comes later; jobs show "not filled yet". All steps are in the Audit Log.
- Needs a migration (`orders.terms_*` / `setup_*` columns, new tables `order_setup_files`, `order_work_orders`, `order_work_jobs` — named so they do not clash with the older `production_work_orders` table, which is left untouched): `alembic revision --autogenerate`, `alembic upgrade head`, then restart the API.
Files: `components/orders/OrderSetupCard.tsx` (new), `components/orders/OrderTermsCard.tsx`, `pages/OrderFormPage.tsx`, `lib/marketing-api.ts`, backend `app/routers/order_setup.py` (new), `app/routers/orders.py`, `app/models.py`, `app/schemas.py`, `app/main.py`

### Rev 7 — 2026-12-11 (v1.5.8) — [Revision]
- Order page: the "Add log" form is gone. In its place is an **Order terms** box (befui) with Discount given (%), Delivery timeline (in weeks only), Transportation (Aureole scope / Client scope), Payment terms (Advance / Before dispatch / After dispatch / After installation) and an optional Special note. "Send for approval" stays disabled until the four required fields are filled and says what is missing.
- Approval uses the HRMS approval template **`order_terms`** (same way Service work orders do): level 1 is notified, each approver can Approve or Send back (a comment is required to send back), the creator is notified when it is approved or sent back and can edit and resend. Terms are locked while waiting or approved. If HRMS has no `order_terms` template the send is refused with a clear message. Sent / approved / sent-back steps go to the Audit Log and to a small history list inside the box.
- The old enquiry log list stays as a read-only **History** list (no add, edit or delete); old entries are not deleted.
- Needs a database migration (new `terms_*` columns on `orders`): run `alembic revision --autogenerate` then `alembic upgrade head`, then restart the API. Until then the order pages will fail to load once the API restarts.
Files: `components/orders/OrderTermsCard.tsx` (new), `pages/OrderFormPage.tsx`, `lib/marketing-api.ts`, backend `app/models.py`, `app/schemas.py`, `app/routers/orders.py`, `app/routers/service_work_orders.py` (resolver now takes the template name)

### Rev 6 — 2026-10-16 (v1.4.7) — [Revision]
- **Quotation number on the order card** (latest, plus "+N more"; hover for all). The orders list now attaches each lead's quotation numbers to its order.
- **Title and description are optional when moving an order on the board.** If left blank the log says e.g. "This order was moved from "Drawing Approved" to "Advance"." Moving to Lost still needs a 100+ character description (checked in the dialog before anything is saved).
- **Every status change is logged** with from/to status, who and when, including changes made from the Edit order screen with no reason. The board dialog sets `skip_status_log` so it doesn't also get the backend's automatic entry (previously a board move could log twice).
- Status dialog shows an arrow between "From status" and "To status".
- Files: `pages/OrdersPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/orders.py`, `au-marketing-api/app/schemas.py`

### Rev 5 — 2026-10-14 (v1.4.6) — [Revision]
- **Orders board now has the Leads filters.** Only mine, Hide Empty (kanban), an employee filter and a date range (This Month / This Quarter / Custom, heads and admins only) — same look and rules as the Leads board. `GET /api/orders/` now accepts `date_from`, `date_to`, `created_by_me`, several `assigned_to` ids and `no_limit` (the date filter was already sent by the page but ignored by the server).
- **Newest first.** Orders come back newest-updated first, and each kanban column is sorted latest at the top, oldest at the bottom. The kanban now loads every order (it used to load an arbitrary first 100).
- **Changing an order's value needs a reason.** In the Edit order popup a "Reason for changing the value" box appears as soon as the value is edited; Save stays disabled until it has 100+ characters, then everything saves at once. The server enforces the same 100-character rule (`value_change_reason`). The reason is written to the audit log and as an "Order value changed" entry in the order's inquiry log.
- **The lead's closed value follows the order's value, up or down** (by the same amount, never below ₹0, then never below the total of the lead's orders), so the target follows. The audit log records the lead's old and new value.
- Files: `au-marketing-api/app/routers/orders.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/tests/test_order_value_sync.py`, `lib/marketing-api.ts`, `pages/OrdersPage.tsx`, `pages/OrderFormPage.tsx`

### Rev 4 — 2026-10-14 (v1.4.6) — [Issue]
- **Re-adding a deleted order showed value 0.** Deleting an order lowers its lead's closed value (so the target drops), which left a Won lead at ₹0, and "New Order (from lead)" copied that 0. Now the New Order form has an **Order value** box (pre-filled from the lead), and creating or editing an order raises the lead's closed value to at least the total of its orders' values (never lowers it), so the target counts it again. Re-saving an already-affected order repairs its lead. The change is noted in the audit log.
- Files: `au-marketing-api/app/routers/orders.py`, `pages/OrderFormPage.tsx`

### Rev 3 — 2026-08-14 (v1.2.7)
- **Order visibility flipped from territory-shared to creator-chain-only**, matching the Leads change in the same revision (see Leads Kanban Rev 7). An order is now visible only to whoever created it (i.e. whoever converted the lead into an order) plus everyone above that creator in the chain (Domain Head → Domain Coordinator → Region Head → Region Coordinator/Supervisor → Employee) — no longer to everyone sharing its domain/region. The assignee can still always see it.
- **Note**: the order's "creator" is whoever clicked "convert to order," not necessarily the original lead's creator — if a manager converts an employee's won lead on their behalf, the employee only keeps visibility into the resulting order if they're also its assignee.
- The lead-access check on order creation (`create_order`) was also fixed to check access to the **lead** via `can_access_lead`, instead of incorrectly reusing the order-shaped `can_access_order` check against lead fields.
- Files: `au-marketing-api/app/scope.py`, `au-marketing-api/app/routers/orders.py`, `ROLE_SCOPING_RULES.md`

### Rev 2 — 2026-08-06 (v1.2.3)
- **Inquiry log redesign**: orders' inquiry log now matches the Leads enquiry log — numbered entries, edit/delete your own entries, attach files after the fact (previously attachments only at creation).
- Files: `pages/OrderFormPage.tsx`, `pages/LeadsPage.tsx` (shared patterns), `lib/marketing-api.ts`

### Rev 1 — 2026-08-05 (v1.2.2)
- **Card redesign**: removed hover tooltip — phone, email, Won date now on the card face; extracted shared `OrderKanbanCard` used by both "no status" and grouped columns (removed a ~65-line duplicate); columns widened (`w-72`→`w-80`), larger padding/text.
- **Smooth scroll & scrollbar fix**: board now bleeds to full container width (removes gray padding "pillar"); auto-scroll when dragging near edges.
- Files: `pages/OrdersPage.tsx`

---

## Database — Contacts & Customers Scoping

### Rev 9 — 2026-12-31 (v1.6.9) — [Revision]
- **Contact work history.** Changing a contact's company now means they moved: the old company (plant, job title, phone, email, dates) goes into the contact's work history, the leads so far stay with it, and new leads show the new company. The contact form says so and asks for the "Moved on" date.
- The contact drawer has a "Work history" section: current company first, then the old ones with dates and number of leads. One added by mistake can be removed while no lead uses it. A company in someone's work history cannot be deleted.
- How it works: `leads.work_history_id` is empty while the contact is still at that company. On a move the leads so far are tied to the old company's row, so older data needs no script. Read a lead's company through `Lead.contact_organization` (SQL: `LEAD_ORG_ID`), never `lead.contact.organization`; `LeadResponse` already swaps it for the frontend.
- **Needs a migration** (new table `contact_work_history`, new column `leads.work_history_id`): plain autogenerate picks up both.
- Contacts table columns are now Contact Person, Company, Email, Plant / Location.
- [Issue] Lead form: a new company entered for a saved contact without one was not saved; see ISSUES.md.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/lead_display.py`, `au-marketing-api/app/routers/contacts.py` (and the lead company lookups in leads, leads_by_region, search, quotations, audit_logs, dashboard, series, organizations), `components/database/WorkHistory.tsx` (new), `components/ui/DetailDrawer.tsx`, `pages/ContactsPage.tsx`, `pages/ContactFormPage.tsx`, `pages/LeadFormPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/tests/test_contact_work_history.py` (new), `src/test/work-history.test.tsx` (new)

### Rev 8 — 2026-12-31 (v1.6.9) — [Revision]
- **Lead form: search the organization first, create only when it is not there.** Typing in the organization box lists the saved ones in the page, right under the box (not floating), with their plants and the "already saved" warning from Rev 7. The "Create new organization on save" part only opens after clicking "Create new", which appears once the search has answered (a solid blue button; plain when the same organization is already saved). Before, it opened at the first typed letter.
- A new lead cannot be saved while a typed name is neither picked nor marked as new (only for people who may create organizations). Changing the name brings the list back; details already filled in are kept.
- Clearing the organization now also clears its name; before, the old name stayed behind and Save asked for a plant name.
- Files: `components/leads/OrganizationMatches.tsx` (new), `components/ui/SearchSuggestion.tsx` (`SuggestionRow` split out), `pages/LeadFormPage.tsx`, `src/test/organization-matches.test.tsx` (new)

### Rev 7 — 2026-12-31 (v1.6.9) — [Issue]
- **The lead form says when a contact or organization is already saved.** Matching records are listed in the page, full width, under the row being typed: blue for similar ones, yellow with a warning when the same one is saved.
- Contacts: typing a **phone or email** now checks too (before, only the name did). "Create new contact" hides the similar names; the same phone or email still warns until "Add as a new contact anyway". Organizations: "Ajanta Pharma Ltd" now finds "Ajanta Pharma Limited" (Pvt, Ltd, Limited, LLP, (P), "&"/"and", dots and capitals are ignored), and each one lists its plants.
- Both lists show "Searching…" while looking and say so when nothing matches. Two soft lights keep travelling along the border at a steady speed, blue or yellow (plain border when the computer is set to reduce motion).
- Each row has befui's coloured initials (square for companies) and the typed letters marked in yellow. Contact names are shown tidy ("aditya badgujar" as "Aditya Badgujar"); the saved name is not changed.
- Contacts the person is not allowed to see are still not shown.
- Organization search (also on the Organizations page) now matches word by word, in any order, like contacts. The floating suggestion box, still used by the service contract form and the lead form's referrer search, is bigger and clearer.
- Files: `components/ui/MatchPanel.tsx` (new), `components/ui/Marked.tsx` (new, moved out of `components/audit/AuditLogsPanel.tsx`), `components/befui/avatar.tsx` (new), `index.css`, `components/leads/ContactMatches.tsx` (new), `components/ui/SearchSuggestion.tsx`, `lib/duplicate-check.ts` (new), `pages/LeadFormPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/organizations.py`, `au-marketing-api/app/schemas.py`, `src/test/duplicate-check.test.tsx` (new), `au-marketing-api/tests/test_list_sort.py`

### Rev 6 — 2026-12-31 (v1.6.9) — [Revision]
- **Sort box on Organizations, Contacts and Customers:** A–Z (default), Z–A, Latest first, Oldest first (by date added). Sorting is done on the server, so it covers the whole list and not only the open page. Organizations and Contacts had no fixed order before.
- Files: `components/ui/ListFilters.tsx` (`SortSelect`), `pages/OrganizationsPage.tsx`, `pages/ContactsPage.tsx`, `pages/CustomersPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/search_utils.py` (`sort_list`), `au-marketing-api/app/routers/organizations.py`, `au-marketing-api/app/routers/contacts.py`, `au-marketing-api/app/routers/customers.py`, `au-marketing-api/tests/test_list_sort.py`

### Rev 5 — 2026-12-06 (v1.5.6) — [Issue]
- Search fixes across the contact/customer pickers: (1) the Contacts page search box now uses the same word-by-word match as the lead form, so "JP Singh" works; (2) customer search is word-by-word too (any order, and company + person like "Alexa Ravikant"); (3) phones match with or without spaces/dashes; (4) `%` and `_` typed in a search are literal.
- Lead form contact suggestions: best matches first (exact name, then names starting with the text, then the rest, alphabetical, stable order) and the list loads 10 more when scrolled to the end (`GET /contacts/search` got `offset`; `SearchSuggestion` got optional `onLoadMore`/`loadingMore`, other forms unchanged). A slow answer to an older search no longer overwrites a newer one.
- Removed the Lead form's second contacts+customers search, which ran on every keystroke but whose results were never shown.
- New shared helper `app/search_utils.py`; new test `tests/test_contact_search.py` (calls the real search endpoint on an in-memory database).
- Files: `au-marketing-api/app/search_utils.py`, `au-marketing-api/app/routers/contacts.py`, `au-marketing-api/app/routers/customers.py`, `au-marketing-api/tests/test_contact_search.py`, `components/ui/SearchSuggestion.tsx`, `pages/LeadFormPage.tsx`, `lib/marketing-api.ts`

### Rev 4 — 2026-12-06 (v1.5.6) — [Revision]
- Organizations drawer is wider (44rem) and now lists the organization's **Contacts**, **Customers** and **Plants** (with counts) instead of nothing. Contacts and customers follow the normal visibility rules, so each person sees only what they could also find on the Contacts / Customers pages; sections are hidden without `marketing.view_contact` / `marketing.view_customer`. Clicking a contact or customer opens that record on its page (`/contacts?open=ID`, `/customers?open=ID` — both pages now open the drawer for the `open` id).
- Backend: `GET /contacts` and `GET /customers` accept `organization_id`.
- Files: `pages/OrganizationsPage.tsx`, `pages/ContactsPage.tsx`, `pages/CustomersPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/contacts.py`, `au-marketing-api/app/routers/customers.py`

### Rev 2 — 2026-11-25 (v1.5.2) — [Revision]
- Clicking a row on Contacts, Customers, Organizations and Visiting Cards now opens a read-only side drawer with the record's details (with an Edit button for those who can edit) instead of jumping to the edit form. New shared `DetailDrawer`.
- Visiting Cards: new Export button (CSV of all cards matching the current search), shown only to real HRMS super users (`is_superuser`).
- Drawer polish: spring slide-in/out with fading backdrop, avatar + status pill header, grouped sections, clickable email/phone/website, Edit button pinned in footer.
- Files: `components/ui/DetailDrawer.tsx`, `pages/ContactsPage.tsx`, `pages/CustomersPage.tsx`, `pages/OrganizationsPage.tsx`, `pages/VisitingCardContactsPage.tsx`

### Rev 1 — 2026-08-14 (v1.2.7)
- **Contact/Customer visibility flipped from territory-shared to creator-chain-only**, matching the Leads/Orders change in the same revision. Previously Domain/Region Heads saw every contact and customer in their domain/region regardless of who created it; employees were already isolated to their own. Now a record is visible only to whoever created it, plus everyone above that creator in the chain (Domain Head → Domain Coordinator → Region Head → Region Coordinator/Supervisor → Employee). The assignee override still applies — `assigned_to_employee_id` on Contact, and `account_manager_employee_id` on Customer (Customer has no `assigned_to_employee_id` field, so account manager is its equivalent override).
- **Not changed**: Organizations & Plants still use their own domain-derived scoping (linked contact/customer's domain), independent of this rule — flagged in `ROLE_SCOPING_RULES.md` as a follow-up worth reversing too if wanted.
- Files: `au-marketing-api/app/scope.py`, `au-marketing-api/app/routers/contacts.py`, `au-marketing-api/app/routers/customers.py`, `ROLE_SCOPING_RULES.md`

---

## Dashboard, Reports & Performance Leaderboard

### Rev 64 — 2026-12-31 (v1.6.8) — [Revision]
- **Dashboard money uses the real price**: won value for a won lead, else its quotations at the latest price, else the potential value. Applies to Leads by Region (Lead value, Lost), the world map's Open pipeline and Revenue Pipeline; before, they always used the potential value.
- The part that is only potential value is shown as **PV** (e.g. "₹4.5 L is PV"), with a line saying what PV means.
- "Committed" removed from Revenue Pipeline: it always equalled Pipeline. The API returns `pipeline_pv` instead of `committed` and `pipeline_quoted`.
- The quotation total and the event and expected order pages are unchanged.
- Files: `au-marketing-api/app/quote_values.py` (`lead_money`), `au-marketing-api/app/region_report.py`, `au-marketing-api/app/routers/leads_by_region.py`, `au-marketing-api/app/routers/dashboard.py`, `components/dashboard/LeadsByRegionCard.tsx`, `components/dashboard/RevenuePipelineChart.tsx`, `components/dashboard/WorldMapPanel.tsx`, `lib/region-report.ts`

### Rev 63 — 2026-12-30 (v1.6.7) — [Issue]
- **Greeting card no longer breaks or changes height.** On a wide card the numbers and buttons stay to the right of the greeting; on a narrow card everything stacks from the left edge. The card keeps one height whichever motivation line is showing. The typing cursor no longer cuts the "!", and short pipeline stages are wider, so "Technical review" fits on a normal laptop width.
- Files: `components/dashboard/DashboardHero.tsx`

### Rev 62 — 2026-12-05 (v1.5.6) — [Revision]
Leads by Region rebuilt from the shared components: `SearchInput`, `DataTable` (dense, click a lead to open it) inside each region, real `Button`s for Expand/Collapse/Clear filters, a "% of won value" bar on every region row, a clear-filters button on the empty state. MIS and this page now share a changing-text loader (`CyclingLoader`) instead of a fixed "Loading…" line.
Files: `pages/LeadsByRegionPage.tsx`, `components/ui/CyclingLoader.tsx`, `pages/ReportsPage.tsx`

### Rev 63 — 2026-12-05 (v1.5.6) — [Revision]
Dashboard Monthly Target bar now looks like the Domains quarter bars: bordered track, gradient fill that changes colour with % of target, glass highlight, % written inside, fill grows in on load / period change. The gradient moved to `lib/bar-gradient.ts` so both pages share one copy.
Files: `components/dashboard/TargetRingCard.tsx`, `lib/bar-gradient.ts`, `pages/DomainsPage.tsx`

### Rev 61 — 2026-12-05 (v1.5.6) — [Revision]
MIS can now be read by quarter (financial-year quarters, Apr–Mar) as well as by month. A Month | Quarter switch sits next to the arrows; the arrows then step a whole quarter and every number (won, leads, activities, target, change vs the previous quarter) covers all three months. The team table gets a Region filter, and each person's Summary shows a small "last 3 months / quarters" won-value chart. Plan calendars (OD plan / expected order) are still filed month by month, so those are only shown in Month view.
Files: `pages/ReportsPage.tsx`, `lib/marketing-api.ts`, `components/ui/ChartsSection.tsx`, `au-marketing-api/app/routers/reports.py` (`span` param on `/reports/mis` and `/reports/mis/team`)

### Rev 60 — 2026-12-05 (v1.5.6) — [Issue]
- My Team no longer throws "You can only run reports for yourself or your team members". The page's people list and the report checks now use the same list (`_get_team_view_employee_ids` / `_team_view_allowed_ids` in `reports.py`): role team + owners of leads the person can see; "yourself" works under both the user id and the employee id. Applied to `/reports/summary`, `/reports/expected-orders`, `/reports/od-plans` and `/dashboard/target-stats`. The shared `_get_reportable_employee_ids_and_role` is unchanged (lead assignment still depends on it).
- Files: `au-marketing-api/app/routers/reports.py`, `au-marketing-api/app/routers/dashboard.py`

### Rev 59 — 2026-11-25 (v1.5.2) — [Revision]
- MIS person panel now uses the shared `DetailDrawer` (same look and spring animation as the Database drawers). `DetailDrawer` gained `children`, `width` and `headerActions` so one component serves both. Esc-to-close and page scroll lock now apply to the MIS panel too.
- `Button` gained `success` (green, befui-style) and `soft` (pale blue) variants; Visiting Cards Export uses `success`. Existing variants/sizes untouched.
- Files: `components/ui/DetailDrawer.tsx`, `pages/ReportsPage.tsx`
- MIS Team overview table polish: won-value change shown as ₹ short form instead of a raw number, zeros greyed, avatar + two-line employee cell, softer "Not due yet", attention chips capped at 2 (+N more on hover), tighter rows, clearer region headings and active sort header.

### Rev 58 — 2026-10-27 (v1.5.0) — [Issue]
- Won by Person was visible to anyone holding `marketing.admin` (e.g. a CEO). It is now for real HRMS super users only (`is_superuser`): the endpoint returns 403 for everyone else and the card is hidden on the dashboard.
- Files: `au-marketing-api/app/routers/dashboard.py`, `pages/dashboards/SuperAdminDashboard.tsx`

### Rev 57 — 2026-10-23 (v1.5.0) — [Revision]
- Monthly Target pace bar: the orange "should be here today" line and the black "Target" line now have a wide hover/focus area and show a dark tooltip with the amount ("Should be here today: ₹3.78 Cr · day 23 of 31", "Target: ₹5.10 Cr"); hovering the blue bar shows "Achieved". The old browser `title` tooltips (words only, slow) are gone. Left-hand numbers enlarged and darkened: Achieved amount 4xl, "of ₹X" larger, "N leads won" and "₹X per day on average" on two readable lines, clearer "of target" under the %.
- Files: `components/dashboard/TargetRingCard.tsx`, `src/test/target-card.test.tsx`

### Rev 56 — 2026-10-23 (v1.5.0) — [Revision]
- New **Won by Person** card on the Super Admin dashboard (`WonByPersonCard`): all employees ranked by total closed value of leads won, with lead count and a bar. Month / Quarter (Q1–Q4 of the Apr–Mar financial year, future quarters disabled) / Year filters; the card asks the backend for the chosen date range. Same crediting as Star Performer (a filed-on-behalf lead counts for that person; the head's login-number leads are merged under their employee ID) but domain heads are included. New super-admin-only endpoint `GET /api/dashboard/won-by-person?date_from&date_to`.
- Files: `components/dashboard/WonByPersonCard.tsx`, `pages/dashboards/SuperAdminDashboard.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/dashboard.py`, `au-marketing-api/tests/test_star_performer.py`, `src/test/role-dashboards-ui.test.tsx`

### Rev 55 — 2026-10-21 (v1.4.9) — [Revision]
- Monthly Target card now has **Month | Quarter | Year** filters (Quarter shows Q1–Q4 of the current financial year; future quarters are disabled, past ones can be picked). Quarter / Year add up that period's months (won value and target); a finished quarter shows "Closed" and "Target met" / "Missed by". Quarters are financial-year (Q1 = Apr–Jun … Q4 = Jan–Mar), same as Domains targets.
- Removed the "Won Value — Last 6 Months" chart from all four dashboards (the filtered Monthly Target card replaces it).
- Backend: `monthly_trend` in the role dashboard summary now covers the whole financial year (Apr–Mar, 12 points; months after the current one carry their target and zero figures) instead of the last 6 months. New test in `tests/test_follow_up.py` (cannot run in the local container: SQLite has no JSONB, same as the other whole-endpoint tests there).
- Files: `components/dashboard/TargetRingCard.tsx`, `pages/dashboards/*Dashboard.tsx` (4), `src/test/target-card.test.tsx`, `au-marketing-api/app/routers/dashboard.py`, `au-marketing-api/tests/test_follow_up.py`

### Rev 54 — 2026-10-21 (v1.4.9) — [Revision]
- Removed three dashboard widgets from all role dashboards at the client's request: **Follow-ups Needed** (all four dashboards), **Recent Leads** ("Most recently created, in your scope", incl. its High value tab; all four) and **Won vs Lost by Region** (Super Admin and Domain Head). Component files and API data are kept, just unused, so they can be restored. Role-dashboard tests updated (follow-up row actions now tested on the component directly).
- Files: `pages/dashboards/SuperAdminDashboard.tsx`, `DomainHeadDashboard.tsx`, `RegionHeadDashboard.tsx`, `EmployeeDashboard.tsx`, `src/test/role-dashboards-ui.test.tsx`
- Lead Breakdown card "By stage" is now a vertical column chart (one column per stage in its own colour, count above, name below, scrolls sideways if narrow) instead of thin horizontal bars; Open/Won/Lost tiles kept. Other stage cards (Employee / Domain Head "Leads by Stage") unchanged. Files: `components/dashboard/PipelineStagesCard.tsx` (new `columns` prop on `StageBars`), `components/dashboard/LeadBreakdownCard.tsx`

### Rev 53 — 2026-10-21 (v1.4.9) — [Revision]
- Dashboard Monthly Target card: the line chart (target line, grey "should be" diagonal, dashed projection) was hard to read, so it now always shows the simple progress bar (`PaceBar`) with a plain sentence ("Won X so far. By today you should have Y."), the ahead/behind chip, and the Avg / Needed / Projected figures. `PaceChart` is no longer used by the card (file left in place). `wonByDay` prop is kept but ignored.
- Files: `components/dashboard/TargetRingCard.tsx`, `src/test/target-card.test.tsx`

### Rev 52 — 2026-10-21 (v1.4.9) — [Revision]
- **Lost** added to the dashboard "Leads by Region" widget (Dashboard, Reports & Performance Leaderboard section; Reports → Leads by Region receives the same fields but does not show them yet): a fifth summary tile (lost value + "N lost", rose), a fourth red "Lost" bar per region, a Lost row in the hover tooltip and "Lost N" on each region chip. Lost value = the lead's potential value (what slipped away). A lead counts as lost in a period when it is in a Lost status and its lost date falls in it; lost date = latest "Marked as Lost" log entry, else the lead's last update. Like Won leads, a lead created earlier but lost in the period is now **listed** for that period, so Total leads can rise slightly.
- Backend: `lost_count` / `lost_value` on the totals and per region (`region_report.py`: `LeadFacts.is_lost` / `lost_at`, `LeadFigures.lost`; `leads_by_region.py`: narrowing query and lost-date lookup). `_in_range` now treats naive timestamps as UTC (SQLite). Tests in `tests/test_region_report.py` and `tests/test_follow_up.py` (whole endpoint on SQLite). Checked the widget in a throwaway preview page with sample data.
- Files: `au-marketing-api/app/region_report.py`, `au-marketing-api/app/routers/leads_by_region.py`, `au-marketing-api/tests/test_region_report.py`, `au-marketing-api/tests/test_follow_up.py`, `lib/marketing-api.ts`, `components/dashboard/LeadsByRegionCard.tsx`, `src/test/leads-by-region-ui.test.tsx`

### Rev 51 — 2026-10-21 (v1.4.9) — [Revision]
- Dashboard top section simplified at the user's request. **Removed**: the four number cards (Leads, Hot Leads, Open Pipeline incl. its "quoted" line, Quotes Sent This Month) and the **Won vs Lost** (This month) card with its Outcome bar. **Kept**: the Star Performer tile beside the hero (its slot is now `components/dashboard/StarPerformerSlot.tsx`, replacing `StandardKpis.tsx`). **Monthly Target** is now a full-width card right under the hero — achieved / % on the left, the befui Pace chart on the right (stacked on small screens) — followed by the Monthly Trend chart at full width. Employee / Region Head: Follow-ups Needed is full width again; Domain Head / Super Admin: the Leads (Recent / High value) card is full width again. The hero line still says "N follow-ups needed · N hot leads · N open leads".
- Deleted as unused: `OutcomeCard.tsx`, `OutcomeBar.tsx`, `DashboardStatCard.tsx`, `KpiSparkline.tsx`, `trendUtils.ts`. The backend still sends `conversion_ratio_pct`, `hot_leads_count`, `revenue_pipeline.pipeline_quoted` etc., so any of this can come back. The separate "Won vs Lost by Region" chart lower on the Domain Head / Super Admin pages is a different card and stays. Rev 50's layout (half-width Target, Won vs Lost beside Follow-ups) is superseded by this rev.
- Without the daily `won_by_day` data (backend not rebuilt yet) Monthly Target now shows a richer **pace bar** built from the totals alone: achieved bar, ghost bar to the month-end projection, amber tick for where you should be today, target tick, a Behind/Ahead-of-pace chip and Avg/day so far, Needed/day to still hit the target, and Projected. It is replaced by the real Pace chart once the backend sends the daily data.
- Checked by rendering the Employee and Super Admin dashboards with sample data at 1440px in a throwaway preview page (deleted afterwards).
- Files: `components/dashboard/StarPerformerSlot.tsx` (renamed from `StandardKpis.tsx`), `components/dashboard/TargetRingCard.tsx`, `pages/dashboards/*Dashboard.tsx`, `src/test/role-dashboards-ui.test.tsx`, `src/test/target-card.test.tsx` (renamed from `befui-target-outcome.test.tsx`)

### Rev 50 — 2026-10-21 (v1.4.9) — [Revision]
- Dashboard layout rearranged around the new Monthly Target pace chart. Row 2 is now **Monthly Target (half width, 448px "tall") + Monthly Trend (half width, same height)**; **Won vs Lost** moved down into a quarter-width tile beside the card that follows: Follow-ups Needed on Employee / Region Head (now 3/4 width), the Leads (Recent / High value) card on Domain Head / Super Admin (now 3/4 width, big size, placed after the world map). New `tall` tile height (448px) in `DashboardFrame.tsx`; the pace chart canvas is 560x180 capped at 36rem. If the backend does not send `won_by_day` yet (older server) Monthly Target shows a plain progress bar with the projection instead of staying blank.
- Checked by rendering the Employee and Super Admin dashboards with sample data at 1440px wide in a throwaway preview page (deleted afterwards).
- Files: `components/dashboard/DashboardFrame.tsx`, `components/ui/PaceChart.tsx`, `components/dashboard/TargetRingCard.tsx`, `pages/dashboards/*Dashboard.tsx`, `src/test/befui-target-outcome.test.tsx`

### Rev 49 — 2026-10-21 (v1.4.9) — [Revision]
- befui charts for the two top-row cards, using two **new befui components built for this dashboard** (Outcome bar, Pace chart; befui repo commit 8a2ccaf). **Won vs Lost**: one bar split Won / Lost with the conversion % as the headline and a pale "Open now" piece (`components/ui/OutcomeBar.tsx`); the old donut and counts strip are gone (the bar carries the counts). **Monthly Target**: a burn-up Pace chart (`components/ui/PaceChart.tsx`) — running total of won value by day, faint straight line for where you should be, dashed projection to month end, target line and a "Behind pace by ₹X / Ahead of pace" chip — under the achieved / target / % header; Won count and average per day moved into one small line, and the old Projected tile was dropped (the pace chart states it). No chart when no target is set or the daily data is missing. The pace chart's canvas is 360x150 and capped at 26rem wide so its labels stay readable in a 3-column card.
- Backend: dashboard summary gets `won_by_day` — cumulative won value per day of the current month, same leads and dates as `achieved_this_month` (last point equals it); empty for a custom range spanning several months. Test in `au-marketing-api/tests/test_follow_up.py`.
- The row of Monthly trend + Monthly Target + Won vs Lost is now `height="big"` (384px) on all four dashboards so the pace chart fits.
- Earlier tries in this rev were dropped after looking at them in a preview page at card width: Bullet chart (dull), Waffle (spilled out of the card), Half donut (the user did not like it). Their files are deleted. Charts were checked in a throwaway preview page before finishing.
- Copied from befui and re-coloured to this app's Tailwind classes (no befui theme variables here); `hooks/useChartIn.ts` (scroll-in animation) restored. `TargetRingCard` keeps its name though it no longer draws a ring.
- Files: `components/ui/OutcomeBar.tsx`, `components/ui/PaceChart.tsx`, `hooks/useChartIn.ts` (new), `components/dashboard/TargetRingCard.tsx`, `components/dashboard/OutcomeCard.tsx`, `pages/dashboards/*Dashboard.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/dashboard.py`, `au-marketing-api/tests/test_follow_up.py`, `src/test/befui-target-outcome.test.tsx`

### Rev 48 — 2026-10-21 (v1.4.9) — [Issue]
- Dashboard "Follow-ups Due" was empty unless someone had typed a follow-up date on a lead, because it only read `next_follow_up_at`; the status-group "follow up every N days" rule (already used by the Leads board and My To-Do) was ignored. It is now **Follow-ups Needed**: manual dates + auto-rule due dates, shown when overdue, due today or within the next 7 days, most overdue first (first 8, header says how many more). Each row is tagged Auto / Manual. A manual date wins over the auto rule when both exist, so Reschedule really moves a lead (the rule would otherwise keep calling it overdue). Won/lost leads and leads in a status group with no interval never show unless they have a manual date. Hero line counts the full total.
- The auto due-date code moved out of the Leads list endpoint into `app/follow_up.py` (`auto_follow_up_due_by_lead`), now shared by the Leads board and the dashboard; `pick_follow_ups` / `follow_up_due_label` hold the merge and label rules. Hot Leads count unchanged.
- Note: the reminder scheduler clears a one-time manual date once it fires (`scheduler.py`), so past manual dates drop off by themselves; the auto rule keeps such leads visible until a call/status change restarts the count.
- Files: `au-marketing-api/app/follow_up.py`, `au-marketing-api/app/routers/dashboard.py`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/tests/test_follow_up.py`, `lib/marketing-api.ts`, `components/dashboard/FollowUpsDueList.tsx`, `pages/dashboards/*Dashboard.tsx`, `src/test/role-dashboards-ui.test.tsx`

### Rev 47 — 2026-10-21 (v1.4.8) — [Revision]
- **Reverted the befui chart swaps (Rev 45–46)** at the user's request: Lead Sources is the ApexCharts bar chart again, Leads by Stage the hand-drawn bars, Won vs Lost the original ring. `components/ui/BarList.tsx`, `FunnelChart.tsx`, `HalfDonutChart.tsx` and `hooks/useChartIn.ts` were deleted. The Lead Breakdown card (Rev 44) stays — it still shares `StageBars` / `SourceBars`. Revs 45–46 are kept below only as history; befui remains a possible source for charts later (copy-paste, adapt classes).
- Files: `components/dashboard/PipelineStagesCard.tsx`, `components/dashboard/LeadSourceChart.tsx`, `components/dashboard/OutcomeCard.tsx`, `src/test/lead-breakdown-card.test.tsx`, `src/test/befui-charts.test.tsx` (deleted)

### Rev 46 — 2026-10-21 (v1.4.8) — [Revision]
- Two more befui swaps. **Leads by Stage** now draws its stages with a Funnel chart (`components/ui/FunnelChart.tsx`): centred bars in each status's own colour with the share of all leads on the right; Won/Lost sit below a divider as before, Open/Won/Lost summary tiles unchanged. Deliberately adapted from befui: bars are sized against the largest stage (not the first) and no step-to-step rate is shown, because these are "leads currently in this stage" counts that do not always shrink; a true cumulative funnel ("reached this stage or beyond") would not match the kanban column counts. **Won vs Lost** now uses befui's Half donut (`components/ui/HalfDonutChart.tsx` + `hooks/useChartIn.ts`) with the conversion % under the arch (hover a segment to read it); counts strip underneath unchanged.
- Both files copied from befui and re-coloured to this app's Tailwind classes (no befui theme variables here). The hand-drawn SVG donut in `OutcomeCard` and the hand-drawn bars in `StageBars` were removed.
- Files: `components/ui/FunnelChart.tsx`, `components/ui/HalfDonutChart.tsx`, `hooks/useChartIn.ts` (new), `components/dashboard/PipelineStagesCard.tsx`, `components/dashboard/OutcomeCard.tsx`, `src/test/befui-charts.test.tsx`

### Rev 45 — 2026-10-21 (v1.4.8) — [Revision]
- First use of **befui** (own component library, https://befui.vercel.app/, source github.com/RandomKid24/befui): its Bar list is copied into `components/ui/BarList.tsx` (befui components are copy-paste, not an npm package) with its theme colours (`primary`, `muted-foreground`) swapped for this app's Tailwind classes, because the app loads Tailwind from the CDN with no theme variables or `@/` alias. Lead Sources now renders as a ranked bar list (count + share, top 8) instead of an ApexCharts bar chart, in both the standalone card and the Lead Breakdown card.
- Trial swap only — other befui charts (pie, half donut, funnel, radial bar, leaderboard, world map …) are candidates; copy the same way and adapt classes. Its shared `charts.tsx` helper is not copied yet (not needed for Bar list).
- Files: `components/ui/BarList.tsx` (new), `components/dashboard/LeadSourceChart.tsx`, `src/test/lead-breakdown-card.test.tsx`

### Rev 44 — 2026-10-21 (v1.4.8) — [Revision]
- Dashboard: "Leads by Stage" and "Lead Sources" are now one full-width **Lead Breakdown** card on the Region Head and Super Admin dashboards — stage bars on the left, source chart on the right (stacked on small screens). New `LeadBreakdownCard.tsx` reuses `StageBars` (from `PipelineStagesCard.tsx`) and `SourceBars` (from `LeadSourceChart.tsx`); the standalone cards still exist and are unchanged for the Domain Head and Employee dashboards (which never showed sources).
- Files: `components/dashboard/LeadBreakdownCard.tsx` (new), `components/dashboard/PipelineStagesCard.tsx`, `components/dashboard/LeadSourceChart.tsx`, `pages/dashboards/{SuperAdmin,RegionHead}Dashboard.tsx`, `src/test/lead-breakdown-card.test.tsx`

### Rev 43 — 2026-10-21 (v1.4.8) — [Revision]
- Dashboard: "Performer of the Month" card removed from all four role dashboards (and the data fetch that fed it). Layout rebalanced: Employee / Region Head "Recent Leads" is now a 6-col tile beside To-Do; Domain Head / Super Admin "Leads" (Recent / High value) card is full width. `PerformerOfMonthCard.tsx` deleted. The Star Performer tile and the legacy builder page's "performer-of-month" widget (`DashboardPage.tsx`) and the backend `/performer-of-month` endpoint are untouched.
- Files: `pages/dashboards/{Employee,RegionHead,DomainHead,SuperAdmin}Dashboard.tsx`, `components/dashboard/PerformerOfMonthCard.tsx` (deleted), `src/test/role-dashboards-ui.test.tsx`

### Rev 42 — 2026-10-21 (v1.4.8) — [Revision]
- Dashboard: "High Value Leads" and "Recent Leads" combined into one **Leads** card with Recent / High value tabs (Domain Head and Super Admin). Employee and Region Head keep the plain Recent Leads card (the backend sends no high-value list for them). The freed slot goes to Performer of the Month, now a 6-col tile. `HighValueLeadsList.tsx` deleted (its rows moved into `RecentLeadsList.tsx`, which takes an optional `highValueLeads` prop). Tab choice is not remembered across reloads.
- Files: `components/dashboard/RecentLeadsList.tsx`, `components/dashboard/HighValueLeadsList.tsx` (deleted), `pages/dashboards/SuperAdminDashboard.tsx`, `pages/dashboards/DomainHeadDashboard.tsx`, `src/test/role-dashboards-ui.test.tsx`

### Rev 41 — 2026-10-21 (v1.4.8) — [Revision]
- Dashboard "Leads by Region" widget: new summary tiles on top (Total leads, Lead value = potential value of those leads, Quoted, Won) that follow the Period filter; per-region chips and the hover tooltip also show the lead value. The old thin totals line was removed (the tiles replace it). Widget is taller (520px big / 448px medium) and its dashboard tiles now size to content (`height="auto"`) instead of a fixed 384/320px.
- Backend: `lead_value` (sum of `Lead.potential_value` for the leads listed in the period) added to the region totals and per-region figures; Reports → Leads by Region page gets the field too but does not show it yet.
- Files: `au-marketing-api/app/region_report.py`, `au-marketing-api/app/routers/leads_by_region.py`, `au-marketing-api/tests/test_region_report.py`, `lib/marketing-api.ts`, `components/dashboard/LeadsByRegionCard.tsx`, `pages/dashboards/{SuperAdmin,DomainHead,RegionHead}Dashboard.tsx`, `src/test/leads-by-region-ui.test.tsx`

### Rev 40 — 2026-10-21 (v1.4.8) — [Revision]
- Open Pipeline card now shows the quotation value of the open leads ("₹X quoted") under the potential-value headline. Backend sums each open lead's quotations at their latest revision (existing `totals_by_lead`), scoped like the pipeline figure; leads with no quote add nothing. Older backend without the field keeps the old subtitle.
- Files: `au-marketing-api/app/routers/dashboard.py`, `lib/marketing-api.ts`, `components/dashboard/StandardKpis.tsx`, `src/test/role-dashboards-ui.test.tsx`

### Rev 39 — 2026-10-03 (v1.4.5) — [Revision]
- **Expected order: no duplicates, richer picker.** A lead already in next month's plan is greyed out ("In next month's plan") and cannot be added again; creating again adds to the same plan (one plan per person per month — the backend rejects duplicates and makes a second report impossible). The picker is now clickable cards showing name, company, lead number, plant / region / lead type, status tag, potential and quoted value, expected closing date (overdue / soon), last activity, follow-up, a stage filter, a "closing within 30 days" toggle, and a sticky bar with the selected count and total potential.
- **MIS filling is for next month only.** Expected orders and OD plans can only be created / changed for next month (India time): the backend refuses any other month; the OD plan page shows other months read-only with a "Plan <next month>" button; MIS shows "View" instead of "Edit" for them. Unplanned visits (current month) are unaffected.
- Backend: `planning_month()` in `app/mis_utils.py` (tested), new `GET /reports/expected-orders/planned-leads`. No migration.
- Files: `pages/ExpectedOrderNewPage.tsx`, `pages/ODPlanPage.tsx`, `pages/ReportsPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/reports.py`, `au-marketing-api/app/mis_utils.py`, `au-marketing-api/tests/test_mis_utils.py`

### Rev 38 — 2026-10-03 (v1.4.5) — [Revision]
- **OD plan page made self-explanatory (same layout):** "Step 1 · Pick the days you'll be out of office" above the date box (placeholder "Click here to pick your dates", after picking "N days picked · click to change", "Today" → "Use today"); "Step 2 · For each day below, click Add plan…" under the chips; picked days open expanded and an empty day says "Nothing planned for this day yet" with an "Add plan for Sat 3 Oct" button; the visit / travel / return-home choice is three buttons with a one-line hint each ("What will you do?") and the save button reads "Add to plan"; a green "✓ Saved" shows after each save; the visits / travels / days counts only appear once something is planned. `DatePicker` got an optional `selectedLabel` for the multi-date summary.
- Files: `pages/ODPlanPage.tsx`, `components/ui/DatePicker.tsx`

### Rev 37 — 2026-10-03 (v1.4.5) — [Revision]
- **OD plan / Expected order wording polish:** the month now reads "November 2026 (11/2026)" (Expected order page heading and OD plan month bar and title) instead of "For 2026 / 11 (next month)"; the quiet "Add entry" link became clear buttons ("Add visit or travel plan", "Add another visit or travel plan"); contact search says "Search contact by name, company or email", results show the name first with company, plant and email underneath, and a picked contact shows by name (it used to show the email). No backend change (contact search already matched names).
- Files: `pages/ODPlanPage.tsx`, `pages/ExpectedOrderNewPage.tsx`

### Rev 36 — 2026-10-03 (v1.4.5) — [Revision]
- **OD plan: say who / where three ways, plus unplanned visits.** A visit can now be an existing contact, a **company and plant** (no person needed — pick an existing company and plant, or add a new company/plant right there with a domain and region, using the same create-organization / create-plant permissions and organization visibility rules as the Organizations pages), or just a place. A new **Add unplanned visit** button (current month, from the OD plan page or the MIS side panel) records a visit that was not in the plan — today or an earlier date in the month, works after the plan deadline, never touches the planned entries, shows an "Unplanned" tag and can be removed.
- **MIS shows the detail:** the OD plan section now has a visit table (date, type, where / who with company and plant and contact, notes, Planned / Unplanned tag), unplanned days are highlighted on the calendar, the description counts planned vs unplanned visits, and the team table shows "N planned · N unplanned" under OD (also in the Excel export). An unplanned visit alone does not count as the plan being "filed".
- **Backend:** `od_plan_entries` gets `organization_id`, `plant_id`, `is_unplanned`, `created_at` (needs `alembic revision --autogenerate` + `upgrade head` and a rebuild). Saving the plan now only replaces the planned entries (unplanned ones are kept); new endpoints `POST /reports/od-plans/{y}/{m}/unplanned` and `DELETE /reports/od-plans/unplanned/{id}`; company / plant ids are checked against the user's organization visibility. The demo seed script now includes company-only visits and unplanned visits.
- Files: `pages/ODPlanPage.tsx`, `pages/ReportsPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/models.py`, `au-marketing-api/app/routers/reports.py`, `au-marketing-api/scripts/clear_and_seed_india.py`

### Rev 35 — 2026-10-03 (v1.4.5) — [Revision]
- **MIS is now a month-end review.** Opens on last month from the 1st–10th (current month after that), with a "complete / in progress" label. **Work done was removed** (page, side panel and API).
- **Plan filing deadline moved to the last day of the month** (was last day minus 2), still 8:30 PM — affects the OD plan and Expected order pages (`lib/deadline-utils.ts`, frontend-only rule). The MIS "on time / late / not filed" check uses the same rule (8:30 PM India time).
- **Team table:** two plan columns — the viewed month's own plan (OD / expected order filed, how many planned leads were won / lost / carried forward) and next month's plan (on time / late / not filed / not due yet). New alerts: Target missed (finished month), Next OD plan / expected order late or not filed. "Quiet" and "Last active" only for the current month. Sticky header, 50 rows at a time with "Show more", CSV export includes the new columns.
- **Side panel:** tabs (Summary / Plans / Won-Lost), slide-in/out and fade animations (existing `animate-slide-*` classes + new `animate-mis-fade` in `index.html`). Summary shows "where the wins came from" (from the expected order vs outside the plan); won leads are tagged Planned / Not planned; the Plans tab lists leads carried forward to next month.
- Backend: `/reports/mis` returns won_from_plan / won_outside_plan and no timeline; `/reports/mis/team` returns eo_total/won/lost/open and next_od_status / next_eo_status; pure deadline helpers in `au-marketing-api/app/mis_utils.py` with tests in `tests/test_mis_utils.py`.
- Files: `pages/ReportsPage.tsx`, `lib/marketing-api.ts`, `lib/deadline-utils.ts`, `index.html`, `au-marketing-api/app/routers/reports.py`, `au-marketing-api/app/mis_utils.py`

### Rev 34 — 2026-10-03 (v1.4.5) — [Revision]
- **MIS page rebuilt around one employee's month.** Small OD plan / Expected order buttons at the top, month switcher and (for heads/admins) an Employee picker. Below: summary numbers (leads created, activities, quotations, won, lost, orders), the OD plan as a colour-coded month calendar, Expected order for the month plus the previous month's plan (won / lost / expected / carried forward with a progress bar), Won and Lost lists, and a day-by-day "Work done" timeline (leads, activities, quotations, won/lost, orders, contacts and customers added).
- **Team overview table** (domain heads, region heads, supervisors, admins): one row per person with leads created, activities, won (count + value), lost, orders and whether the OD plan / expected order is filled, plus a team total. Clicking a row opens that person's MIS.
- **New endpoints** `GET /api/reports/mis` (one employee + month) and `GET /api/reports/mis/team`. Same who-can-see-whom check as the other report endpoints; records are matched by both the HRMS employee id and the Django user id (the two-ID-spaces trap). Quotations are counted once with revisions folded in (`quote_values`). Won = leads the person owns closed in the month; Lost = their leads moved to a lost status in the month. No database changes.
- **Flattened the look (no cards):** the MIS page is now plain sections separated by thin lines — summary figures in one row with dividers, list rows divided by lines instead of boxes, tables without outer borders. Same data, same endpoints.
- **Domain-head view (team overview upgrade):** the team table is now the main screen — team totals with ▲/▼ change vs last month, each person's won value against their monthly target (progress bar), leads / activities / lost with change arrows, last active, OD plan and expected-order status, and last month's expected-order follow-through ("6/10 won"). Search, click-to-sort headers, grouped by region when there is more than one, a "Needs attention" filter (no OD plan, no expected order, no activity for 5+ days this month, behind target) and a Download Excel (CSV) button. Clicking a person opens their full MIS in a side panel with Prev / Next to flip through the team. People without a team still see their own MIS full-page. `/reports/mis/team` now also returns last month's numbers, target, last activity and follow-through. Files: `pages/ReportsPage.tsx`, `lib/csv-export.ts`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/reports.py`
- The old "Create report" card and the month tiles / expected-order popup were removed from the page (the data now shows inline).
- Files: `pages/ReportsPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/reports.py`

### Rev 33 — 2026-10-03 (v1.4.5) — [Revision]
- **Sales "Reports" page renamed "MIS"** in the sidebar, global search, page title, breadcrumbs (MIS page, Leads by Region, OD Plan, Expected Order) and the presence label. URL stays `/reports`; the Service module's "Reports" is untouched.
- Files: `constants.tsx`, `components/ui/Navbar.tsx`, `lib/presence-utils.ts`, `pages/ReportsPage.tsx`, `pages/LeadsByRegionPage.tsx`, `pages/ODPlanPage.tsx`, `pages/ExpectedOrderNewPage.tsx`

### Rev 32 — 2026-09-29 (v1.4.3) — [Revision]
- **UI polish pass** (frontend only):
  - **No duplicate number:** the "Won This Month" number card (same figure as the target ring's "Achieved") is replaced by **Quotes Sent This Month** — ₹ value + count from `/api/leads-by-region/` totals for this month (same scope and "counted once at the latest price, in the month first sent" rule); links to the report for this month. Shows "could not load" if that call fails.
  - **One money format:** `formatINRShort` now also shortens thousands (₹22.1 K, ₹90 K) — Cr / L / K everywhere on the dashboard and the Leads by Region page.
  - **Less empty space:** Leads by Region bars get narrower when there are only a few regions; Leads by Stage opens with an Open / Won / Lost summary (count + share); Follow-ups and My To-Do end with a quiet "That's everything due" / "That's all your pending tasks" line.
  - **Hover on every card:** slight lift + shadow + light blue border (cards, charts, number cards).
  - **Won vs Lost:** coloured dots under Won / Lost / Open now, matching the ring.
  - **Empty cards suggest a next step:** "+ Add a lead" (Recent leads, Leads by Stage), "Open Leads board" (Follow-ups, High-value), "Go to My To-Do" (My To-Do), "Open Leads by Region report".
  - **Target card:** the "Projected = …" footnote is now a hover tip on Projected; the "days left" badge turns amber in the last 5 days.
- Files: `lib/region-report.ts`, `components/dashboard/{StandardKpis,ListCard,FollowUpsDueList,MyTodoCard,RecentLeadsList,HighValueLeadsList,PipelineStagesCard,LeadsByRegionCard,OutcomeCard,TargetRingCard,DashboardStatCard}.tsx`; tests `src/test/{region-report.test.ts,leads-by-region-ui.test.tsx,role-dashboards-ui.test.tsx}`

### Rev 31 — 2026-09-29 (v1.4.3) — [Revision]
- **One card style for everything:** the charts (won-value trend, lead sources, revenue pipeline, won vs lost by region) and Performer of the Month now use the same card frame (`CardShell`) as the lists and new cards — same corners, border, header and title/sub-line — instead of the older generic `Card`.
- **Top bar moved into the banner:** "Updated … · Refresh" and the Super Admin **Preview** switcher (now a compact dropdown) sit inside the hero; the "previewing another role" note shows under the greeting. Passed via a small context (`DashboardChrome`) from `RoleDashboardRouter`, so the four dashboards needed no extra props.
- **Loading placeholders:** grey shimmer shapes instead of "Loading…" — list rows in list cards, bars in Leads by Region, and a whole-page skeleton in the same bento shape as the dashboard (`DashboardSkeleton` rewritten). Shimmer keyframes in `index.html`, off for reduced motion.
- Files: new `components/dashboard/{DashboardChrome,Skeleton}.tsx`; changed `components/dashboard/{DashboardHero,DashboardSkeleton,ListCard,LeadsByRegionCard,MonthlyTrendChart,LeadSourceChart,RegionBreakdownChart,RevenuePipelineChart,PerformerOfMonthCard}.tsx`, `pages/dashboards/RoleDashboardRouter.tsx`, `index.html`

### Rev 30 — 2026-09-29 (v1.4.3) — [Revision]
- **Performer of the Month is now a small card, one row higher**: row 4 is To-Do (6) · Recent leads (3) · Performer (3) for Employee / Region Head, and High-value leads (6) · Recent leads (3) · Performer (3) for Domain Head / Super Admin (it used to be a half-width card near the bottom). The rows below were re-paired so no row has a gap (e.g. Domain Head: stages + revenue pipeline, then region won/lost full width).
- Recent leads rows: the ₹ value moved into the grey sub-line and the status pill is width-capped, so company names aren't cut off in the narrower card.
- Files: `pages/dashboards/{Employee,RegionHead,DomainHead,SuperAdmin}Dashboard.tsx`, `components/dashboard/RecentLeadsList.tsx`

### Rev 29 — 2026-09-29 (v1.4.3) — [Revision]
- **Dashboard improvements, parts A + B** (frontend only, no server change):
  - **New cards:** `TargetRingCard` (monthly target as a progress ring: % of target, achieved vs target, won / avg per day / projected) replaces the target bar; `OutcomeCard` (won vs lost this month as a donut, conversion % in the middle, won / lost / open-now counts) sits beside it; `PipelineStagesCard` (leads per stage as labelled bars with count and share, Won/Lost at the bottom) replaces the status bar chart. Old `TargetProgressBar` / `LeadStatusChart` files are kept, just unused.
  - **Same 4 number cards for every role** (`StandardKpis`): Leads (label per role), Hot leads, **Open pipeline ₹** (potential value of open leads, `revenue_pipeline.pipeline`) and **Won this month ₹** (with vs-last-month change). Removed from the number row: Orders (all time), Conversion (now in the Won vs Lost card), Team Customers (region head) and Avg lead age (domain head — moved into the banner line).
  - **Act from the dashboard:** follow-up rows get **Log call** (adds a "call" entry to the lead's enquiry log), **Reschedule** (one-time follow-up) and **Open lead** — only for people with `marketing.edit_lead`; the dashboard reloads after. My To-Do rows get a **Mark done** tick (same confirmation and HRMS call as the To-Do page).
  - **Errors:** My To-Do and Leads by Region show "Try again" when loading fails; the whole-dashboard error screen has a Try again button.
  - Shared `CardShell` / `EmptyState` / `RowAction` in `ListCard.tsx`; `ListRow` supports `actions`.
- Files: new `components/dashboard/{TargetRingCard,OutcomeCard,PipelineStagesCard,StandardKpis}.tsx`; changed `components/dashboard/{ListCard,FollowUpsDueList,MyTodoCard,LeadsByRegionCard}.tsx`, `pages/dashboards/{Employee,RegionHead,DomainHead,SuperAdmin}Dashboard.tsx`, `pages/dashboards/RoleDashboardRouter.tsx`, `src/test/role-dashboards-ui.test.tsx`

### Rev 28 — 2026-09-29 (v1.4.3) — [Revision]
- **Dashboard "Leads by Region" card is now a graph** instead of a table: grouped bars per region for **Leads, Quotes sent and Won** (counts). The ₹ quote value and ₹ won value are not drawn as bars (different scale) but are still shown: in the hover tooltip ("Quotes sent 18 · ₹24.5 L"), in a per-region value strip under the chart, and in the totals line. Period switch kept; "See all leads by region" link; clicking a region's bars, name or value chip opens the report filtered to that region. Colours from the shared chart palette (blue / orange / aqua).
- Files: `components/dashboard/LeadsByRegionCard.tsx`, `src/test/leads-by-region-ui.test.tsx`

### Rev 27 — 2026-09-29 (v1.4.3) — [Revision]
- **Dashboards laid out as a bento grid** (UI only — same cards, same data). One grid: 1 column on phones, 2 at tablet, 12 on desktop, 16px gap; cards interlock with mixed widths instead of full-width rows:
  Row 1 hero (6) · stack of 2 KPI cards (3) · stack of 2 KPI cards (3), stacks stretch to the hero (min 256px); Row 2 won-value trend (6) · monthly target (3) · performer of the month (3) at 320px; Row 3 the daily list full width at 384px (follow-ups for employee/region head, Leads by Region for domain head/super admin); Row 4+ secondary pairs 6 + 6 at 320px — a card without a partner spans the full width.
- KPI cards made compact so two stack beside the hero; charts now fill their grid cell (were a fixed 320px body) and share the cards' border/shadow; Performer list scrolls inside its card.
- New layout helpers `BentoGrid`, `Tile`, `KpiStack`, `HalfPair` replace `Pair`/`MediumSlot`/`KpiRow`.
- Files: `components/dashboard/DashboardFrame.tsx`, `components/dashboard/{DashboardStatCard,DashboardHero,MonthlyTrendChart,LeadSourceChart,RegionBreakdownChart,LeadStatusChart,RevenuePipelineChart,TargetProgressBar,PerformerOfMonthCard}.tsx`, `pages/dashboards/{Employee,RegionHead,DomainHead,SuperAdmin}Dashboard.tsx`

### Rev 26 — 2026-09-28 (v1.4.3) — [Revision]
- **Role dashboards redesigned** (design ideas from the HRMS dashboard prompt, our own marketing widgets). Cards are sized by how often they're used: one **BIG** card per role, full width, fixed 384px (Employee/Region Head: Follow-ups due; Domain Head/Super Admin: Leads by Region); **MEDIUM** cards paired two per row at a fixed 320px (recent leads, high-value leads, My To-Do, follow-ups, target + performer of the month); charts paired with charts. A tall and a short card never share a row; list bodies scroll inside the card.
- New **hero banner** on every dashboard: gradient, "{Dashboard} · date" line, typed-out "Good Morning/Afternoon/Evening, {name}!", a one-line summary (follow-ups due / hot / open leads), and real quick actions (New Lead, Log DSR, Leads board, Leads by Region for heads / My To-Do for employees).
- **KPI cards** restyled (big number, accent icon box, colour by meaning: emerald good, amber waiting, rose urgent, blue neutral, violet secondary); kept the vs-last-month chip and sparkline.
- New **My To-Do** card (pending HRMS tasks, overdue first, pulsing overdue badge) on all four dashboards. Lists now use one row style: avatar (photo → initials), title, sub-line, status pill; every empty list shows an icon + message.
- Cards fade/rise in on load (staggered, off for "reduce motion"). Renamed the old region chart "Won vs Lost by Region" so it isn't confused with the Leads by Region card. The page header (preview switcher / Refresh) is unchanged.
- Files: new `components/dashboard/{DashboardHero,DashboardFrame,ListCard,StatusBadge,Rise,MyTodoCard}.tsx`; restyled `components/dashboard/{DashboardStatCard,FollowUpsDueList,RecentLeadsList,HighValueLeadsList,LeadsByRegionCard,RegionBreakdownChart}.tsx`; re-laid out `pages/dashboards/{Employee,RegionHead,DomainHead,SuperAdmin}Dashboard.tsx`; `index.html` (animation keyframes); test `src/test/role-dashboards-ui.test.tsx`. Reuses `components/ui/Avatar.tsx`.

### Rev 25 — 2026-09-28 (v1.4.2) — [Revision]
- **New dashboard widget "Leads by Region"** (Super Admin, Domain Head, Region Head dashboards): per region — leads, quotations sent (count + ₹), won leads (count + ₹), with a total row and a period switch (This month / **This quarter** default / This financial year / All time, Apr–Mar FY). Clicking a region opens the page below filtered to it.
- **New page Reports → Leads by Region** (`/reports/leads-by-region`): filters for period (incl. custom dates), domain, region, status, owner (for heads) and search; grand totals; regions as expandable sections with their totals and every lead (status, owner, quotes sent, quote value, won value, link to the lead); **Download CSV**. Filters live in the URL so a view can be shared. Linked from the Reports page.
- Rules (one shared calculation so widget, page headings and row sums always match): a quotation counts once at its latest revised price, in the period it was **first sent**; a lead counts as won by **Won date** with the Won amount; a lead is listed if it was created, quoted or won in the period. Only leads the viewer can already see on the Leads page (same scoping).
- Backend: new `GET /api/leads-by-region/` (`include_leads=false` for the widget) in `app/routers/leads_by_region.py`, rules in `app/region_report.py` (tests `tests/test_region_report.py`). No DB changes.
- Files: `components/dashboard/LeadsByRegionCard.tsx`, `pages/LeadsByRegionPage.tsx`, `pages/dashboards/{SuperAdmin,DomainHead,RegionHead}Dashboard.tsx`, `pages/ReportsPage.tsx`, `App.tsx`, `lib/marketing-api.ts`, `lib/period-ranges.ts`, `lib/region-report.ts`, tests `src/test/{period-ranges,region-report}.test.ts`, `src/test/leads-by-region-ui.test.tsx`; backend `au-marketing-api/app/region_report.py`, `au-marketing-api/app/routers/leads_by_region.py`, `au-marketing-api/app/main.py`

### Rev 24 — 2026-12-02 (v1.5.5) — [Revision]
- Plainer wording on amount boxes in the event page: short names with a small grey hint where it helps, e.g. "Banner cost (₹) · what you paid for the banner", "Transport cost (₹)", "Ticket cost (₹)", "Speaker fee (₹)", "Final bill (₹)", "Number of nights". The old "Earlier travel / hotel amount" boxes are now "Old travel cost / Old hotel cost". Shared `Input` can now show a small hint line. Words only.
- Files: `pages/EventDetailPage.tsx`, `components/ui/Input.tsx`

### Rev 23 — 2026-08-15 (v1.2.9) — [Revision]
- **Won vs Target 6-month trend (per-role, per-month targets)**:
  - Backend: `_get_hierarchical_target_for_scope` now delegates to a new `_get_hierarchical_targets_by_month` that returns a `Dict[(year, month), float]` with the exact same hierarchical logic (domain/region/employee-level monthly-target fallback chains, plus the domain/region pill shortcuts). The two pill helpers were renamed `_sum_target_for_domain`/`_sum_target_for_region` → `_targets_by_month_for_domain`/`_targets_by_month_for_region` (same fallback logic, now keyed by month).
  - `DashboardMonthPoint` gained `target_value: float = 0.0`, and the `/role-summary` 6-month trend now computes a per-month target for the trailing range and attaches it to every point (no extra endpoint).
  - Frontend: `MonthlyTrendChart` overlays a dashed amber `#f59e0b` target line (`dashArray [0,6]`, nulls where the target is 0) over the won-value area, shows a legend when 2 series are present, and was retitled "Won Value vs Target — Last 6 Months" on every dashboard. `target_value?: number` added to the `DashboardMonthPoint` type.
- **Performer of the Month is now on the Employee dashboard too**: the momentum row became `lg:grid-cols-3` with the target hero in `lg:col-span-2` + `PerformerOfMonthCard` (fetched via `getPerformerOfMonth`, non-fatal on error), matching the other three role dashboards exactly.
- **Card padding optimized**: the 5 chart cards (trend, region, status, sources, pipeline) switched content padding from `p-6` to `p-4` (`contentClassName="p-4"`, merged via tailwind-merge) — charts get more room while headers/lists keep their compact `px-5` rows.
- Files: `au-marketing-api/app/routers/dashboard.py`, `lib/marketing-api.ts`, `components/dashboard/MonthlyTrendChart.tsx`, `components/dashboard/RegionBreakdownChart.tsx`, `LeadSourceChart.tsx`, `LeadStatusChart.tsx`, `RevenuePipelineChart.tsx`, `pages/dashboards/EmployeeDashboard.tsx`

### Rev 22 — 2026-08-15 (v1.2.9) — [Revision]
- **Full frontend redesign of the live dashboard** (per request for "improved dashboard layout / card sizes" + general dashboard improvements): every role dashboard now shares one compact, data-dense skeleton.
  - **New building blocks**: `DashboardStatCard` (compact `p-4` KPI tile with a `text-[22px]` value, delta chip against the previous month, 6-point sparkline, click-through route, and an optional `right` slot — used for the won/lost donut), `KpiSparkline` (tiny inline-SVG trend under the value), `WonLostDonut` (two-segment ring showing won vs lost with a conversion % center), `TargetProgressBar` (hero with a `%` chip, progress bar, "N won this month", and days-left + projected end-of-month figure), `PerformerOfMonthCard` (compact top-3 leaderboard with trophy/rank badges).
  - **Layout per role**: 4-card KPI strip → momentum row (target hero + top-3 performer, except Employee which gets a full-width target) → full-width chart grid → full-width lists row (Recent Leads + High Value / Follow-ups Due), moved **below** the charts so the side column no longer squeezes the chart cards small. Chart cards fill their rows evenly (fixed `h-[320px]` chart area). Chart grids per role: Employee = trend + status; Region Head = full-width trend hero + status + sources; Domain Head = 2×2 trend/region/pipeline/status; Super Admin = 2×2 trend/region/sources/status.
  - **`Card` header slimmed globally** (`px-5 py-3.5 min-h-[56px]`, title `text-[15px]`) so every card in the app gets the same compact header; list rows tightened (`px-5` + smaller padding); `RecentLeadsList` gained a "View all leads →" footer.
  - **KPI cards all line up**: the won/lost donut (and any `right` slot) now renders as a right-side sibling of the info column instead of sitting in the label row — the 46px donut was pushing the Conversion card's value ~25px lower than its neighbors. Label rows reserve a fixed `min-h-5` and the subtitle/sparkline row a fixed `h-6`, so every tile has identical internal geometry: values align horizontally and cards stay equal height even when the row wraps to 2×2.
  - **Target hero no longer floats in dead space**: `TargetProgressBar` gained a bordered footer strip (Won this month · Avg/day · Projected with days left) on a `flex-1` fill row, so when it sits beside the taller Performer card (`items-stretch` momentum row) the extra height is absorbed by the stats instead of an empty bottom — the two cards now read as equal partners.
  - **Chart cards are now pixel-identical**: all 5 charts (`MonthlyTrendChart` "Won Value — Last 6 Months", `RegionBreakdownChart` "Leads by Region", `LeadStatusChart` "Leads by Status", `LeadSourceChart` "Lead Sources", `RevenuePipelineChart`) switched their chart area from a percentage-height chain (`h-full min-h-[…]`) to a fixed `h-[320px]`. ApexCharts' `height="100%"` was resolving against an indefinite flex height, so charts rendered at ragged heights inside their cards; a definite pixel height makes every chart card exactly the same size and the 2×2 grid perfectly even (`LeadStatusChart` keeps its internal scroll for many statuses).
  - **Loading state**: the center spinner was replaced with a `DashboardSkeleton` that mirrors the new layout (pulse blocks). Super Admin keeps the preview switcher, and the "Last updated" + refresh control (Rev 20) stays in the toolbar above the dashboard.
  - **A period filter (`DashboardPeriodBar`) was built, then removed in the same pass at the user's request** ("no need of time and date") — the dashboard is always current-month. The `date_from`/`date_to` plumbing added to `useRoleDashboardSummary` and the two head-summary fetches was reverted; `TargetProgressBar` no longer takes a range. The reusable `computePeriodDates` helper went away with the component.
  - **Known limitation**: `monthly_trend` is always the trailing 6 calendar months (backend-hardcoded), so delta chips are only shown on the all-time tiles (leads/orders) where "vs last month" is meaningful.
- Files: `pages/dashboards/RoleDashboardRouter.tsx`, `useRoleDashboardSummary.ts`, `EmployeeDashboard.tsx`, `RegionHeadDashboard.tsx`, `DomainHeadDashboard.tsx`, `SuperAdminDashboard.tsx`, `components/dashboard/DashboardStatCard.tsx`, `KpiSparkline.tsx`, `WonLostDonut.tsx`, `TargetProgressBar.tsx`, `PerformerOfMonthCard.tsx`, `DashboardSkeleton.tsx`, `trendUtils.ts`, `MonthlyTrendChart.tsx`, `RegionBreakdownChart.tsx`, `LeadSourceChart.tsx`, `LeadStatusChart.tsx`, `RevenuePipelineChart.tsx`, `RecentLeadsList.tsx`, `FollowUpsDueList.tsx`, `HighValueLeadsList.tsx`, `components/ui/Card.tsx`

### Rev 21 — 2026-08-15 (v1.2.8) — [Issue]
- **Closed the long-flagged scoping gap**: Head Summary's region breakdown and Performer of the Month were still reading from old territory-based (domain/region membership) scoping instead of the creator-chain scoping the rest of the app moved to — meaning a Domain/Region Head could see broader numbers here than on the actual Leads page. Fixed:
  - `get_head_dashboard_summary` (region breakdown, total leads, won/lost, hot cases) now filters every lead query through `apply_scope_to_lead_query` (same helper `/leads/` and `/role-summary` use), instead of raw `Lead.domain_id.in_(...)` filtering.
  - `get_performer_of_month`'s "who's on my team" list is left as-is (region-assignment-based org structure — a legitimately different, correct question from lead visibility, same concept `_get_reportable_employee_ids_and_role` already uses for the Assigned-To picker). What changed: the **achieved-value calculation** (won leads counted toward each performer's total) now also passes through `apply_scope_to_lead_query`, so a won lead only counts on the leaderboard if the viewer could actually open that specific lead elsewhere in the app.
- Files: `au-marketing-api/app/routers/dashboard.py`

### Rev 20 — 2026-08-15 (v1.2.8) — [Revision]
- **Added a "Last updated" timestamp + manual refresh button** to the dashboard, visible to every role (not just Super Admin's preview switcher row). Updates itself every 30s without a refetch (`just now` → `Xs ago` → `X min ago` → clock time), and the refresh button re-fetches on demand with its own `refreshing` state, independent of the initial page-load spinner.
- Files: `pages/dashboards/useRoleDashboardSummary.ts`, `pages/dashboards/RoleDashboardRouter.tsx`
- **All 5 role-dashboard charts switched from `recharts` to `apexcharts`/`react-apexcharts`** (`MonthlyTrendChart`, `RegionBreakdownChart`, `LeadSourceChart`, `LeadStatusChart`, `RevenuePipelineChart`), per a request for "more modern chart libraries." Same data, same validated color tokens (`chartTokens.ts`'s `CATEGORICAL`/`SEQUENTIAL_BLUE_ORDINAL`/`colorForLabel`), same behavior (scroll-capped `LeadStatusChart`, top-8-limited `LeadSourceChart`) — just a different rendering engine, with gradient fills and smoother interactions.
- **`@tremor/react` was evaluated and rejected, not installed.** It was the other library requested alongside ApexCharts, but its components depend on custom Tailwind theme tokens (`bg-tremor-background-subtle`, `text-tremor-content-emphasis`, etc. — confirmed by grepping its compiled source) that only resolve with Tremor's own `tailwind.config.js` preset. This project runs Tailwind from a CDN with no config file at all (a deliberate, documented setup — see `CLAUDE.md`/`design.md` §0), so Tremor components would have rendered unstyled — no backgrounds, no borders, no rounded corners. Installed, confirmed broken by inspecting source, then uninstalled rather than shipped.
- **`recharts` was not removed** — it's still used by the legacy `pages/DashboardPage.tsx` (unreachable, no route points to it, kept as a safety net per Rev 5's "Not done in this pass" note) and the shared `components/ui/ChartsSection.tsx`, neither of which were in scope here.
- Files: `components/dashboard/MonthlyTrendChart.tsx`, `RegionBreakdownChart.tsx`, `LeadSourceChart.tsx`, `LeadStatusChart.tsx`, `RevenuePipelineChart.tsx`, `package.json`

### Rev 19 — 2026-08-15 (v1.2.8) — [Issue]
- **Fixed the charts-vs-sidebar layout collapsing into 3 visually equal columns, with no hierarchy between primary charts and secondary widgets.** The outer split was 2:1 (charts area : sidebar) via `lg:grid-cols-3` + `lg:col-span-2`, but the charts area was itself split into 2 columns internally — so each individual chart ended up at exactly 1/3 of the page width, identical to the sidebar's 1/3, even though the intent was "wide charts, narrower sidebar." Changed the outer split to 3:1 (`lg:grid-cols-4` + `lg:col-span-3`), so each chart is now 3/8 (37.5%) of the width versus the sidebar's 1/4 (25%) — charts read as clearly primary, sidebar as clearly secondary.
- Files: `pages/dashboards/SuperAdminDashboard.tsx`, `DomainHeadDashboard.tsx`, `RegionHeadDashboard.tsx`, `EmployeeDashboard.tsx`
- **Fixed a visible empty gap on Super Admin and Domain Head dashboards**, where "Leads by Status" sat alone in its own row with a blank space beside it. Root cause: Rev 15 made `MonthlyTrendChart` a forced full-width "hero" above the 2-per-row chart grid — fine when the *remaining* chart count is even (Region Head: 2 left over, pairs cleanly), but Super Admin and Domain Head each have exactly 4 charts total, so pulling one out as a hero left 3 remaining (an odd number) — always guaranteed to leave the last one alone in a half-empty row. Fix: for these two dashboards specifically, `MonthlyTrendChart` is no longer special-cased — all 4 charts sit as plain, equal grid items, filling a clean 2×2 with no gap. Region Head (3 charts total) and Employee (2 charts total) already had the right chart count for their respective treatments and are unaffected.
- Files: `pages/dashboards/SuperAdminDashboard.tsx`, `DomainHeadDashboard.tsx`
- **Fixed the real cause of "High Value Leads"/"Recent Leads" still looking huge after Rev 16's height cap**: the cap worked (content itself was correctly capped with a scrollbar), but the outer 2-column grid (`lg:grid-cols-3`, charts column + sidebar column) had no `items-start`, so CSS Grid's default `align-items: stretch` forced the shorter sidebar column to stretch to match the taller charts column's height — and since every `Card` is hardcoded `h-full`, each sidebar card (including the now height-capped ones) inflated to fill that stretched space with visible empty white area below its content, inside the card's own border. Added `items-start` to that grid on all 4 dashboards, so each card in the sidebar only takes its own natural (capped) height.
- Files: `pages/dashboards/SuperAdminDashboard.tsx`, `DomainHeadDashboard.tsx`, `RegionHeadDashboard.tsx`, `EmployeeDashboard.tsx`

### Rev 16 — 2026-08-14 (v1.2.8) — [Revision]
- **Capped the 3 unbounded list widgets** (`RecentLeadsList`, `HighValueLeadsList`, `FollowUpsDueList`) at 320px with a scrollbar, instead of growing one row per item forever — per feedback that High Value Leads / Recent Leads specifically were too tall.
- **Correction to Rev 15**: that revision's `LeadStatusChart` cap used the `Card` component's `maxHeight` prop, which forces its scrollbar hidden (`scrollbar-hide` — checked via `git grep`, this exact prop is used nowhere else in the app with a real cap, so it had never been visibly exercised before). Since a hidden scrollbar gives no visual hint there's more to scroll, all 4 of these capped widgets instead wrap their own inner content in `max-h-[…] overflow-y-auto` directly (bypassing `Card`'s `maxHeight` prop entirely), which inherits the app's existing default visible thin scrollbar styling (`index.html`'s global `::-webkit-scrollbar` rules) instead of hiding it.
- Files: `components/dashboard/RecentLeadsList.tsx`, `HighValueLeadsList.tsx`, `FollowUpsDueList.tsx`, `LeadStatusChart.tsx`

### Rev 15 — 2026-08-14 (v1.2.8) — [Revision]
- **Reverses Rev 13/14's KPI-row placement**: "Monthly Target" and "Performer of the Month" pulled back out of the top stat-card row (which was getting cramped at 5-6 columns) into their own dedicated 2-column row directly below it — still full stat-card width/prominence, just not squeezed in alongside the 4 KPI cards. Per feedback: "move them below the KPI card... follow a good layout."
- **Charts no longer stack one after another in a single narrow column.** All 4 dashboards' main content area now grids charts 2-per-row (`MonthlyTrendChart` stays full-width as the lead chart, the rest pair up beside each other) instead of every chart stacking vertically in the `lg:col-span-2` column — this was the real cause of "every card is long vertically": not any one chart being unusually tall, but 3-4 charts stacked one after another in a column only 2/3 the page width, making the whole page require a lot of scrolling even though individual charts weren't extreme.
- **Flagged the one genuinely unbounded chart** (`LeadStatusChart`, height grows with how many distinct lead statuses exist, no cap) — capped in this revision; see Rev 16 for a correction to how.
- Files: `pages/dashboards/SuperAdminDashboard.tsx`, `DomainHeadDashboard.tsx`, `RegionHeadDashboard.tsx`, `EmployeeDashboard.tsx`, `components/dashboard/LeadStatusChart.tsx`

### Rev 14 — 2026-08-14 (v1.2.8) — [Revision]
- **Same treatment as Rev 13, now for "Performer of the Month"**: moved out of the sidebar into the top KPI row on the 3 dashboards that have it (Super Admin, Domain Head, Region Head — Employee dashboard doesn't show this widget at all, so it's unaffected and stays at 5 columns). Row is now 6 equal-width cards (`lg:grid-cols-6`) on those three. Same underlying issue as Target Progress: `PerformerOfMonthCard` already had identical KPI-tile styling to `DashboardStatCard` (from Rev 8) — sidebar placement alone made it read as smaller.
- Files: `pages/dashboards/SuperAdminDashboard.tsx`, `DomainHeadDashboard.tsx`, `RegionHeadDashboard.tsx`

### Rev 13 — 2026-08-14 (v1.2.8) — [Revision]
- **Reverses part of Rev 12**: "Monthly Target" moved back out of the sidebar and into the top KPI stat-card row, on all 4 dashboards — now a 5th equal-width card alongside the 4 stat cards (`lg:grid-cols-4` → `lg:grid-cols-5`), rather than sitting in the narrower 1/3-width sidebar column. Per feedback that it should be "as big as the KPI card": the card's own styling (`TargetProgressBar`) already matched `DashboardStatCard` exactly (same padding/font sizes, from Rev 8), but its sidebar placement made it noticeably narrower/less prominent than the top-row cards despite identical component styling — this was a container-width issue, not a component-styling one.
- Files: `pages/dashboards/SuperAdminDashboard.tsx`, `DomainHeadDashboard.tsx`, `RegionHeadDashboard.tsx`, `EmployeeDashboard.tsx`

### Rev 12 — 2026-08-14 (v1.2.8) — [Revision]
- **Reworked all 4 dashboards from one long vertical stack of equal-weight sections into an asymmetric 2-column layout**, per feedback that it "looks like a page filled with cards" rather than a dashboard. KPI stat-card row stays as the hero strip at top (unchanged); everything below it now splits into a wider main column (`lg:col-span-2`) holding the primary trend/breakdown charts, and a narrower side column holding the smaller widgets (Target Progress, Performer of the Month, Recent Leads, Follow-ups Due, High Value Leads). Employee dashboard's Target Progress bar was also pulled out of the KPI row (previously a 5th grid item alongside the 4 stat cards) into the side column, matching the other 3 dashboards' pattern.
- Files: `pages/dashboards/SuperAdminDashboard.tsx`, `DomainHeadDashboard.tsx`, `RegionHeadDashboard.tsx`, `EmployeeDashboard.tsx`

### Rev 11 — 2026-08-14 (v1.2.8) — [Revision]
- **Flipped `DASHBOARD_LIVE` to `true`** in `RoleDashboardRouter.tsx` — the 4 role dashboards (Super Admin, Domain Head, Region Head, Employee) are now live for everyone instead of showing the "in development" placeholder.
- **Known caveat, not fixed in this revision**: Head Summary's region breakdown and Performer of the Month (both surfaced on the dashboards) still read from their original endpoints, which remain on the old territory-based scope rather than the creator-chain scoping the rest of the app now uses (see Rev 5's "Not done in this pass" note) — those two widgets can show broader data than a Domain/Region Head sees elsewhere in the app until migrated separately.
- Files: `pages/dashboards/RoleDashboardRouter.tsx`

### Rev 10 — 2026-08-14 (v1.2.8)
- **Gated the new role dashboards behind a `DASHBOARD_LIVE` flag** in `RoleDashboardRouter.tsx`, currently `false`. These files are being pushed ahead of the feature being finished (separately from the urgent scope/domains fixes going out in the same push), so every user — including Super Admin — now sees a plain "Dashboard is in development" screen instead of the half-built dashboards. No API call is made while gated. Flip the one flag to `true` when it's actually ready to launch.
- Files: `pages/dashboards/RoleDashboardRouter.tsx`

### Rev 9 — 2026-08-14 (v1.2.8)
- **High Value Leads now also counts quotation value, not just the lead's own Potential Value field.** A lead with a low/empty Potential Value but a quotation attached worth over ₹50L now correctly shows up — previously it only checked `Lead.potential_value`, so a real high-value deal could be invisible to this widget if the big number only ever got entered as a quotation rather than the lead's potential value field. Each entry now shows which figure qualified it ("Potential value" vs "From quotation"). Verified: a lead with only a big potential_value, a lead with only a big quotation, and a lead with neither — each behaves correctly.
- Files: `au-marketing-api/app/routers/dashboard.py`, `lib/marketing-api.ts`, `components/dashboard/HighValueLeadsList.tsx`

### Rev 8 — 2026-08-14 (v1.2.8)
- **Monthly Target Progress & Performer of the Month → compact KPI-tile style**, matching the small stat cards (label, big value, subtitle, icon) instead of taller standalone cards. Performer of the Month now shows just the #1 performer as the headline (name, value, won count) rather than a 5-row list — trades the runner-up detail for a card that actually reads as a KPI at a glance. Both moved out of the large chart rows into the compact card rows alongside the other stat tiles on all 4 dashboards.
- Files: `components/dashboard/TargetProgressBar.tsx`, `PerformerOfMonthCard.tsx`, `pages/dashboards/*.tsx`

### Rev 7 — 2026-08-14 (v1.2.8)
- **Redid all dashboard chart visuals against the `dataviz` skill's method instead of ad-hoc styling** — the previous colors/marks weren't run through any real validation. New shared `components/dashboard/chartTokens.ts`: a validated categorical palette (this app's own brand blue as slot 1, `node scripts/validate_palette.js` confirms it still passes CVD/contrast checks with the reference order's other 7 hues), a color-by-entity hash so a status/source keeps the same color regardless of row order, and shared chrome tokens (solid hairline gridlines, muted axis text) replacing the previous dashed grids and ad-hoc grays.
- **LeadStatusChart & LeadSourceChart**: pie donuts → horizontal bar charts. A donut with 7+ slices (a real lead-status pipeline easily has that many) is a known anti-pattern for comparing values — a ranked bar with a direct count label at the tip reads faster and scales past 6 categories cleanly.
- **RevenuePipelineChart**: was 3 unrelated hues (green/blue/gray) for Pipeline/Committed/Achieved — recognized this is actually a funnel (Pipeline ⊇ Committed ⊇ Achieved), not nominal categories, so switched to one hue light→dark (validated with `--ordinal`), which is what an ordered sequence should use.
- **RegionBreakdownChart**: Won/Lost now use the fixed status palette (good/critical) instead of generic categorical colors, since they're a status pairing, not arbitrary series identity; added the 2px surface-color gap between the stacked segments instead of them touching directly.
- Removed `tabular-nums` from the large stat-card and target-progress numbers (equal-width digits make a big standalone number look loose at display size — reserved for table/axis columns instead, where it's still correct).
- Files: `components/dashboard/chartTokens.ts` (new), `components/dashboard/LeadStatusChart.tsx`, `LeadSourceChart.tsx`, `RevenuePipelineChart.tsx`, `RegionBreakdownChart.tsx`, `MonthlyTrendChart.tsx`, `DashboardStatCard.tsx`, `TargetProgressBar.tsx`

### Rev 6 — 2026-08-14 (v1.2.8)
- **Super Admin dashboard switcher**: a segmented control (Super Admin / Domain Head / Region Head / Employee) lets Super Admin instantly preview any of the 4 dashboard layouts without logging in as another user. Clearly labeled as a layout preview using their own org-wide data — not that role's actual scoped numbers (true "view as" impersonation would need separate auth work).
- **Closed the gap against the original per-role dashboard spec** (`scripts/seed_demo_data.py`'s `seed_dashboards()`, the widget lists originally envisioned for each role before the dynamic system existed). Added to the new `role-summary` endpoint and wired into the relevant dashboards: Conversion Rate (all roles), Revenue Pipeline — Achieved/Committed/Pipeline 3-bucket view (Domain Head), Avg Open Lead Age (Domain Head), Hot Leads count (all roles), Follow-ups Due "Act Now" list (Employee, Region Head), Lead Source breakdown (Region Head, Super Admin), High Value Leads >₹50L (Super Admin). Skipped two items from the original spec as noted bugs: a duplicated "Lead Sources" widget and a "Conversion Trend" chart that was actually mislabeled domestic-vs-export volume.
- Still deferred: stage-grouped (not just status) lead breakdown, Active Deals (negotiation-stage) table, quotation revision stats, follow-up activity cadence chart, target burn-up, Top Won Customers, Region Performance (achieved vs. potential).
- New shared components: `RevenuePipelineChart`, `FollowUpsDueList`, `LeadSourceChart`, `HighValueLeadsList`.
- Files: `au-marketing-api/app/routers/dashboard.py`, `lib/marketing-api.ts`, `pages/dashboards/*`, `components/dashboard/*`

### Rev 5 — 2026-08-14 (v1.2.8)
- **Replaced the customizable dashboard with 4 hardcoded, role-specific dashboards** — Employee, Region Head, Domain Head, Super Admin — each its own file, no more Add Widget / drag-drop / custom SQL / multiple saved dashboards. The `/` route now renders `RoleDashboardRouter`, which fetches one data payload and picks the right dashboard by role.
- **New backend endpoint `GET /dashboard/role-summary`** is the single data source for all 4: leads/orders/contacts/customers figures are computed using the *same creator-chain scoping* as the Leads/Orders/Contacts/Customers pages (`apply_scope_to_lead_query`/`apply_scope_to_order_query`/`apply_scope_to_contact_customer_query`), so a Region Head's dashboard numbers now always match what they can actually open on those pages — no more mismatch. Monthly target still uses the existing domain/region administrative lookup (targets aren't "created by" records, so the creator-chain reversal doesn't apply there). Verified against a mock org chart + sample leads/orders/contacts (creator-chain totals, status breakdown, monthly trend, recent leads all matched expected values exactly).
- New shared chart components in `components/dashboard/` (stat cards, target progress bar, lead-status pie chart, monthly trend area chart, recent leads list, performer-of-month card, region breakdown bar chart) built on `recharts`, reused across all 4 dashboards.
- **Not done in this pass**: the old dynamic `DashboardPage.tsx` and its backend (`saved_dashboards.py`'s widget/custom-SQL machinery, `SavedDashboard`/`SavedDashboardAssignment` tables) are now unreachable (no route points to them) but not yet deleted — kept as a safety net until the new dashboards are confirmed working in production. Head Summary's region breakdown and Performer of the Month still read from their original endpoints, which remain on the *old* territory-based scope (not yet migrated to creator-chain) — a known follow-up. Audit Log widget deferred entirely.
- Files: `au-marketing-api/app/routers/dashboard.py`, `lib/marketing-api.ts`, `App.tsx`, `components/dashboard/*` (new), `pages/dashboards/*` (new)

### Rev 4 — 2026-08-14 (v1.2.8)
- **Prep step for the planned hardcoded-dashboard rebuild**: extracted the SQL-template scoping helpers (`_scope_context`, `_compile_sql_template`, `_run_sql_query`, `_validate_sql`, `_normalize_date_range` — the mechanism that fills `{{employee_id}}`/`{{domain_id}}`/etc. placeholders into saved SQL with the current viewer's scope before running it) out of `saved_dashboards.py` into a new standalone `sql_template_utils.py`. Report Templates was importing these directly from the dashboard router's internals; now both import from the same independent module, so the planned removal of the dynamic dashboard's custom-SQL system won't take Report Templates down with it. Pure refactor — no behavior change, verified by re-running the import chain (`app.main`) cleanly.
- Files: `au-marketing-api/app/sql_template_utils.py` (new), `au-marketing-api/app/routers/saved_dashboards.py`, `au-marketing-api/app/routers/report_templates.py`

### Rev 3 — 2026-08-10 (v1.2.5)
- **Role-scoped stats & widgets**: Leads/Contacts/Customers summary cards now state the scope ("In my scope" / "Domestic scope") instead of "Total in system"; leadership-only widgets (head summary, leads by region, quotation-submitted chart) and the audit-log widget are hidden from roles that can't view that data.
- **Performer of the Month** now ranks only people in your own scope (domain head → their domains; region head/employee → their regions) instead of company-wide.
- Files: `pages/DashboardPage.tsx`, `pages/DomainsPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/dashboard.py`

### Rev 2 — 2026-08-04 (v1.2.1)
- **Top Performer month-to-date window**: `performer-of-month`'s date filter now runs through `end = now` instead of start-of-next-month (same result, now explicitly correct).
- Files: `au-marketing-api/app/routers/dashboard.py`

### Rev 1 — 2026-08-03 (v1.2.0)
- **Top Performer ranking fixes**: ties broken by achievement % → won count → achieved value → name (previously arbitrary); a "performer" with zero won deals is no longer shown.
- Files: `au-marketing-api/app/routers/dashboard.py`

---

## Who's Online / Presence

### Rev 7 — 2026-12-30 (v1.6.7) — [Revision]
- **Old polling removed from the server**: `POST /api/presence/ping`, `GET /api/presence/active` and `WS /api/presence/ws?token=` are gone, with the code that served them. Tabs still open on the previous version must be refreshed after the deploy. The 25-second "still here" message stays; it goes over the open WebSocket and is how the server knows who left.
- Files: `au-marketing-api/app/routers/presence.py`, `au-marketing-api/nginx.conf`, `docs/PROJECT_OVERVIEW.md`, `docs/api/*`

### Rev 6 — 2026-12-30 (v1.6.7) — [Revision]
- **Socket Test page** (`/socket-test`, HRMS super admins only), opened from a new **Test connection** button on Live Activity. Connect, Send ping, Get online list, Disconnect, Clear log, with each step written in plain words, so an old API (404 on the ticket), nginx blocking WebSockets and a missing permission can be told apart.
- The live socket answers `{"type": "ping"}` with `{"type": "pong"}`.
- Files: `pages/SocketTestPage.tsx` (new), `App.tsx`, `pages/LiveActivityPage.tsx`, `lib/presence-socket.ts`, `lib/presence-utils.ts`, `au-marketing-api/app/routers/presence.py`, `au-marketing-api/tests/test_presence_live.py`, `src/test/socket-test.test.tsx` (new)

### Rev 5 — 2026-12-30 (v1.6.7) — [Revision]
- **Works over one WebSocket per tab, same way as HRMS** (`HRMS-ady.edit/docs/LIVE_PRESENCE.md`). The tab reports what its user is doing and receives the list over the same connection. It reports when something changes and every 25 s as "still here". Before, reporting was a normal request every 30 s.
- **Login token is no longer in the socket address.** The tab first gets a 60-second, single-use ticket (`POST /api/presence/ws-ticket`) and sends it as a WebSocket sub-protocol to `WS /api/presence/live`.
- **The 15-second REST backup is removed** (as in HRMS): the panel and Live Activity show "Reconnecting…", keep the last list and retry after 1, 2, 4 … up to 30 s. If a network blocks WebSockets, Who's Online does not work there; the rest of the app does.
- **Shows what people save and which popup is open**: "Created lead Acme Corp" (for 60 s, then the page name returns), "Creating a contact". Names are shown only for leads, contacts, customers, organizations and events; everything else has no detail ("Updated an order", "Updated a DSR"). Amounts are never sent. Only addresses listed in `lib/activity.ts` are announced, so a new save endpoint needs a line there to show up.
- The page address is sent without its query string (it could carry search text).
- **nginx**: `/api/presence/live` needs the Upgrade headers, added to `au-marketing-api/nginx.conf`. Deploy nginx and the backend before the frontend.
- No Redis: people and tickets are kept in memory, so the API must stay on one process.
- Old `/ping`, `/active` and `/ws?token=` were kept at first and removed in Rev 7.
- Files: `lib/presence-socket.ts` (new), `lib/activity.ts` (new), `hooks/usePresence.ts`, `hooks/usePresenceFeed.ts`, `lib/presence-label-store.ts`, `lib/presence-utils.ts`, `lib/api.ts`, `lib/hrms-rbac.ts`, `lib/marketing-api.ts`, `components/ui/Modal.tsx`, `components/ui/PresencePanel.tsx`, `pages/LiveActivityPage.tsx`, `au-marketing-api/app/routers/presence.py`, `au-marketing-api/app/presence.py`, `au-marketing-api/nginx.conf`; tests `src/test/activity.test.ts`, `src/test/presence.test.tsx`, `src/test/presence-status.test.tsx`, `au-marketing-api/tests/test_presence_live.py`

### Rev 4 — 2026-10-21 (v1.4.9) — [Revision]
- **Active / Idle / Away status.** Each heartbeat now also says how long ago the person last used the screen (mouse, keys, scroll, touch, or coming back to the tab; moving to another screen counts). The server turns that into a status: **active** (used it in the last 3 min), **idle** (3–15 min), **away** (tab open but unattended for over 15 min). Dots: green / amber / grey; away cards are dimmed; text says "Active now", "Idle 7m", "Away 1h". Lists are sorted active → idle → away, and both the side panel and the Live Activity page show "N active · N idle · N away". Coming back after 3+ idle minutes pings at once so the dot turns green immediately. An older server that sends no status is treated as active.
- **Two tabs / devices of one person no longer flip.** `mark_presence` keeps the page and record label of whichever tab was used most recently (and the latest activity time), instead of letting the last ping win.
- Backend: `app/presence.py` (`last_active_at`, `status_for`, thresholds `ACTIVE_IDLE_SECONDS=180`, `AWAY_AFTER_SECONDS=900`), `POST /api/presence/ping` takes `idle_seconds` (0–86400, default 0 so old clients still work); the live feed carries `idle_seconds` and `status`. Frontend: `hooks/usePresence.ts`, `lib/presence-utils.ts` (`presenceStatus`, `presenceCounts`), `lib/marketing-api.ts`, `components/ui/PresencePanel.tsx`, `pages/LiveActivityPage.tsx`. Tests: `tests/test_presence.py`, `src/test/presence-status.test.tsx`. Checked both views in a throwaway preview page.
- Still not done: the "X is also editing this lead" warning, role/region on cards with search, a recently-active list.
- Files: see above

### Rev 3 — 2026-10-21 (v1.4.9) — [Revision]
- **Live Activity page no longer asks the server every 5 seconds.** The live-connection logic that lived inside the side panel moved into a shared hook (`hooks/usePresenceFeed.ts`) used by both the Who's Online panel and the Live Activity page: the server pushes the list over the WebSocket whenever it changes; only if the socket cannot connect does it check over REST every 15 seconds while retrying the socket in the background (same behaviour the panel already had). The panel still stays disconnected while closed.
- **Readable page names for every screen.** `presencePageLabel` now covers every route in `App.tsx` (Contacts, Customers, Organizations, My To-Do, DSR, Daily Service Reports, Events pages, report pages, all Service screens, Roles, Support, …) instead of falling back to the raw address; an unknown screen shows "On the app" and the query string is never shown. A test walks the routes in `App.tsx` so a new route without a name fails the suite.
- Not done (discussed): Active / Idle / Away status, "X is also editing this lead" warning, role/region on cards and search, a recently-active list. The record-name visibility is left as is because viewing Who's Online already needs the HRMS `presence.view_users` permission.
- Files: `hooks/usePresenceFeed.ts` (new), `components/ui/PresencePanel.tsx`, `pages/LiveActivityPage.tsx`, `lib/presence-utils.ts`, `src/test/presence.test.tsx`

### Rev 2 — 2026-08-04 (v1.2.1)
- **Reconnecting WebSocket**: presence panel socket auto-reconnects with exponential backoff (1s→2s→4s→15s cap + jitter); 15s REST polling fallback keeps the panel live while reconnecting.
- **Record labels**: panel + Live Activity now show which record someone's viewing ("Editing Lead — Acme Corp") via new `lib/presence-label-store.ts`; backend `POST /api/presence/ping` accepts an optional `label`.
- Files: `components/ui/PresencePanel.tsx`, `pages/LiveActivityPage.tsx`, `pages/LeadFormPage.tsx`, `hooks/usePresence.ts`, `lib/presence-label-store.ts`, `lib/presence-utils.ts`, `lib/marketing-api.ts`, `au-marketing-api/app/presence.py`, `au-marketing-api/app/routers/presence.py`

### Rev 1 — 2026-08-03 (v1.2.0)
- **Live presence panel** added: who's online with page categories; **fixed `NameError: name 'user' is not defined`** on employee/region assignment endpoints (region assignment, update, remove, delete region) — `log_action(current_user=user, ...)` referenced a stale variable, now `current_user=user_info`.
- Files: `components/ui/PresencePanel.tsx`, `pages/LiveActivityPage.tsx`, `hooks/usePresence.ts`, `lib/presence-utils.ts`, `App.tsx`, `components/ui/Navbar.tsx`, `components/layout/DashboardLayout.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/regions.py`, `au-marketing-api/app/routers/employees.py`

---

## Regions, Domains & Employee Sync

### Rev 6 — 2026-12-30 (v1.6.7) — [Revision]
- **Inactive in HRMS = out of Marketing's domains and regions.** HRMS sends `POST /api/hrms/webhook` (`{"event": "employee.status", ...}`, header `X-HRMS-Secret`) when someone's active state changes. They leave every region and any head/coordinator place, which becomes empty. Leads, orders and quotations are not touched. Active again: nothing is put back, an admin adds them.
- **Audit log:** one line per person, by "HRMS", with every place they had and why they were removed.
- **Bell notification** for HRMS super admins and `marketing.admin` holders only: "Rohan Gujarathi was removed from Marketing", with the places they had; a click opens Domains. HRMS's message has no login to look up admins with, so one notice is stored (`user_employee_id = 0`) and each admin gets their own copy when their bell loads (last 30 days). In-app only, no browser push. Not sent for removals made with Sync employees.
- **Their leads stay visible to the people above them.** The ended assignments are marked `sort_order = -1` (`LEFT_COMPANY`), which `scope.py` still counts; no migration. A normal manual removal works as before (the region head stops seeing that person's leads).
- **Settings > Sync employees** also lists people who are inactive in HRMS but still have a place here, and removes them after a confirm. Covers people made inactive earlier and missed messages. HRMS is asked again before removing; if it does not answer, nobody is removed.
- **Settings > HRMS Connection tab** (HRMS super admin only): copy our webhook address into HRMS, paste the secret key HRMS made, then check that its test message arrived. Nothing in `.env`. Only a SHA-256 of the key is kept, in its own `marketing_settings` row (id 2, because row 1 is readable by every logged-in user), so no migration. Saving and disconnecting are in the audit log, without the key. Unknown events are accepted and ignored, so HRMS can add new ones.
- **Domains page** remembers which domains and regions are closed after a refresh, in that browser only.
- Files: `au-marketing-api/app/former_employees.py`, `au-marketing-api/app/routers/hrms_events.py`, `au-marketing-api/app/routers/notifications.py`, `au-marketing-api/app/routers/employees.py`, `au-marketing-api/app/scope.py`, `au-marketing-api/app/main.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/tests/test_former_employees.py`, `components/settings/HrmsConnectionSetting.tsx`, `src/test/hrms-connection.test.tsx`, `components/befui/hierarchy.tsx`, `pages/DomainsPage.tsx`, `pages/SettingsPage.tsx`, `lib/marketing-api.ts`, `src/test/hierarchy-remembers.test.tsx`; HRMS: `employees/marketing_events.py`, `employees/signals.py`

### Rev 5 — 2026-12-30 (v1.6.7) — [Revision]
- The "Remove from region" popup names the person and the region ("Remove **Rohan Gujarathi** from **W2**?"), on the Domains page and on the region's edit page.
- Files: `pages/DomainsPage.tsx`, `pages/RegionFormPage.tsx`

### Rev 4 — 2026-08-14 (v1.2.8)
- **Fixed "name 'user' is not defined" crash on create/update/delete Domain** — a pre-existing typo (unrelated to this session's scoping work): the audit-log call referenced an undefined `user` variable instead of the endpoint's actual dependency parameter, `user_info`. This blocked assigning a Domain Head/Coordinator entirely, since the update always crashed before saving. Also fixed the same exact typo in `series.py` (numbering series create/update/delete), found doing a full sweep of every router for the same pattern — no other files affected.
- Files: `au-marketing-api/app/routers/domains.py`, `au-marketing-api/app/routers/series.py`

### Rev 3 — 2026-08-10 (v1.2.5)
- **Database role-value fix**: database was missing the "coordinator" enum value the app already uses (could break lead/event saves) — values patched, with a safe one-time patch script (`scripts/patch_enum_values.py` + `.server-operator/patch_enum_values.serop`).
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/routers/regions.py`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/scripts/patch_enum_values.py`

### Rev 2 — 2026-08-09 (v1.2.4)
- **Employee sync**: employees who only appear as a lead's owner/creator (no region assignment of their own) now get real names in assignee filters — sync now covers lead owners/creators.
- **Deletion blocked by removed employees**: removing an employee from a region (or replacing a domain head/coordinator) now fully detaches them so regions/domains can be deleted; previously a hidden link remained.
- **Multiple coordinators**: regions can now have more than one Coordinator (same region-wide access); Edit Region shows everyone assigned (Head/Coordinators/Supervisors/Employees) with add/remove; a region with assigned staff can't be deleted until they're removed.
- Files: `au-marketing-api/app/routers/employees.py`, `au-marketing-api/app/routers/regions.py`, `au-marketing-api/app/routers/domains.py`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/models.py`, `au-marketing-api/app/scope.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/reports.py`, `au-marketing-api/app/routers/saved_dashboards.py`, `au-marketing-api/app/routers/report_templates.py`, `au-marketing-api/app/routers/dashboard.py`, `au-marketing-api/app/routers/auth.py`, `au-marketing-api/migrations/env.py`, `au-marketing-api/requirements.txt`

### Rev 1 — 2026-08-03 (v1.2.0)
- **Region → Employee Assignment `NameError` fix** (see Who's Online rev 1 for the same shared fix): assign/update/remove/delete region endpoints crashed with `NameError: name 'user' is not defined`.
- Files: `au-marketing-api/app/routers/regions.py`

---

## Quotations Page (list & filters)

### Rev 3 — 2026-11-17 (v1.5.2) — [Revision]
- **Filter quotations by numbering series straight from the main bar.** The Series dropdown moved out of the "Filters" popup (one extra click, mixed in with Industry/Domain/Region/dates) to a visible **Series** box next to Search. It now lists only the series the visible quotations actually use (`quote_series_codes` from `GET /api/quotations/filter-options`) with their names ("AP Quote N (quote_ap_n)"), instead of every active series in the system (which included job-number and work-order series that can never match a quotation; Rev 1 had deliberately listed all). Choosing one narrows the list and goes back to page 1. It is no longer in the Filters button's count or the popup's Reset, but is covered by "Clear filters". The popup's Industry box now uses the full width.
- **The Filters popup is compact and uses a befui-style dropdown.** The popup went from 420 px wide (20 px padding, 40 px boxes, wide gaps) to 320 px (12 px padding, 36 px boxes, tighter gaps, smaller section labels); Date range, Industry, and (admin) Domain/Region stay. Series (main bar), Industry, Domain and Region now use a new `Combobox` (`components/ui/Combobox.tsx`): a searchable dropdown with a tick on the chosen option and an optional description line, following befui's `combobox`, built on this project's existing `command` + `popover` (no new package; befui's own colour classes don't exist here, so slate/blue classes are used). The search box only shows when a list has more than 7 options. `FilterPopover` now treats clicks inside the Combobox list as inside the popup (`[data-marketing-combobox-dropdown]`), otherwise picking an option would close the popup. Other pages keep the old `Select` for now.
- Checked: type check and all 118 frontend tests pass. **Not yet seen on screen** (the app was logged out when this was written), so spacing, the popup's height and the dropdown inside the popup still need a visual check.
- Files: `pages/EnquiryQuotationsPage.tsx`, `components/ui/Combobox.tsx`, `components/ui/FilterPopover.tsx`

### Rev 2 — 2026-08-05 (v1.2.2)
- **Filters panel fixes**: fixed bottom-right corner rendering as a sharp edge (fractional-position rounding); panel enlarged (300px → 420px, larger inputs) and nudged right.
- Files: `pages/EnquiryQuotationsPage.tsx`, `components/ui/FilterPopover.tsx`

### Rev 1 — 2026-08-04 (v1.2.1)
- **Pagination**: quotations table now pages (page/page-size controls) instead of loading every row at once.
- **Admin-gated filters**: Domain/Region filters now require `marketing.admin` on frontend and backend (was a raw `is_superuser` check); Series dropdown lists all active series system-wide; fixed clipped series dropdown list.
- **Response-shape guard**: page degrades gracefully if backend hasn't picked up the paginated envelope yet.
- Files: `pages/EnquiryQuotationsPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/quotations.py`

---

## DSR (Daily Status Reports)

### Rev 1 — 2026-08-13 (v1.2.7)
- **Enquiry logs at a glance**: the Leads and Orders logs now render as full-width table-style rows (cards stacked, not side-by-side); lead rows show potential value, expected closing date, enquiry source ("Through"), and assignee; order rows show assignee and expected delivery date. Clicking a row opens that lead/order.
- **View another employee's logs**: users with `marketing.admin` get an Employee dropdown to view that person's DSR tasks, leads, and orders for the selected period (leads/orders filtered via `assigned_to`, DSR via the HRMS `username` param).
- Files: `pages/DSRPage.tsx`

---

## Audit Log

### Rev 8 — 2026-12-11 (v1.5.8) — [Revision]
- **Audit entry when a quote number is typed by hand.** Whenever someone types a quote number instead of generating it from a series, the audit log gets an extra amber "MANUAL QUOTE" entry (type Quotation) saying who, when, which number, which lead and where it was typed (lead creation, lead edit with old → new number, quote-number-only row, or typed with a quotation upload). Generated numbers are not logged. Search "typed manually" or filter Action = manual quote to find them. No database change.
- Files: `au-marketing-api/app/routers/leads.py`, `components/audit/AuditLogsPanel.tsx`

### Rev 9 — 2026-12-11 (v1.5.8) — [Revision]
- **Audit Logs: faster on a big log + befui look.** Speed: indexes on date, type, action and lead id (model change — run `alembic --autogenerate` then `upgrade head`), and the filter dropdown choices are cached 5 minutes (a brand-new action may take up to 5 minutes to appear in the Action dropdown). Look: befui selects with icons, befui buttons, soft-tinted action/type badges (manual quote = amber), blue avatar chip, calmer empty state. Layout unchanged.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/routers/audit_logs.py`, `components/audit/AuditLogsPanel.tsx`

### Rev 12 — 2026-12-11 (v1.5.8) — [Revision]
- **Settings changes now say what changed in the Audit Log.** Saving Settings → Visibility used to log only "Updated visibility configurations to version 7". It now lists every difference, e.g. "global rules > employee > can see past: off → on", "Past-quarter access Q3-FY26: added Amit Rao", "…: removed Priya Shah", plus quarters added or removed. Only the log text changed; saving behaves as before.
- Files: `au-marketing-api/app/routers/settings.py`

### Rev 11 — 2026-12-11 (v1.5.8) — [Revision]
- **Logins, logouts, failed logins, downloads and lead opens are now in the Audit Log.** HRMS handles the real sign-in, so the app now tells the Marketing API after every sign-in (password or Intranet portal), before every logout, and after every failed sign-in; the log shows who, when, from which address and browser. Failed logins are reported by the browser (HRMS keeps the real record) and limited to 10 per minute per address so the route cannot be used to flood the log. New: file downloads from leads and orders (event files were already logged), and "Opened lead" (once per person per lead per 30 minutes, so refreshes don't flood it). Not logged: expired sessions (the app can't prove who it was).
- Record type in Log Details is a soft grey befui tag with a small icon per record type (target for lead, person for contact, box for order, …), same width on every row so names line up.
- **Audit Logs screen:** Action column shows an icon and a past-tense word (Created, Edited, Deleted, Downloaded, Opened, Logged in, Failed login…); Log Details no longer repeats the action ("Created Lead: X (Number: n/a)" now shows just "Number: n/a" under the lead's name); the Action filter uses the same words.
- Files: `au-marketing-api/app/routers/auth.py`, `leads.py`, `orders.py`, `app/audit_utils.py`, `store/slices/authSlice.ts`, `components/audit/AuditLogsPanel.tsx`, `lib/audit-details.ts`

### Rev 10 — 2026-12-11 (v1.5.8) — [Revision]
- **More things are now in the audit log (everything except the Service module).** Added entries for: report templates (create, edit with what changed, delete, assign, remove assignment — type "report template"), the price book "fill from events" button, deleting your own unplanned visit in the OD plan (type "od plan"), and notification settings (changing your reminder times, adding or removing a push-notification device — type "notification"). Deliberately not logged: marking notifications read and presence pings (hundreds a day, no business value). Service-module actions are not logged yet, by request.
- Files: `au-marketing-api/app/routers/report_templates.py`, `price_book.py`, `reports.py`, `notifications.py`

### Rev 7 — 2026-11-17 (v1.5.2) — [Revision]
- **Audit Logs: fewer filter controls.** From, To, Today, 7 days and 30 days (five controls that all did the same job) became **one Date box**: Any time / Today / Last 7 days / Last 30 days / Pick dates (the From and To boxes appear only when you pick "Pick dates"). The filter row is now search + Date + Type + Action + User + Clear, all the same height, with the labels removed (the boxes say "All types", "All actions", "All users" themselves) so nothing sits at a different height; it still fits on one row with Pick dates open at laptop width, and wraps neatly on narrower windows. The quick-range chips beside the count are gone (only Refresh remains there). The Date and Action lists no longer show a search box (too few items). The "Pick dates" mode is remembered on Back with the other filters.
- Files: `components/audit/AuditLogsPanel.tsx`

### Rev 6 — 2026-11-17 (v1.5.2) — [Revision]
- **Audit Logs table: more small improvements (same table).** (1) Times are always 12-hour ("3:21 pm", never 24-hour, whatever the computer's locale). (2) The time in the date column shows seconds ("3:21:32 pm") so entries in the same minute can be told apart (no hover needed). (3) A lead's name opens that lead; Settings now remembers its tab and the audit search/filters when you come back with the Back button (fresh visits still start clean; same hook as the Leads page, `hooks/useListMemory.ts`), so lead → Back lands on Audit Logs with the same filters. (4) A **Refresh** button beside the entry count reloads the log (and the filter lists) without a page reload. (5) A friendly "No entries match / Try fewer words, or clear the filters" box with a Clear button instead of an empty table. (6) Quick ranges **Today / 7 days / 30 days** beside the count (highlighted when active).
- **Numbers taken while saving a lead are now written to the audit log** (backend): create lead, edit lead, the lead-number action, add quotation and upload quotation each log "Generated value 'X' from series: NAME (while saving a lead)" with who did it, **only after the save succeeds** (a save that fails or rolls back logs nothing, because the number was given back). Before, only the Numbering Series page's own Generate logged, so the 4 Nov APEQ numbers left no trace. Needs a backend deploy; tested with unit tests (the real save path was not run against the live backend because it would use up a number).
- Not changed: columns, row layout, loading more on scroll. Scroll position is not restored on Back (filters are).
- Files: `components/audit/AuditLogsPanel.tsx`, `pages/SettingsPage.tsx`, `lib/audit-details.ts`, `src/test/audit-details.test.ts`, `au-marketing-api/app/routers/series.py`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/tests/test_series_give_back.py`

### Rev 5 — 2026-11-17 (v1.5.2) — [Revision]
- **Audit Logs table: same table, easier to read and search (small refinements, no redesign).** (1) All filters (search, From, To, Type, Action, User, Clear) fit on one row at laptop width (the User box used to drop to a second row, pushing the table down); the search hint is shorter so it is no longer cut off; narrower windows still wrap neatly. (2) The date, time and the action/type labels went from 9–10px light grey to 11–12px and darker. (3) The date column reads "Today", "Yesterday" or "17 Nov 2026" over the time (was 17/11/2026 in tiny type). (4) Database ids are hidden in the shown text ("Enquiry #130 (lead 'X')" → "Enquiry (lead 'X')"); hovering the text still shows the original with ids. (5) Search marks the matched words in yellow (a one-letter word only when it stands alone), says "12 results for 'Rahul Verma'", and `/` jumps to the search box.
- Not changed: the columns and their order, the row layout, loading more on scroll, the page title and tabs. Sticky column headings were not attempted (the page wrapper stops sticky bars app-wide).
- Files: `components/audit/AuditLogsPanel.tsx`, `lib/audit-details.ts`, `src/test/audit-details.test.ts`

### Rev 4 — 2026-11-17 (v1.5.2) — [Revision]
- **Audit log search also finds a lead by its quote number** (`audit_logs.py`, one line): before it matched name, company and lead number only. Needs a backend deploy.
- Tried and dropped (client preferred the original table): a redesign of Settings → Audit Logs (compact filter strip, day headings, one-line entries, slide-open details, plain-words wording, merged rows). The page is the original Date & Time / User / Action / Log Details table again.
- Files: `au-marketing-api/app/routers/audit_logs.py`

### Rev 3 — 2026-09-28 (v1.4.2) — [Revision]
- **Log entries now say what was affected and what changed, across the whole module.** Messages that only had ids ("Deleted attachment #49 from lead #131", "Updated visit 12", "Deleted activity #5 from order #9", "Assigned dashboard to user #34", "Updated assignment for employee 88") now name the lead / enquiry / contract / visit / work order / organization / event / person, the quote number or file, and the enquiry-log entry ("'Follow-up call' (Inquiry 3)").
- **Every "Updated …" entry lists old → new values** ("Phone: 98200 → 97300; Quote No.: CL/011 → TT/029"); id fields just say "Region changed", related record lists say "Plants updated", secrets are never written. Covers leads, enquiries, contacts, customers, organizations & plants, domains, regions & assignments, events, campaigns, series, statuses & types, employees, visiting cards, service contracts, plans, visits, work orders. Also: quote value changes show ₹old → ₹new, file replace shows old → new file name, status changes show from → to, visit reschedule shows old → new date, material dispatch shows old → new status.
- Removing a lead quotation is now logged against the lead (type "quotation") so searching the lead's name finds it; uploads of ordinary files to a lead's enquiry log are now logged too (were missing).
- Audit screen shows the changes as a small list under each entry.
- New shared helpers `snapshot` / `describe_changes` / `with_changes` / `employee_label` in `app/audit_utils.py` (tests `tests/test_audit_changes.py`); frontend `lib/audit-details.ts` (test `src/test/audit-details.test.ts`). Old entries are unchanged — only new actions get the detailed text.
- Files: `au-marketing-api/app/audit_utils.py`, `au-marketing-api/app/routers/{leads,orders,contacts,customers,organizations,domains,regions,events,campaigns,series,employees,visiting_card_contacts,saved_dashboards,service_contracts,service_plans,service_work_orders}.py`, `components/audit/AuditLogsPanel.tsx`, `lib/audit-details.ts`

### Rev 2 — 2026-09-25 (v1.4.2) — [Revision]
- **Settings → Audit Logs rebuilt** (`components/audit/AuditLogsPanel.tsx`, moved out of `SettingsPage.tsx`): **From / To date** filter, **Type / Action / User** dropdowns (choices from new `GET /api/audit-logs/filters`, only values that occur), **Clear filters**, and **loads more as you scroll** (50 at a time) instead of page buttons.
- **Search**: every word must match (any order), and a **lead's name/company/number** now finds its entries even when the entry only says "lead #245" (backend resolves matching leads and includes `lead`/`quotation` entries pointing at them). Lead/quotation rows show the **lead name** (`entity_label`).
- Files: `au-marketing-api/app/routers/audit_logs.py`, `au-marketing-api/app/schemas.py`, `components/audit/AuditLogsPanel.tsx` (new), `pages/SettingsPage.tsx`, `lib/marketing-api.ts`

### Rev 1 — 2026-08-13 (v1.2.7)
- **Lost leads log correctly**: marking a lead as Lost now records the audit action as `lost` instead of `edit`.
- **Expected orders & OD Plans tracked**: creating an expected order report and saving an OD Plan now write audit-log entries (`action=create`/`edit`, `entity_type=expected_order_report`/`od_plan`) with the lead/entry counts.
- Files: `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/routers/reports.py`

---

## Global UI, Formatting & Bug Fixes

### Rev 21 — 2026-12-30 (v1.6.7) — [Revision]
- **What's New looks like the one in HRMS**: capital section headings, a grey note with a line on its left, darker text, the full date on both sides of a span ("27 December 2026 – 30 December 2026"), "Older versions load as you scroll" under the title, and a **Got it** button.
- Files: `components/ui/update-brief.tsx`, `components/VersionsModal.tsx`, `src/test/whats-new.test.tsx`

### Rev 20 — 2026-12-30 (v1.6.7) — [Revision]
- **Client changelog: v1.6.2 to v1.6.6 and today's work are now one entry**, v1.6.7, "27 – 30 December 2026". Its What's new section describes the new box only (the v1.6.5 list on the left no longer exists).
- **A changelog heading can cover several days**: `## [2026-12-27 to 2026-12-30] — Title (vX.Y.Z)`. It is saved as "December 27, 2026 to December 30, 2026" and shown as "27 – 30 December 2026".
- `populate_changelog.py` now **deletes** saved versions merged into such an entry: older than it, released inside its dates, and no longer in the file. It prints each one. Everything else stays.
- Files: `CHANGELOG.md`, `au-marketing-api/CHANGELOG.md`, `au-marketing-api/scripts/populate_changelog.py`, `au-marketing-api/tests/test_populate_changelog.py`, `components/VersionsModal.tsx`, `src/test/whats-new.test.tsx`, `package.json`, `components/ui/Sidebar.tsx`, `CLAUDE.md`

### Rev 19 — 2026-12-30 (v1.6.7) — [Issue] and [Revision]
- **[Issue] Calendars and dropdowns opened behind popups** (seen on the Won date in "Mark lead as Won"). The shared befui popover and select, the older popover and tooltips now open above popups; toast messages show above them too. Layers: popup 120, toast 130, dropdowns, calendars and tooltips 99999.
- **[Revision] "What's new" now uses the befui update-brief box, the same as HRMS** (HRMS `DESIGN.md` section 10.11): one scrolling list, newest first, the version stays at the top while you read it, six more load near the end. It replaces the version list on the left from Rev 17. Same data and same places it opens from; it still opens by itself once per new version.
- `update-brief.tsx` and `changelog.tsx` are copied from HRMS. Edits here: import paths, 16px side margin on phones, box 896px wide instead of HRMS's 672px (asked for), `text` accepts formatted text, heading colour set, and the list key includes the date.
- A section title containing "design" no longer gets the shield icon ("de-sign" matched "sign").
- Files: `components/ui/update-brief.tsx` (new), `components/ui/changelog.tsx` (new), `components/VersionsModal.tsx`, `components/befui/popover.tsx`, `components/befui/select.tsx`, `components/ui/popover.tsx`, `components/ui/Modal.tsx` (comment only), `components/ui/Toast.tsx`, `UI/Tooltip.tsx`, `src/test/whats-new.test.tsx` (new)

### Rev 18 — 2026-12-29 (after v1.6.5) — [Revision]
- **Three out-of-date tests corrected; the app itself is unchanged.** Leads by Region now checks that clicking a row opens the lead (rows stopped being links in v1.5.6). Price Book no longer replaces a helper it stopped using in v1.5.4. Star performer counts up to today instead of the 28th, so it no longer fails at month end.
- Files: `src/test/leads-by-region-ui.test.tsx`, `au-marketing-api/tests/test_price_book.py`, `au-marketing-api/tests/test_star_performer.py`

### Rev 17 — 2026-12-29 (v1.6.5) — [Revision]
- **"What's new" popup redesigned to match the HRMS one:** versions with dates on the left (six at a time, **Show older** adds more), the picked version on the right with its title, an icon per section and larger text. On a phone the versions sit above the text. The "Looks good, thanks!" button is gone; the ✕ closes it. If it cannot load, it offers **Try again**.
- **Release titles are now saved.** New nullable column `changelog_versions.title`, filled from the CHANGELOG.md heading by `populate_changelog.py`; a version without one shows "Version x.y.z". It can be edited in Settings → Versions. Needs `alembic revision --autogenerate` + `alembic upgrade head`, then the script.
- **Highlighted box:** a paragraph written above a section's bullets in CHANGELOG.md is saved as the section's `intro` and shown in a blue box.
- [Issue] The script no longer adds a stray "---" to the last bullet of a version.
- `Modal` has two new optional props, `description` (larger header with a line under it) and `bodyClassName`; other popups look the same.
- Files: `components/VersionsModal.tsx`, `components/ui/Modal.tsx`, `components/ui/VersionsSettings.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/models.py`, `schemas.py`, `routers/whats_new.py`, `au-marketing-api/scripts/populate_changelog.py`

### Rev 16 — 2026-12-29 (v1.6.3) — [Issue]
- **Square white corners on list cards:** on some lists (e.g. Events) the table covered the card's rounded corners. The shared card now clips content that touches its edges, so every list has clean corners and sticky table heads still work.
- Files: `components/ui/Card.tsx`

### Rev 15 — 2026-12-11 (v1.5.8) — [Revision]
- **Settings page restyled with befui (no behaviour changes).** Title is now "Settings" with a one-line description per tab (was "Profile / Profile settings"); tabs are a befui segmented control with icons; Profile shows name, role, email and a green Active badge, integrations as clean rows with befui buttons; Visibility uses a befui select with calendar icon, befui Add/Save buttons, soft badges for roles/quarters, accent-coloured checkboxes. Also defined the missing `.no-scrollbar` class so tab strips no longer show a grey scroll bar in narrow windows.
- Files: `pages/SettingsPage.tsx`, `index.css`

### Rev 14 — 2026-12-11 (v1.5.7) — [Revision]
Lead form fields now use befui components (work in progress, branch `tailwind4-befui`). Plain-language: the text boxes, dropdowns, date picker and money box on Create Lead come from befui and all line up (label 6px above a 40px box). Nothing about what the form saves or checks was changed.
- befui files live in `components/befui/` (17 files, copied from the befui repo). All their colours, radii, shadows and animations are renamed `bf-*` and defined in `index.css`, so no other page is affected (49-page screenshot check: unchanged).
- `components/befui/adapters.tsx` gives befui versions of Input, Select, DatePicker and CurrencyInput with the same props as the old ones. The form only changed its import line. Cases befui can't do keep the old control: typing a new value, country-code search, date + time, whole-number money, multi-date.
- "Potential value" lost its hand-made ₹ sign (befui's money field has its own).
- Tested on the local data: created a lead with befui fields (name, phone, source, domain saved correctly) and opened it in edit mode.
- Section titles are numbered (1–5) in befui style, and "Domain & Region" now starts open (it holds a required field).
- At the end of Create Lead, above Cancel / Create Lead, a "what's missing" list shows red chips (Domain, Contact, Plant name, Quote value, Through, Region for Export) that jump to the field, or a green "Ready to save". It is a normal block at the bottom of the form, not floating (a floating bar risked accidental clicks on Create).
- `AsyncSelect` (employee search) and the old controls kept as fallbacks are dressed like the befui fields inside the Lead form only; other pages keep their look.
- Create Lead now really requires **Through** (it showed a red star but was never checked) and **Region (Country)** when the domain is Export (same: star, no check). Both block Save with a clear message and appear as chips in the bottom bar. The "Required" tag on Domain & Region shows only while something there is empty. Create only; Edit is unchanged.
- Spacing pass on Create Lead: every section now has the same divider and 24px above/below, title and description sit together (4px), fields 16px apart, hints 6px under their field; the quotation block is one box instead of a box in a box; Additional Notes got a numbered title and the befui box look; the Domain & Region title lines up with the others. Fixed: Domain & Region was still starting collapsed because a setup effect reset it on every open of Create Lead. Rules written into `design.md` §4 "Form layout & spacing".
- Potential value number now reads left to right (next to the ₹) instead of right-aligned. The quote preview now says "Sample number (not final)" and explains the final number is created on Create Lead and may differ (top note reworded the same way), so nobody mistakes the sample for the real number.
- The blue note at the top of Create Lead is now a befui alert titled "Before you create this lead" with four bullet points (what is required, the quote number is only a sample, use Backdated for an old number, you stay on the lead after saving).
- Create Lead polish: section dividers are now a 2px line with a blue accent at the left; the Title dropdown (and other clearable dropdowns) keep the arrow at the far right with the × just left of it; fields got left icons (Title, names, phone, email, designation, company, Through, Referred By, Domain, Region, plant name, city, website); the "Did you mean an existing contact?" box was redesigned (initials circle, name, organisation · phone) and can now be closed with ×, Esc or a click outside — it used to stay until a contact was picked. That box is shared with the Service contract form, which gets the same behaviour. Rules added to `design.md` §4.
- Quote number wording now explains the real reason: the generated number is the next free one right now but is not reserved until Create Lead, so if someone else saves first yours becomes the next number (blue note + preview box). Employee dropdowns on this form (`AsyncSelect` via the befui adapter, new optional `minChars` prop, off by default so other pages are unchanged) no longer list everyone on open: they say "Type a name to search" and list people only after typing.
- Pop-up messages (toast, `components/ui/Toast.tsx`, used app-wide): moved from the bottom-right (where it covered Create Lead and the bell) to the top-right under the header; white card with a coloured icon, a short title (Done / Please check / Note), the message, a close button and a thin bar showing time left. Errors stay 6s, others 4s, and hovering pauses the timer. Same `showToast(message, type)` call, so no page needed changes.
- (Toast tint tried and reverted: the white toast with coloured icon and time bar stays.) Section dividers: the blue accent now fades out smoothly. The Domain & Region header no longer shows a grey hover box that stuck out past the divider.
- "Added quotations" list redesigned in befui style: count badge, each quotation is a card with a file icon tile, the file name (or "Quote number only" + a yellow "No file yet" tag), the quote number in its own full-width grey strip so a long number never gets squeezed, the amount and the delete button.
- Fixed icon and spacing in two-column rows (wide screens): when one cell of a row was taller than its neighbour (e.g. Referred By = Customer adds a second dropdown), the shorter field (Through) stretched, pushing its box, hint and icon far from its label. Fields now keep their label, box and hint together at the top (`components/befui/label.tsx` `content-start`), so every row has the same 6px label gap and 16px between rows.
- Section header circle reduced 48px → 40px and extra space below each header (32px; the first try, 12px, merged into the existing 20px gap and did nothing).
- Section headers redesigned to the approved look: big solid-blue number circle with halo, thin vertical divider, bold title with its description stacked beside it (description no longer sits under the circle). The closed Domain & Region header shows its selection as the description.
- Section title text enlarged to match the bigger number (title 20px, circle 32px, description 15px indented 44px).
- Section numbers are more prominent: solid blue circle with a white bold number and a soft halo (was a pale tint); descriptions re-indented to 40px to keep starting under the title text.
- The green "Ready to save" state is now a small box: "All set. You are ready to save", a friendly line asking people to double-check, and chips recapping what they entered (Contact, Source, Domain · Region, number of quotations) so mistakes are caught before Create Lead. Display only.
- UI-only polish on Create Lead (no logic changed): the closed "Domain & Region" header now shows what is selected (e.g. "Domestic · East 1") and updates by itself when a contact is linked; quotation block split into two clear boxes ("Quote number" and "File and value"), "Quote value" lost its star and a line says a file needs its value, "Add to list" is a plain soft button with a line explaining why it is disabled; "(optional)" is now the one way optional is shown; icons on Assigned To, Created On Behalf Of, quotation series and quote number (AsyncSelect got an optional `icon` prop); the New quote / Backdated toggle uses normal letters on this form only; helper text and placeholders are darker (`--color-bf-muted-foreground` #5b6b80 → #4a5a70, affects befui pieces only).
- Domain & Region starts closed again on Create Lead (it opens by default on Edit, as before) and now opens/closes with a smooth 0.3s height-and-fade animation (no fixed heights, respects reduced-motion). Hidden fields cannot be tabbed into while closed. If Domain is missing when you click Create, the section opens by itself so the field is visible; the "what's missing" chips also open it.
- Section title and its description were too far apart (looked like ~20px); the extra 6px gap is removed so they read as one block (about 7px of visible air).
- More breathing room on Create Lead: 32px above and below each section divider (was 24), 20px between fields and between a title block and its first field (was 16), 6px between a section title and its description. The description is now indented 34px so it starts under the title text ("Quotation…") instead of under the number circle. `design.md` §4 updated with the new numbers.
- "Referred By" no longer has a clear (×) button (clearing it left the field with no value).
- Still to do: the other modes of this page (Won, activity and new-plant popups), small-screen check, other user roles.
- Files: `components/befui/*`, `index.css`, `pages/LeadFormPage.tsx` (import line + one ₹ overlay), `package.json` (+ `@radix-ui/react-select`, `@radix-ui/react-toggle-group`).

### Rev 13 — 2026-12-11 (v1.5.7) — [Revision]
Moved the app from Tailwind 3 (loaded from a CDN link, no build) to Tailwind 4 (built by Vite), so that befui components can be used. Plain-language: nothing should look different. The styles now come from a build step instead of a web link, so `npm run build` must run on deploy (it already does).
- Class names that Tailwind 4 renamed were updated across ~104 files (`shadow-sm`→`shadow-xs`, `rounded`→`rounded-sm`, `outline-none`→`outline-hidden`, `bg-gradient-to-*`→`bg-linear-to-*`, `flex-shrink-0`→`shrink-0` …). Commented-out blocks (the disabled AI-dashboard code) were left as they were.
- `index.css` keeps the Tailwind 3 look where v4 changed a default: border colour, pointer cursor on buttons, placeholder colour, and the `space-x-*` / `space-y-*` spacing (v4 stopped overriding a child's own margin).
- Checked 49 pages before and after with screenshots: 40 are pixel-identical; 9 differ by 1–4px (inventory, service store, service work orders, database tabs, contacts/customers/organizations lists, live activity, domains).
- Files: `index.html` (CDN script removed), `index.css` (new), `index.tsx`, `vite.config.ts`, `package.json` (+ `tailwindcss@4`, `@tailwindcss/vite`), ~104 `.tsx` files (class renames only).

### Rev 12 — 2026-12-11 (v1.5.7) — [Issue]
- **Faint, uneven text on forms (found on Create Lead).** The small hint lines under fields ("Where the enquiry came from.") were 11px pale grey and placeholders ("Select source", "Select date…", "0.00") were the same pale grey — both too faint to read comfortably. Hints are now 12px mid-slate and placeholders mid-slate (still lighter than typed text). This is app-wide because it lives in the shared `Input`, `Select`, `SearchInput`, `DatePicker` and `Combobox` components. Also, three field labels on Create Lead ("Company / Organization name", "Potential value", "Add Quotation") were 14px/light while every other label is 12px/semi-bold; they now match. Text boxes and employee dropdowns (Input, AsyncSelect) had a label row ~8px taller than plain dropdowns (Select), so fields in one row sat at different heights; all three labels are now the same fixed-height block (Files: components/ui/Input.tsx, AsyncSelect.tsx, Select.tsx). The date picker and the hand-written "Potential value" label got the same fixed-height label (Files: DatePicker.tsx, LeadFormPage.tsx), and the "Referred By" dropdown no longer shows bold UPPERCASE (NONE → None). The Organization block also had its label too close to the line above and too far from its own field (12px / 12px); it is now 20px above and 6px below, like the other fields.
- Files: `components/ui/Input.tsx`, `components/ui/Select.tsx`, `components/ui/SearchInput.tsx`, `components/ui/DatePicker.tsx`, `components/ui/Combobox.tsx`, `pages/LeadFormPage.tsx`

### Rev 12 — 2026-11-28 (v1.5.3) — [Issue]
- On refresh the page slid in from behind the left menu and a grey sideways scrollbar moved down the screen. Removed the layout slide animation from the content area, top bar and page wrapper.
- Sidebar and top bar items no longer animate size/spacing on refresh (`transition-all` → `transition-colors`); colour fades and arrow rotation stay.
- Shared pill switch: no size/spacing animation on refresh; the white pill slides only when the choice changes.
- Files: `components/layout/DashboardLayout.tsx`, `components/ui/Navbar.tsx`, `components/ui/Sidebar.tsx`, `components/layout/PageLayout.tsx`, `components/ui/SegmentToggle.tsx`

### Rev 11 — 2026-10-21 (v1.4.9) — [Issue]
- "This Quarter" used calendar quarters (Jan–Mar) on the Leads, Orders and My Team pages, and the dashboard's Quotations-by-quarter chart used calendar quarters too, while targets / Domains use financial-year quarters (Q1 = Apr–Jun). All now use the financial-year quarter via the shared `lib/period-ranges.ts`; the quotations chart labels read "Q3 FY26-27". My Team's "This year" (was Jan–Dec) is now the financial year Apr–Mar and reads "This Financial Year"; the "Yearly Target" label stays.
- Files: `pages/LeadsPage.tsx`, `pages/OrdersPage.tsx`, `pages/MyTeamPage.tsx`, `au-marketing-api/app/routers/dashboard.py` (`get_quotation_stats`)

### Rev 10 — 2026-10-21 (v1.4.9) — [Revision]
- **Marketing Roles page** (`/roles`, HRMS roles, read-only) shows roles better: a summary strip (roles, system, custom, highest level); roles grouped under "L5 · Admin" … "L1 · Entry" headings, highest first and A–Z inside a level; each card shows the level as a 5-step bar, a permissions bar relative to the role with the most permissions, the type and System/Custom tag, and "No description" when empty; key icon for permissions (it was a users icon). Display only — no search, filter, table or permission list (HRMS does not send per-role permissions here).
- Checked in a throwaway preview page with sample roles (deleted afterwards).
- Files: `pages/RolesPage.tsx`, `src/test/roles-page.test.tsx`

### Rev 9 — 2026-10-03 (v1.4.5) — [Revision]
- **Sidebar bottom block made compact and part of the same panel:** the "ADMIN" label row is gone (one light divider instead), Administration stays collapsed by default and is slightly tighter, Settings and Support sit side by side (Support & Tickets shows as "Support"), and the profile card lost its box — smaller avatar, name, then role · time on one line (full time and date in the tooltip). The menu scrollbar is now a thin one that only shows while hovering the menu (`.sidebar-scroll` in `index.html`), so the grey strip beside the menu is gone and the menu gets more room on short screens.
- Files: `components/ui/Sidebar.tsx`, `index.html`

### Rev 8 — 2026-10-03 (v1.4.5) — [Revision]
- **Refined look for the shared UI components — same sizes (correction of Rev 7):** the dropdown's heights were put back to 36 / 40 / 48 px (Rev 7 had shrunk them; only the finish was wanted). `Input` and `DatePicker` now share the dropdown's finish (light border, no heavy shadow, soft blue focus ring, normal-weight text; the date picker's popup and selected day lose the blue glow). `Card`: corner radius 20 → 14 px, thinner border, lighter shadow, gentler hover lift (minimum height kept). `Button`: heights unchanged, flatter (no shadow), a subtle press effect, semibold text, and the tiny wide-spaced capitals on `xxs` / `xs` became normal sentence-case text (11 / 12 px). `Modal`: 16 → 12 px corners, lighter shadow and backdrop, semibold title, rounded footer.
- Files: `components/ui/Select.tsx`, `components/ui/Input.tsx`, `components/ui/DatePicker.tsx`, `components/ui/Card.tsx`, `components/ui/Button.tsx`, `components/ui/Modal.tsx`, `design.md`

### Rev 7 — 2026-10-03 (v1.4.5) — [Revision]
- **Dropdown (`Select`) made slimmer and more modern, everywhere at once:** closed box is 32 / 36 / 44 px (was 36 / 40 / 48) with a light border, no shadow, normal-weight text, a smaller chevron and a blue focus ring; the clear (x) shows on hover only. The open list has a lighter shadow, tighter corners, compact 32 px options, a tick (not a glowing dot and bold text) on the selected one, a cleaner search field without the grey strip, a quieter "No results found", and a short open animation (`animate-select-pop` in `index.html`; the old `animate-in` classes never worked here). Props and keyboard behaviour are unchanged. Input and DatePicker keep their old heights.
- Files: `components/ui/Select.tsx`, `index.html`, `design.md`

### Rev 6 — 2026-09-29 (v1.4.3) — [Revision]
- **Sidebar profile card restyled to match the HRMS sidebar** (revised same day after the flat version): rounded bordered card with a round avatar, name, a role badge pill, and a live time • date line.
- **Administration** no longer shows a permanent blue box just because it is expanded; like Service, it only highlights while you are on one of its pages (Numbering Series / Roles). **Profile card made compact** — smaller avatar, name and time on one line, role badge under it (date moved to the hover tooltip).
- **Sidebar bottom tidied.** Divider changes below still apply. The extra divider line above Settings is gone when the Admin section is showing (the one before "Admin" stays), so Administration, Settings and Support read as one flat group.
- Files: `components/ui/Sidebar.tsx`

### Rev 5 — 2026-09-28 (v1.4.3) — [Issue]
- **Sidebar couldn't scroll.** The sidebar is fixed to the screen height but nothing inside it could scroll, so once the menu grew (Work & Approvals: Log DSR, DSR History, My To-Do) the lower items ran off the bottom on smaller screens/laptops and couldn't be reached. The menu list (`<nav>`) now scrolls (`flex-1 min-h-0 overflow-y-auto`); the logo at the top and the settings/profile section at the bottom stay fixed (`shrink-0`).
- Files: `components/ui/Sidebar.tsx`

### Rev 4 — 2026-08-20 (v1.2.10) — [Revision]
- **Subtle blue color tints applied across the UI.** DataTable headers use `bg-blue-50/40` with light zebra striping (`odd:bg-blue-50/[0.15]`) and blue hover effects. Input default variant bg changed from `bg-slate-50` to `bg-blue-50/[0.15]` with stronger focus rings (`blue-500/20`→`/30`). DatePicker trigger and time selects use the same blue tint. PageLayout header area now has a soft blue gradient wash (`from-blue-50/40 via-blue-50/20 to-transparent`). Major form section headings (LeadFormPage, SettingsPage) got a `border-l-2 border-blue-500/30` blue accent. Section dividers changed from `border-slate-200` to `border-blue-100/60`.
- Files: `components/ui/DataTable.tsx`, `components/ui/Input.tsx`, `components/ui/DatePicker.tsx`, `components/layout/PageLayout.tsx`, `pages/LeadFormPage.tsx`, `pages/SettingsPage.tsx`

### Rev 3 — 2026-08-10 (v1.2.5)
- **Consistent DD/MM/YYYY date format** across the app (with time where relevant) instead of the browser's default locale format.
- Files: `components/ui/DatePicker.tsx`, `index.html` (font), various pages

### Rev 2 — 2026-08-06 (v1.2.3)
- **Comma-formatted value fields**: potential/quote/closed/order values, event costs, and yearly targets now show Indian-style grouping (e.g. 1,00,000) as you type, via new `components/ui/CurrencyInput.tsx`.
- Files: `components/ui/CurrencyInput.tsx`, `pages/DomainsPage.tsx`, `pages/EventDetailPage.tsx`, `pages/LeadFormPage.tsx`, `pages/LeadsPage.tsx`, `pages/OrderFormPage.tsx`, `lib/marketing-api.ts`

### Rev 1 — 2026-08-05 (v1.2.2)
- **Global paste sanitizer**: pasting styled/fancy Unicode (bold/italic/script/fullwidth look-alikes) into any input now normalizes to plain characters; genuine accented text (café, Müller) untouched — single global paste listener in `lib/paste-sanitizer.ts`.
- **Profile pictures fixed**: HRMS `profile_picture` is a relative path (Django `ImageField.url`) — added `resolveHrmsMediaUrl()` so navbar/sidebar/Who's Online/Live Activity load it from HRMS's origin.
- **Top nav search bar spacing**: added the missing 64px left padding so the search box aligns with page content.
- **Shared-table robustness**: `DataTable` defaults `data` to `[]` instead of crashing on `undefined`/`null`.
- Files: `App.tsx`, `lib/paste-sanitizer.ts`, `lib/hrms-rbac.ts`, `components/ui/Navbar.tsx`, `components/ui/FilterPopover.tsx`, `components/ui/PresencePanel.tsx`, `pages/LiveActivityPage.tsx`, `components/ui/DataTable.tsx`, `index.html`

---

## Tooling & Scripts

### Rev 9 — 2026-12-31 (v1.6.8) — [Revision]
- **Read-only script that lists open leads with two or more quotations**, for the planned split into one lead per quotation: `python scripts/find_leads_with_many_quotes.py`.
- Files: `au-marketing-api/scripts/find_leads_with_many_quotes.py`

### Rev 8 — 2026-12-30 (v1.6.7) — [Revision]
- **"Seed Production Dashboards" no longer overwrites anything**: it only adds saved dashboards that are missing. It was clicked by accident on the live server and reset the saved Domain Head dashboard (not visible to anyone: the current Dashboard page does not use saved dashboards). The demo data seed still resets them.
- "Clear and Seed India Demo Data" Serop button removed from the backend's `main` branch, kept in `staging`: it wipes the data.
- Files: `au-marketing-api/scripts/seed_production_dashboards.py`, `au-marketing-api/scripts/seed_demo_data.py`, `au-marketing-api/tests/test_seed_dashboards.py`

### Rev 7 — 2026-12-30 (v1.6.7) — [Revision]
- **Database backup script**: `bash scripts/backup_db.sh` saves a full, compressed backup to `~/marketing-backups/Marketing Backup - 30 Dec 2026, 02.05 PM.sql.gz` (date and India time), makes the folder if missing, and checks that the file is complete. Uploaded files are not included. The restore command is in the script.
- While it runs it shows a live line with the time and the file size.
- **Serop buttons** for it: **Backup Database** and **Show Backups**.
- Files: `au-marketing-api/scripts/backup_db.sh`, `au-marketing-api/.server-operator/backup_database.serop`

### Rev 6 — 2026-10-03 (v1.4.5) — [Revision]
- **Demo seed script brought up to date** (`clear_and_seed_india.py`): (1) a demo team — admin as Domestic domain head, 2 region heads, 3 employees, with region assignments (records stored under the user id, region tables under the employee id, like the real app); leads, activities, quotations (one revised) and orders are spread across them with dates relative to today; (2) MIS data — wins / losses / open leads in last month and this month, monthly targets, expected-order reports and OD plans with on-time / late / not-filed mixes, to-do tasks; (3) Service in its current shape — one work order per contract with an approval chain (approved / waiting / sent back), dispatch records, uploaded files, customer part-name aliases, complaints linked to contracts and departments; (4) the clear step now also wipes the 7 newer tables it was missing (work order approvals / dispatches / files, part aliases, reminder log, issue types, visiting-card contacts). Not run against any database.
- **Fuller demo data + configurable head** (same script): team of 15 (head + 4 region heads + 10 employees), 14 companies / 26 contacts / 12 customers, ~90 leads (27 hand-written + 63 generated, deterministic) spread over the last three months, 4–8 activities per lead with many revised quotations, orders on every won lead, 5 months of targets, 10–14-day OD plans, 6 to-do tasks each, 10 service contracts and 10 complaints. The domain head is set from `SEED_HEAD_EMPLOYEE_ID` / `SEED_HEAD_USER_ID` / `SEED_HEAD_USERNAME` (defaults 1 / 1 / admin) so the logged-in user sees the whole team. Also fixed the clear step failing on the customers ↔ plants (and plants → contacts) links.
- Files: `au-marketing-api/scripts/clear_and_seed_india.py`

### Rev 5 — 2026-09-28 (v1.4.2) — [Revision]
- Added a "check names before adding code inside an existing function, and test the endpoint you change" rule to CLAUDE.md and AGENTS.md, after the Leads list crash caused by a reused `total` variable (see Quotations & Quote Numbers Rev 10).
- Files: `CLAUDE.md`, `AGENTS.md`

### Rev 4 — 2026-09-10 (v1.4.9) — [Revision]
- `scripts/clear_and_seed_india.py` now also seeds the **Service module** so a fresh demo has a full post-sale pipeline, not just leads/orders. On the 5 seeded customers it creates: ~5 AMC/CMC contracts (4 active, 1 draft) each with a coverage line-item list (spare parts included, compressor/PLC/HMI/sensors chargeable, one customer's PLC negotiated to "included"); a service plan per active contract with 4 quarterly visits (past ones marked done, upcoming ones left planned) plus an ad-hoc unscheduled visit and one visit with a reschedule-history row; 3 work orders across the Prepared → Checked → Approved states, each with a material list (varied dispatch status) and a site-readiness checklist; calibration records, a PO-difference (one accepted with a charge, one pending), visit photos and service reports (one submitted, one draft) on completed visits; and ~6 customer complaints spread across H/W · S/W · PLC and every status (open, in progress, resolved, closed, needs-approval, one reopened → `CMP-IND-003i`), each with its activity timeline.
- The destructive truncate step now also clears all 15 `service_*` tables (previously it left service rows behind on a re-run, which could then point at deleted customers).
- Upcoming visits are seeded with their reminder countdown already marked sent, and the approved work order with its material nudge already sent, so re-seeding doesn't spray reminder notifications.
- Files: `au-marketing-api/scripts/clear_and_seed_india.py`, `SERVICE_MODULE_GUIDE.md`

### Rev 3 — 2026-09-10 (v1.4.7) — [Revision]
- `scripts/clear_and_seed_india.py` now seeds lead / order / quotation amounts in **crore-scale rupees** (top deal ~₹9 Cr, smallest lost lead ₹80 L). Relative proportions and won/closed ratios are broadly preserved. Before this, the seeded demo never crossed the ₹1 Cr threshold where the dashboards switch to "₹X.XX Cr" formatting, so it read like a tiny business despite being named after Tata / Reliance / L&T. The quotation-attachment fallback value was bumped to match (₹1 L → ₹1 Cr). Orders and quotation attachments derive their values from the leads, so they scaled automatically. This script seeds no monthly targets, so nothing else needed rescaling.
- **Ceiling:** `Lead.potential_value` / `closed_value` are `Numeric(10, 2)` — they physically cannot hold ₹10 Cr or more. Every seeded figure is kept below ₹9 Cr; a comment in the leads table says so. (A first pass multiplied by 100 and overflowed on the ₹12 Cr / ₹11 Cr deals — hence the cap.)
- Files: `au-marketing-api/scripts/clear_and_seed_india.py`

### Rev 2 — 2026-08-11 (v1.2.6)
- Added `scripts/fix_empty_enquiry_log.py` — one-time data-repair script for quotation rows that lost their value/number when file-less quotation support landed.
- Files: `au-marketing-api/scripts/fix_empty_enquiry_log.py`

### Rev 1 — 2026-08-04 (v1.2.1)
- `scripts/populate_changelog.py` now prints exactly which versions were newly added vs. already-existed-and-refreshed.
- Files: `au-marketing-api/scripts/populate_changelog.py`

---

## Design System Documentation

### Rev 1 — 2026-08-12 (v1.2.6)
- Rewrote `design.md` from the live component source after an audit found most of its component specs no longer matched the code. Doc-only change — no code or UI was modified.
- **Root cause**: the old doc's Button/Select/Input/Breadcrumb specs described `UI/*` files, but every page imports `components/ui/*` — two directories with the same filenames holding different components. Added a verified import-count table so it's clear which directory is live (`UI/` is dead except `Tooltip` and `Switch`).
- **Corrections**: buttons have no `active:scale` and use `transition-colors`; controls are `h-10 rounded-lg`, not `h-11 rounded-xl`; Card's 1.25rem radius is an inline style; Card description is `text-[11px] text-slate-400`; Modal has no backdrop blur and its title has no size class; Breadcrumb auto-prepends a Home crumb; Badge's danger variant is named `error` and has no `info`. Removed the `StatCard` spec — no such component exists in the repo.
- **Reinstated as real**: the doc previously claimed arbitrary pixel sizes and `tracking-widest` were unused. They are used ~280 and ~70 times respectively and form the "micro-label" pattern, now documented as a first-class part of the system.
- **New sections**: §0 explains that there is no Tailwind build (browser CDN, stock defaults, no config, globals inline in `index.html`); §12 documents the two scrollbar treatments; §15 lists known inconsistencies left in place deliberately.
- **Flagged, not fixed**: `components/ui/Button.tsx` relies on `ring-ring` / `ring-offset-background`, which are undefined without a Tailwind config — buttons currently render no visible focus ring. Also documented that ~29 `animate-in` / `zoom-in-95` usages are inert because `tailwindcss-animate` isn't installed.
- Files: `design.md`

---

## External Visiting Card Integration

### Rev 4 — 2026-11-23 (v1.5.2) — [Revision]
- **Saving a visiting card no longer needs an HRMS permission.** Any valid HRMS login can push a card in (`POST /api/visiting-card-contacts`); the people who capture cards don't need `marketing.create_visiting_card_contact` any more. Viewing is unchanged — still needs `marketing.view_visiting_card_contact`, so only the marketing staff you grant it to can see the cards. Edit, delete and convert-to-contact are unchanged.
- Files: `au-marketing-api/app/routers/visiting_card_contacts.py`

### Rev 3 — 2026-09-11 (v1.4.10) — [Issue]
- **Scanning a card in the external card-capture app showed "req rejected 307".** `POST /api/visiting-card-contacts` (and the `GET` list) were only registered with a trailing slash (`/api/visiting-card-contacts/`); the scanner app calls without one. FastAPI's default `redirect_slashes` behavior turns that mismatch into a `307 Temporary Redirect` rather than a 404 — but the scanner's HTTP client doesn't follow a 307 on a POST, so it surfaced the redirect itself as a rejected request. Fixed server-side by registering both the slash and no-slash paths on the same handler, so no redirect is ever issued regardless of which form the caller uses — the scanning app needs no update or reinstall. See `ISSUES.md`.
- Files: `au-marketing-api/app/routers/visiting_card_contacts.py`

### Rev 2 — 2026-08-30 (v1.3.0) — [Revision]
- **Exhibition attribution.** A visiting card can now carry which exhibition/roadshow it was collected at (`exhibition_id` on `visiting_card_contacts`, FK to `events`). The external scanner app already has an exhibition picker (`GET /api/exhibitions/active`) but there was nowhere to send the choice — now `POST /api/visiting-card-contacts` and the PUT accept `exhibition_id`, validated against a real event. Convert-to-Contact copies it onto the new `Contact`. See the matching **Events & Exhibitions** Rev 2 for the Contact→Lead→reporting half.
- Frontend: `VisitingCardContactsPage` shows an "Exhibition" column and an exhibition `Select` in the manual add/edit modal.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/visiting_card_contacts.py`, `lib/marketing-api.ts`, `pages/VisitingCardContactsPage.tsx`

### Rev 1 — 2026-08-30 (v1.3.0) — [Revision]
- **New entity: Visiting Card Contact.** A separate external system (business-card capture app, same HRMS login/JWT as this app) pushes raw card data — name, company, designation, multiple phone numbers, multiple emails, website, multiple social links, a single-line address, notes — into a new, deliberately unscoped table (no domain/region, visible to any user with view permission, like a shared inbox). Kept separate from the existing `Contact` entity rather than reused, since `Contact` is single-phone/email and tightly wired into domain/region scoping that this external data has no source for.
- New model `VisitingCardContact`, schemas, and router at `/api/visiting-card-contacts` (list/get/create/update/delete). New permission codes needed in HRMS: `marketing.view_visiting_card_contact`, `create_`, `edit_`, `delete_` — external system's login needs `create`, marketing staff need `view` (+ others as needed). **Not yet granted in HRMS** — every call 403s until that's done there.
- **Convert-to-Contact**: `POST /api/visiting-card-contacts/{id}/convert-to-contact` promotes a card into a real, scoped `Contact` (mirrors the existing Contact→Customer conversion pattern). Frontend redirects straight into the existing `ContactFormPage` afterward so the user assigns domain/region/organization there, instead of rebuilding that whole cascading picker in a new modal.
- Frontend: new `VisitingCardContactsPage.tsx`, added as a 4th tab ("Visiting Cards") next to Organizations/Customers/Contacts in the Database section; table view, search, manual add/edit modal (multi-value fields as simple add/remove row lists), Convert and Delete actions.
- **New lightweight exhibitions endpoint**: `GET /api/exhibitions/active` returns only `id, name, location, start_date, end_date, domain_id` for currently-active exhibitions (`type=exhibition`, `status=active`), across all domains, unscoped. Added specifically so the external system can offer an exhibition picker **without** exposing the full `Events` API's budget/vendor/payment internals. Gated by the existing `marketing.view_events` permission (same data, smaller shape) — no new permission needed.
- **Employee domain/region for the external system**: no new endpoint needed — the existing `GET /api/auth/scope` (`au-marketing-api/app/routers/auth.py`) already returns the caller's `domain_id`/`region_id` and needs only a valid token, no extra permission.
- **Still outstanding**: DB migration for the new table (`alembic revision --autogenerate` + `alembic upgrade head`, not run — no reachable local DB in this environment); the 4 new HRMS permission codes need to be created and granted. `CHANGELOG.md` (both copies) updated — merged into the same `v1.3.0` entry as the same-day Events & Exhibitions travel-cost change below, rather than forking a separate patch version.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/visiting_card_contacts.py`, `au-marketing-api/app/routers/exhibitions.py`, `au-marketing-api/app/main.py`, `lib/marketing-api.ts`, `pages/VisitingCardContactsPage.tsx`, `pages/ContactsPage.tsx`, `pages/OrganizationsPage.tsx`, `pages/CustomersPage.tsx`, `components/layout/DatabaseLayout.tsx`, `App.tsx`

---

## Events & Exhibitions

### Rev 34 — 2026-12-30 (v1.6.6) — [Issue] / [Revision]
- **[Issue] Price Book was empty for hotels entered as one total.** A hotel with only a final bill (or rooms without a price or guests) was skipped. It is now listed as "Total bill ₹…, price per night not entered", linked to its event, with its invoices. Read-only, not stored, and never suggested as a nightly price. The amount needs `view_event_amounts`. Events outside a person's scope are left out.
- **[Revision] Budget for all events.** New page `/events/all-budget` (button on the Events page): every exhibition, roadshow and seminar of one financial year. Excel has Summary, Exhibitions, Roadshows and Seminars tabs, with the Summary linked by formulas; the PDF has the overview and sign-off on page 1, then a section per type. New permissions: `marketing.view_all_events_budget` (open the page) and `marketing.create_all_events_budget` (download Excel and PDF). Both also need `view_event_amounts`. Exports are in the audit log. As with the other reports, the files are built in the browser.
- **[Revision] New look for the budget PDF and Excel.** Key figures on top, lighter lines, wider event names, a highlighted Total column and quarter subtotals for every cost item. Events without a budget move to a "Budget pending" list. Cost columns with no amounts stay, on request. The event cost report and budget plan PDFs share the lighter style.
- **[Revision] Clearer "Select all"** on the Events page: a labelled checkbox ("Select all 9 exhibitions") with "3 of 9 selected".
- Files: `lib/event-costs.ts`, `lib/marketing-api.ts`, `pages/EventBudgetReportPage.tsx`, `pages/EventsListPage.tsx`, `pages/EventPriceBookPage.tsx`, `App.tsx`, `src/test/event-costs.test.ts`, `au-marketing-api/app/event_budget.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/events.py`, `au-marketing-api/app/routers/price_book.py`, `au-marketing-api/tests/test_price_book.py`, `au-marketing-api/tests/test_event_budget.py`

### Rev 33 — 2026-12-29 (v1.6.4) — [Issue]
- **Event totals no longer show in the budget files to people who may not see them.** The combined budget page, its Excel / PDF and the export buttons on the Budget Plan now need `marketing.view_event_amounts` (or `marketing.admin`), like the other totals.
- **Amounts typed on each entry (hotel, travel, food...) and the uploaded bills stay visible** to everyone who can view the event. Only totals are hidden, and on the screen only: the server still sends the amounts. Lead values in the event's lead list are 0 without the amounts permission.
- Files: `au-marketing-api/app/event_budget.py`, `au-marketing-api/app/routers/events.py`, `au-marketing-api/tests/test_order_access.py`, `pages/EventBudgetPage.tsx`, `pages/EventBudgetReportPage.tsx`, `pages/EventsListPage.tsx`

### Rev 32 — 2026-12-29 (v1.6.3) — [Revision]
- **Detailed budget Excel:** one event now shows a small summary (total, event days, people travelling, budget per day), a group and a description for every cost item, and a "Budget by group" table. The budget PDF shows the same.
- **Many events:** the first tab stays the combined list, with a new "Budget by cost item" table; then every event that has a budget plan gets its own detailed tab.
- **Graphs in the budget Excel:** one event shows a pie by group and bars by cost item beside the table; many events get a **Graphs** tab (by event, by cost item, by quarter). They are pictures, so they do not change if someone edits the numbers in Excel.
- **Look:** one font (Calibri), navy title band, light striped rows, taller rows, light blue total row. The event cost report Excel gets the same look.
- Files: `lib/event-costs.ts`, `src/test/event-costs.test.ts`

### Rev 31 — 2026-12-02 (v1.5.5) — [Revision]
- **Saved budget is locked.** The first save of an event's Budget Plan (any amount above 0) is open to anyone with `edit_events`. After that only a super user or a `marketing.admin` holder can change it; the server returns 403 for anyone else. On the Budget Plan page everyone else sees the amounts they typed, greyed out, with no Save button and the note "Budget is locked. Ask an admin to change it." The Total box still needs `view_event_amounts`. An empty budget stays open. Events that already had a budget are locked from now on.
- **Admins are notified** when a budget is saved for the first time (super users and `marketing.admin` holders, except the person who saved). In-app + push. It needs a lookup on the HRMS side: `GET {HRMS}/permissions/holders/?code=marketing.admin` returning `{"success": true, "users": [{"user_id": 1, "employee_id": 2}]}` (super users included). Until that exists the lookup returns nobody and no notification is sent; saving is never blocked.
- **Combined budget report needs its own permission** `marketing.create_event_budget_report`: the "Create Budget" bar on the Events list is hidden and the report page is blocked without it (the server also refuses the "combined" export log). Budget for a single event is not affected. Note: the report files themselves are built in the browser, so the permission stops the page and the button, not a determined user calling the API for event data.
- **Employee picker on events** (Employees / travel / hotel dropdowns) now works with `marketing.create_events` or `marketing.edit_events`; before, it also needed `marketing.view_domain`. Files: `au-marketing-api/app/routers/employees.py`
- **Removed the production-team travel alert.** The "Days Before Exhibition (for production team)" field on the Travel tab, the alert sent on save, and the daily `send_travel_reminders` job are gone. The `travel_days_before` / `travel_notification_sent` columns stay (no migration), old values are just no longer used. Files: `pages/EventDetailPage.tsx`, `au-marketing-api/app/routers/events.py`, `au-marketing-api/app/scheduler.py`
- **Delete icons now ask first.** On the event page the trash icon on a space-booking payment, a stall vendor, a local travel entry and a gift removed the row immediately. Each now opens a "Delete this …?" popup. Files: `pages/EventDetailPage.tsx`
- **Stall Design:** removed the "PO Status / Create PO" box (it only flipped a flag, nothing was created). The selected vendor line stays; the saved flag is untouched in old events.
- Files: `au-marketing-api/app/routers/events.py`, `au-marketing-api/app/event_budget.py`, `au-marketing-api/app/rbac.py`, `au-marketing-api/tests/test_event_budget.py`, `pages/EventBudgetPage.tsx`, `pages/EventsListPage.tsx`, `App.tsx`, `pages/EventDetailPage.tsx`

### Rev 30 — 2026-12-02 (v1.5.5) — [Issue]
- **New Event form: Domain dropdown no longer limited to the person's own domain / region.** Someone in no domain (or without the view-domain permission) got an empty list and could not create an event. New endpoint `GET /api/events/domain-options` (needs `marketing.create_events`) returns every active domain the person may create in; Export domains appear only for the Export head, a super user or a holder of `marketing.create_export_events`. The form uses it instead of the Domains list.
- Edit form still reads the domain name from the Domains list, so a person without view-domain permission sees "Loading domain..." there (not changed).
- Files: `au-marketing-api/app/routers/events.py`, `lib/marketing-api.ts`, `pages/EventFormPage.tsx`

### Rev 29 — 2026-12-02 (v1.5.5) — [Revision]
- **Who sees which events changed.** Domestic events: everyone with `marketing.view_events` sees all of them (the old domain / region / "only events you're on" limits no longer apply to events). Export-domain events: only a super user, that domain's head, or the person who created the event can see them — hidden everywhere (list, open by link, files, lead attribution, exhibition picker, report log, Price Book links). A person with `marketing.create_export_events` sees only the export events they created.
- Removed the now-unused `apply_event_scope` / `can_access_event` helpers from `scope.py`; `ROLE_SCOPING_RULES.md` section 4 rewritten.
- Files: `au-marketing-api/app/scope.py`, `au-marketing-api/app/routers/events.py`, `exhibitions.py`, `price_book.py`, `au-marketing-api/tests/test_event_visibility.py`, `ROLE_SCOPING_RULES.md`

### Rev 28 — 2026-12-02 (v1.5.5) — [Revision]
- **Roadshow and seminar now copy the exhibition's tabs.** Booking & Design holds Space / **Table** (roadshow) / **Venue** (seminar) Booking plus Stall Design and Banner Design for every type. Roadshow gains Machine Transportation and "Roadshow Supplies"; seminar has "Seminar Supplies" and "Lecturer Expense" (was Speaker Expense). The separate roadshow table-booking tab and the seminar-booking tab are gone; roadshow budget has no sq m (flat Table Booking amount). Old roadshow table costs still count until a booking amount is entered.
- **Food entries need a date** (date picker, shown in the list).
- **Without `marketing.view_event_amounts` (or `marketing.admin`)**: no Analysis tab, no Overall Budget on the event form, no Total budget panel / per-row amounts on the Budget Plan page.
- **Export vs domestic rule.** Events in an Export domain can only be created / edited / deleted by that domain's head, a super user, someone holding the new permission `marketing.create_export_events`, or (edit only) the person who created that event. Server returns 403 otherwise; the Domain picker on the new-event form hides export domains the user can't use. Needs Settings → Domains: Export domain flagged as export with a head set.
- Files: `pages/EventDetailPage.tsx`, `pages/EventBudgetPage.tsx`, `pages/EventFormPage.tsx`, `lib/event-costs.ts`, `lib/marketing-api.ts`, `src/test/event-costs.test.ts`, `au-marketing-api/app/routers/events.py`

### Rev 27 — 2026-12-02 (v1.5.5) — [Revision]
- **Combined budget for roadshows and seminars**, not just exhibitions: tick them on the Events list (the tick boxes and "Create Budget" bar now show for all three types) and get a "Roadshow Budget" or "Seminar Budget" sheet (Excel / PDF) with that type's own columns. One type at a time; the link carries `type=`. Exhibitions are unchanged.
- The single-event Excel / PDF cost report now has detail sheets for **Machine Transportation** (vehicle, number, machines, route), **Food**, **Exhibition Supplies**, **Other Expense** and **Speaker Expense**, for every event type. The Analysis tab already used the same component for all three types.
- Files: `pages/EventsListPage.tsx`, `pages/EventBudgetReportPage.tsx`, `lib/event-costs.ts`, `src/test/event-costs.test.ts`

### Rev 26 — 2026-12-02 (v1.5.5) — [Revision]
- Edit Event: **Overall Budget can no longer be typed**. It shows the total that adds up from the Budget Plan (or "Not set"), with a "Change in Budget Plan" button. The budget only changes from the Budget Plan page, so the Overall Budget and the plan lines can never disagree. The Edit form no longer sends a budget when saving.
- Files: `pages/EventFormPage.tsx`

### Rev 25 — 2026-12-02 (v1.5.5) — [Revision]
- Server totals now follow the same per-type rule as the screen: Stall, Banner and Machine Transportation count only for exhibitions, Table only for roadshows, Speaker only for seminars (both the saved budget and the saved total spent). Nothing changes for normal events; it only matters if a line that doesn't belong to an event's type ever holds a number, so the screen and the saved totals can never disagree.
- Files: `au-marketing-api/app/routers/events.py`

### Rev 24 — 2026-12-02 (v1.5.5) — [Revision]
- Plainer wording on amount boxes in the event page: e.g. "Banner cost (₹)" is now "How much did the banner cost? (₹)"; also space/seminar booking, vendor, tables, trip, vehicle, hotel (per night, final bill, nights), food / supplies / other, speaker fee and the earlier travel / hotel amounts. Words only, nothing else changed.
- Files: `pages/EventDetailPage.tsx`

### Rev 23 — 2026-12-02 (v1.5.5) — [Revision]
- Travel tab: "Days Before Exhibition (for production team)" now shows only for exhibitions, not roadshows or seminars (only exhibitions have a production team). Existing saved values and notifications are untouched.
- Files: `pages/EventDetailPage.tsx`

### Rev 22 — 2026-12-02 (v1.5.5) — [Revision]
- New event type **Seminar** (Add Event form, Events list filter, Budget Plan). A seminar has **Seminar Booking** (amount finalised + payment entries, same screen as Space Booking) and **Speaker Expense** (a list of speakers: name, fee, optional note, optional bills), plus Employees, Travel, Hotel, Gifting, Food, Exhibition Supplies and Other Expense. No stall, banner, table or machine lines. Budget Plan has a flat Seminar Booking amount and a Speaker Expense amount (no area × rate). Counted in totals, Analysis, reports and the audit log.
- Tabs for a seminar: Overview | Seminar (Seminar Booking, Speaker Expense) | People | Costs | Analysis.
- New enum value `seminar`, column `speaker_entries`, file type `speaker_document`: run `alembic revision --autogenerate` + `alembic upgrade head` after deploying the backend.
- Files: `pages/EventDetailPage.tsx`, `pages/EventBudgetPage.tsx`, `pages/EventFormPage.tsx`, `pages/EventsListPage.tsx`, `components/events/EventDrawer.tsx`, `lib/event-costs.ts`, `lib/marketing-api.ts`, `src/test/event-costs.test.ts`, `au-marketing-api/app/models.py`, `schemas.py`, `routers/events.py`

### Rev 21 — 2026-12-02 (v1.5.5) — [Revision]
- Three new cost lines for **exhibitions and roadshows**: **Food**, **Exhibition Supplies** and **Other Expense**. Each has a planned amount in the Budget Plan and its own tab on the event page where you add entries (note, amount, optional bills/files) with Edit and Delete. Counted in spent totals, budget vs spent, Analysis, reports, the audit log, and the yearly exhibition budget (3 more columns).
- Event page tabs are now **one row with every tab visible**, grouped by a small heading and a divider (Booking & Design | People | Costs; Overview and Analysis stand alone). One click opens a tab; the open tab has a blue underline. Roadshows: Booking is Space + Table Booking, no Machine Transport. Analysis still needs `marketing.view_event_amounts`.
- Delete popup for a vehicle now says "vehicle".
- New columns `food_entries`, `supply_entries`, `other_entries` and file types `food_document`, `supply_document`, `other_document`: run `alembic revision --autogenerate` + `alembic upgrade head` after deploying the backend.
- Files: `pages/EventDetailPage.tsx`, `pages/EventBudgetPage.tsx`, `lib/event-costs.ts`, `lib/marketing-api.ts`, `src/test/event-costs.test.ts`, `au-marketing-api/app/models.py`, `schemas.py`, `routers/events.py`

### Rev 20 — 2026-12-02 (v1.5.5) — [Revision]
- New permission **`marketing.view_event_amounts`** (create it in HRMS and give it to the right people; `marketing.admin` and super admin always have it). Without it, the whole **Analysis tab is hidden** (a link straight to it opens Overview), and rupee amounts are hidden on the per-tab budget strip, the cost table, the quick-view drawer and the Events list (Budget shows "% used", Spent column is dropped), and the Excel / PDF report buttons are hidden. They see only percentages and "x% over / under budget". Amounts typed into the Machine, Hotel, Travel and Gifting tabs stay visible. This hides the display only; the amounts are still inside the data the server sends.
- Analysis "Budget vs spent" now uses befui's **budget-bars** (copied, colours swapped): blue under budget, amber from 80%, plain red once over, a pill ("2% used", "Close", "53% over") and, with the amounts permission, spent / left or over under each bar. No vertical lines.
- Files: `components/ui/charts/BudgetBars.tsx`, `components/ui/number-ticker.tsx`, `hooks/useCanSeeEventAmounts.ts`, `components/events/EventAnalysis.tsx`, `components/events/EventDrawer.tsx`, `pages/EventDetailPage.tsx`, `pages/EventsListPage.tsx`, `lib/event-costs.ts`

### Rev 19 — 2026-12-02 (v1.5.5) — [Revision]
- Required fields now show a red star everywhere a text or amount box is marked required (shared Input, so Hotel name, Vehicle number, Amount, etc.). Add Vendor popup got its star too.
- Files: `components/ui/Input.tsx`, `pages/EventDetailPage.tsx`

### Rev 18 — 2026-12-02 (v1.5.5) — [Revision]
- Event page: the 10 tabs across the top became a menu down the left side, with the amount spent shown beside each cost section (Machine Transportation, Hotel, Travel etc.). On small screens the menu goes back to a scrolling row. Content and behaviour of each section unchanged.
- Files: `pages/EventDetailPage.tsx`

### Rev 17 — 2026-12-02 (v1.5.5) — [Revision]
- Events list: the pencil icon now opens the event page with all its tabs (same place where machines, travel, hotels etc. are edited), not the short details-only form. The details form is still reachable from the "Edit" button inside the event page. Quick-view drawer lost its duplicate Edit button (it still has "Open").
- Files: `pages/EventsListPage.tsx`

### Rev 16 — 2026-12-02 (v1.5.5) — [Revision]
- Machine Transportation now works by **vehicle**: add a vehicle (type + number, From / To, amount, files) and list any number of machines inside it. Add as many vehicles as needed. Amount is per vehicle. Old one-machine entries show as a vehicle with one machine and still save fine. No database change.
- Files: `pages/EventDetailPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/events.py`

### Rev 15 — 2026-12-01 (v1.5.4) — [Revision]
- New **Machine Transportation** cost for exhibitions only (not roadshows). Budget Plan has a new "Machine Transportation" amount line, and the event has a new "Machine Transportation" tab.
- Each machine is added in a popup (Save / Cancel): machine name, optional From / To, amount, and any number of optional files. Saved entries show as read-only lines with Edit and Delete; deleting also deletes its files.
- Counted in spent totals, budget vs spent, the Analysis charts, the Excel/PDF reports and the audit log. The yearly exhibition budget gets one extra column.
- New column `machine_transports` and file type `machine_document`: run `alembic revision --autogenerate` + `alembic upgrade head` after deploying the backend.
- Files: `pages/EventDetailPage.tsx`, `pages/EventBudgetPage.tsx`, `lib/event-costs.ts`, `lib/marketing-api.ts`, `src/test/event-costs.test.ts`, `au-marketing-api/app/models.py`, `schemas.py`, `routers/events.py`

### Rev 14 — 2026-12-01 (v1.5.3) — [Revision]
- Travel, Local Travel and Hotel & Accommodation are now separate in budgets, spent totals, reports and the audit log. Tabs: "Travel & Local Travel" and "Hotel & Accommodation".
- Travel: trips (Flight / Train / Bus) with optional From/To, date, who is travelling, amount, and many tickets and invoices per trip. Local Travel: price per entry, many optional files.
- Hotel: several hotels, each with name, address, rooms (price per night x nights, who stays), final billed amount and many invoices. Counted as the final billed amount if entered, else the room total.
- Old data kept: combined travel/hotel amounts stay under Travel (editable "earlier amount"), old hotel name/guests become the first hotel, old tickets stay listed.
- New columns `travel_trips`, `hotel_stays` and file types `trip_ticket`, `trip_invoice`, `hotel_invoice`: run `alembic revision --autogenerate` + `alembic upgrade head` after deploying the backend.
- Trips and hotels are added and edited in a popup form (Save / Cancel); saved entries are read-only lines with Edit and Delete. Tickets and invoices are picked in the popup and uploaded when the entry is saved.
- The open tab is kept in the address (`?tab=hotel`), so a refresh stays on it. Employees are picked from a searchable tick-box dropdown (new `components/ui/MultiCombobox.tsx`). Deleting a trip or hotel names it and deletes its uploaded files too.
- Analysis tab: headline numbers (budget, spent, remaining, cost per person) with a budget-used bar, plus charts: spend donut, budget vs spent, space booking payments, travel by type, hotels, leads donut and return on spend (new `components/events/EventAnalysis.tsx`). Tables and Excel/PDF reports unchanged.
- Analysis charts now use befui chart components (copied and recoloured to this app's classes into `components/ui/charts/`: PieChart, BulletChart, BarList, FunnelChart, ProgressRing, KpiStrip) instead of recharts; no new package.
- Cost report graphs (PDF and Excel) restyled to match: Budget vs Spent as bullet bars (red when over budget), Where the Money Went as a pie, and a new Space Booking Payments split bar when payments exist.
- New **Price Book** page (Events > Price Book button): saved hotel room prices (per night, by people in the room) and gift prices, with add/edit/delete. Needs HRMS permissions `marketing.view_price_book`, `marketing.create_price_book`, `marketing.edit_price_book` and `marketing.delete_price_book`. New table `price_book_entries` (created automatically on backend start). Sidebar: Events becomes an expandable group (All Events, Price Book) for people who have the view permission. Prices are added automatically when an event is saved (hotel rooms by people in the room, gifts per piece; the same price is not added twice, a changed price is added as a new row) and a "Fill from events" button adds them from events saved earlier. Each row shows its source event. Migration adds `source_event_id` and `source_event_name`. Clicking a Price Book row, or an event on the Events list (name, row or eye icon), opens a side drawer for a quick look; the full event page is one button away. Price Book also shows the date (start date of the source event), the hotel invoice files from that stay (count in the table, open or download in the drawer), and keeps a separate row per event. While adding a hotel or gift on an event you can pick a saved one, and the saved price per room size is offered. Migration adds `source_entry_id`. Fixes: a room nobody is in is not added; a changed or removed hotel/gift price replaces/removes the event's old row (rows added by hand and other events untouched); a lock stops two saves from adding the same row; people without access to an event see "Another event" instead of its name and invoice file names; the event form's saved-price dropdowns use a slim suggestions endpoint (no event names), open to anyone who can edit events.
- Files: `pages/EventDetailPage.tsx`, `pages/EventBudgetPage.tsx`, `lib/event-costs.ts`, `lib/marketing-api.ts`, `src/test/event-costs.test.ts`, `au-marketing-api/app/models.py`, `schemas.py`, `routers/events.py`

### Rev 13 — 2026-11-30 (v1.5.3) — [Revision]
- Design revisions (stall and banner): newest first with Latest label and upload date, Mark as Final (one per stall vendor, one for the banner), actions aligned right. Banner files now number Rev 1, 2, 3 (older ones numbered by upload order when shown). No migration.
- Files: `pages/EventDetailPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/routers/events.py`

### Rev 12 — 2026-11-30 (v1.5.3) — [Revision]
- Space Booking: invoice upload (multiple files) on each payment entry; entries now have a fixed id; an entry with invoices cannot be deleted until they are removed. Date box narrowed. "Amount spent" renamed to "Amount Finalized (₹)".
- `migrations/env.py`: autogenerate no longer drops tables that have no model in the code (it tried to drop the stashed Production Work Order tables).
- New file type `space_invoice`: run `alembic revision --autogenerate` + `alembic upgrade head` after deploying the backend.
- Files: `pages/EventDetailPage.tsx`, `lib/event-costs.ts`, `lib/marketing-api.ts`, `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/events.py`

### Rev 11 — 2026-11-30 (v1.5.3) — [Revision]
- Space Booking: Vendor Name box replaced by a read-only Exhibition Name; "PI Sent to Accounts" checkbox removed. Reports no longer show the space booking vendor. Saved data is kept.
- Files: `pages/EventDetailPage.tsx`, `lib/event-costs.ts`

### Rev 10 — 2026-11-30 (v1.5.3) — [Issue]
- Event employees showed as "Employee #N". New name lookup reads every HRMS employee (200 per request, only the pages that exist, cached 10 minutes). Employee page size limit raised to 200. The event add-employee search now includes on-notice staff.
- Needs backend and frontend deployed together; HRMS v2.4.7.
- Files: `au-marketing-api/app/routers/employees.py`, `au-marketing-api/app/rbac.py`, `lib/marketing-api.ts`, `pages/EventDetailPage.tsx`, `pages/EventFormPage.tsx`

### Rev 9 — 2026-11-28 (v1.5.3) — [Revision]
- More signing space above Prepared by / Approved by in the PDF and Excel exports.
- Files: `lib/event-costs.ts`

### Rev 8 — 2026-11-28 (v1.5.3) — [Issue]
- Rev 7's Excel/PDF were reported as confusing; replaced with a plain budget document. Excel: one "Budget" sheet, no pictures, live formulas (row totals, column totals, SUMIF quarterly summary, share %, Over/Under), frozen headings, repeat-on-print headings, fit to one page wide, page-number footer, sign-off.
- PDF: table first (yearly: grouped by Apr–Mar quarter with subtotals), notes for missing / single-figure budgets, one small cost chart only when there are 2+ amounts, page numbers, Prepared by / Approved by.
- Files: `lib/event-costs.ts`, `src/test/event-costs.test.ts`

### Rev 7 — 2026-11-28 (v1.5.3) — [Revision]
- Events list: financial year (Apr–Mar, by start date) filter; tick exhibitions (or "Select all") and **Create Budget** opens a preview of one combined budget with Excel/PDF download. Planned budgets only, never actual spend; exhibitions without one show "No budget yet" with an Add budget link. Nothing is stored. The list now loads all matching events and pages in the browser.
- All three exports (combined budget, event budget plan, cost report) redesigned: headline figures, bar charts, styled tables. Excel has Summary + Details sheets; its charts are pictures, so they do not update when cells are edited.
- Budget Plan column heading "Quantity" renamed to "Details".
- Files: `lib/event-costs.ts`, `pages/EventsListPage.tsx`, `pages/EventBudgetReportPage.tsx`, `pages/EventBudgetPage.tsx`, `lib/marketing-api.ts`, `App.tsx`, `src/test/event-costs.test.ts`

### Rev 6 — 2026-11-28 (v1.5.3) — [Revision]
- Budget Plan page: **Download Excel** / **Download PDF** (exports on-screen values). Analysis report upgraded from CSV to styled `.xlsx`; PDF uses the same layout. One `ReportDoc` model drives both. New dependency `exceljs` (lazy-loaded).
- Files: `lib/event-costs.ts`, `pages/EventBudgetPage.tsx`, `pages/EventDetailPage.tsx`, `package.json`, `package-lock.json`

### Rev 5 — 2026-11-28 (v1.5.3) — [Revision] + [Issue]
- New **Budget Plan** step (`/events/:id/budget`) after Create Event, also reachable from a "Budget plan" button on View Event: space = area (sq m) x price per sq m; travel & hotel = number of people (info only) + one total budget; single amounts for the rest. Plan total is saved as the event budget (computed server-side). All optional/skippable.
- Space Booking tab: actual area x price auto-calculates the total (old saved totals stay until both are entered). Travel and Hotel tabs merged into one.
- Analysis and reports: Planned / Actual / Difference with over/under budget.
- [Issue] fix: saving one tab erased unsaved typing in other tabs. Unsaved edits are now included in every save, auto-saved on tab switch / End Event / leaving the page; refresh/close warns.
- **Same pending migration** as Rev 4, now also `budget_plan`, `space_booking_area`, `space_booking_rate`.
- Files: `pages/EventBudgetPage.tsx`, `pages/EventDetailPage.tsx`, `pages/EventFormPage.tsx`, `App.tsx`, `lib/event-costs.ts`, `lib/marketing-api.ts`, `au-marketing-api/app/{models,schemas}.py`, `au-marketing-api/app/routers/events.py`

### Rev 4 — 2026-11-28 (v1.5.3) — [Revision]
- No budget box when creating an event. After create, View Event opens as before and costs are entered in the existing event tabs (no popup). Create/Edit form keeps its original layout. Employees are no longer asked at create; add them via Edit. Budget = automatic total of all costs ("Final budget" once the event is ended). Events that already have a typed budget keep it (and can still edit it).
- Stall vendors now have a cost (the selected vendor's cost counts) and Banner Design has a cost field; both were missing from totals and showed ₹0 in Analysis.
- Analysis tab: **Excel report** (CSV) and **PDF report** (print page → Save as PDF). One shared cost calculation in `lib/event-costs.ts`.
- **Migration needed** (new `banner_cost` column): `alembic revision --autogenerate` + `alembic upgrade head` before running the new backend.
- Files: `lib/event-costs.ts`, `pages/EventFormPage.tsx`, `pages/EventDetailPage.tsx`, `pages/EventsListPage.tsx`, `lib/marketing-api.ts`, `au-marketing-api/app/{models,schemas}.py`, `au-marketing-api/app/routers/events.py`

### Rev 3 — 2026-08-30 (v1.3.0) — [Issue]
- **Events were never role-scoped.** `ROLE_SCOPING_RULES.md` §4 has always said exhibitions/roadshows are domain-scoped (domain head → their domain, employee → only events they're on, etc.), but `GET /api/events/` had **no scope filter at all** — every user with `marketing.view_events` saw every event in every domain, and could open any of them by ID. Now enforced.
- New `apply_event_scope()` / `can_access_event()` in `au-marketing-api/app/scope.py` (events have `domain_id` but no `region_id`, so they need their own helper): super = all; domain head/coordinator = their domain(s); region head/supervisor/coordinator = the domain(s) their region(s) belong to; plain employee = only events where their id is in `selected_employee_ids` / `travel_employee_ids` / `hotel_employee_ids`, or that they created.
- Applied to `GET /api/events/`, `GET /api/events/{id}` (out-of-scope → 404, so IDs can't be probed), `GET /api/events/{id}/lead-attribution`, and the event file-download endpoint.
- `GET /api/exhibitions/active` (the picker endpoint for the in-app card modal **and** the external scanner app) is now scoped too, but at **domain level for every role including employees** (`strict_employee=False`) — so a booth worker who isn't formally on the event still sees their domain's live exhibitions in the picker.
- **Create is intentionally NOT domain-restricted**: `marketing.create_events` alone lets you create an event in any domain (per the decision to keep creation open for that permission). Edit/delete keep their existing permission gates; a non-super user can only reach an event they can already see.
- Frontend: the Events list and detail page inherit scoping automatically (they render whatever the API returns; an out-of-scope id already redirects to the list with a toast). The **Visiting Cards** modal's exhibition picker was switched from `getEvents()` (now employee-strict) to a new `getActiveExhibitions()` → `GET /api/exhibitions/active` (domain-level), so it stays populated for employee-role staff. New `getActiveExhibitions()` method + `ExhibitionLite` type in `lib/marketing-api.ts`.
- No migration.
- Files: `au-marketing-api/app/scope.py`, `au-marketing-api/app/routers/events.py`, `au-marketing-api/app/routers/exhibitions.py`, `lib/marketing-api.ts`, `pages/VisitingCardContactsPage.tsx`, `ROLE_SCOPING_RULES.md`

### Rev 2 — 2026-08-30 (v1.3.0) — [Revision]
- **Per-exhibition lead attribution & ROI.** You can now see how many leads (and how much value) came from a given exhibition. Chain: `exhibition_id` was added to `contacts` and `leads` (both nullable FKs to `events`). When a visiting card is converted to a Contact, its exhibition carries over. When a Lead is created for a contact that has an exhibition, the Lead inherits it (unless the caller sets one explicitly). `LeadCreate`/`LeadUpdate`/`ContactCreate`/`ContactUpdate` all accept `exhibition_id`; responses include `exhibition_name`.
- **New endpoint** `GET /api/events/{id}/lead-attribution` — returns the attributed leads plus roll-ups: total/open/won/lost counts, open-pipeline value (Σ potential_value of open leads), won value (Σ closed_value of won leads), and total potential. Gated by `marketing.view_events`, not role-scoped (matches the rest of the event detail view).
- Frontend: the event **Analysis tab** gets a "Leads from this Exhibition" section — 4 stat tiles (leads, open pipeline, won value, return-vs-spend multiple) and a table of the leads, each row linking to the lead.
- **Not wired yet:** there is no exhibition picker on the Lead form or Contact form in this rev — attribution flows automatically via the card→contact→lead chain, or can be set through the API. Manual pickers on those two forms are a follow-up.
- **Migration:** three new nullable columns — `visiting_card_contacts.exhibition_id`, `contacts.exhibition_id`, `leads.exhibition_id` — all picked up by a plain `alembic revision --autogenerate` + `alembic upgrade head`.
- **Perf note:** `exhibition_name` on the Lead/Contact responses is a model `@property` that lazy-loads the event; it only fires for rows that actually have an `exhibition_id`, but a `joinedload` on the leads/contacts list endpoints is a sensible follow-up if exhibition tagging becomes common.
- **Import placement:** `ExhibitionEvent` is imported at the **top** of `leads.py` (not inside `create_lead`/`update_lead`). A function-local `from app.models import …` makes *every* name it lists function-local for the whole function, which had already bitten this file's sibling name `EmployeeRegionAssignment` on the server (an `UnboundLocalError` in `create_lead` — see ISSUES.md).
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/events.py`, `au-marketing-api/app/routers/contacts.py`, `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/routers/visiting_card_contacts.py`, `lib/marketing-api.ts`, `pages/EventDetailPage.tsx`, `pages/VisitingCardContactsPage.tsx`

### Rev 1 — 2026-08-30 (v1.3.0) — [Issue] + [Revision]
- **[Issue] Travel spend was always ₹0.** The event Travel tab only let you upload plane/train tickets as files — there was no field for what the travel actually cost. So the Analysis tab's "Travel" expense row was hard-coded to ₹0 and the backend's `total_spent` formula skipped travel entirely, understating every event's real spend. Added a single **Travel Cost (₹) — flights / tickets** amount on the Travel tab (mirrors how Hotel Cost already works), saved with the existing "Save Travel" button, fed into the Analysis breakdown and into the backend `total_spent` recalculation. Already-saved events show ₹0 for travel until someone opens the tab and enters the figure — no backfill possible since the number was never captured.
- **[Revision] Show uploaded file names.** On the Travel tab each assigned employee now shows the actual name of their uploaded ticket file (with preview + download inline) instead of just a green "Ticket Uploaded" badge; the separate bottom "Uploaded Tickets" list is removed as redundant. Every file-upload control on the page (stall design, banner design, travel tickets, local travel proofs) now shows "Uploading <filename>… NN%" while the upload is in flight instead of a bare progress bar.
- **Migration:** new `events.travel_cost` column — picked up by a plain `alembic revision --autogenerate` + `alembic upgrade head` on production, no hand-written migration.
- Files: `au-marketing-api/app/models.py`, `au-marketing-api/app/schemas.py`, `au-marketing-api/app/routers/events.py`, `lib/marketing-api.ts`, `pages/EventDetailPage.tsx`

---

## API Reference Documentation

### Rev 1 — 2026-08-30 (v1.3.0) — [Revision]
- **New `docs/api/` folder — a full HTTP reference for every Marketing API endpoint**, written so a person or an AI assistant can look up an endpoint and see its required permission, path/query params, and example request + response bodies without reading router source. One Markdown file per resource group (Leads, Orders, Events, …) plus an index `README.md` listing all 206 endpoints across 29 groups.
- Generated by `docs/api/generate_api_docs.py` from two sources: a snapshot of the live API's OpenAPI schema (`docs/api/openapi.json`, refreshed via `curl http://localhost:8003/openapi.json`) for paths/params/schemas, and a parse of `au-marketing-api/app/routers/*.py` to recover each route's `require_permission(...)` code (FastAPI doesn't put that in the schema). Response examples are synthetic (generated from schema types, nesting capped at 4 levels) and deduped into a per-file "Models" section. Everything except the script and the snapshot is generated — regenerate, don't hand-edit.
- Snapshot is API v1.2.10, so anything shipped after that deploy (the `events.travel_cost` field, the `exhibition_id` fields, the `GET /api/events/{id}/lead-attribution` endpoint) shows up only after the deploy + a re-run of the generator.
- Linked from `docs/README.md`.
- Files: `docs/api/generate_api_docs.py`, `docs/api/openapi.json`, `docs/api/*.md` (generated), `docs/README.md`

---

## HRMS Daily Service Reports & Expenses

> Separate from the Marketing "DSR (Daily Status Reports)" page above — this is the HRMS Indoor/Outdoor Daily Service Report + Daily Expense Report module, integrated per `docs/DSR_MODULE_INTEGRATION.md`.

### Rev 12 — 2026-10-19 (v1.4.7) — [Revision]
- **Indoor DSR: new "Store and Purchase" department** (after PLC) with its 19 task types (Purchase Requisition … Vendor Follow up, Local Visits, Outdoor - Vendor Visit, Meeting with Vendor in Office, etc.), copied from the updated `docs/DSR_MODULE_INTEGRATION.md` §9.3 so the saved values match HRMS.
- Files: `lib/dsr-options.ts`, `src/test/dsr-options.test.ts`

### Rev 11 — 2026-10-04 (v1.4.5) — [Revision]
- **Indoor, Outdoor and Expense forms take several entries in one submission, matching the updated HRMS guide (2026-10-03).** Employee and date are entered once (Expense: each day has its own date); below them each task / visit / day is a row. Finished rows fold into a summary line (number, title, `Department › Task Type · start – end (duration)` or company / reason, or date · destination · total) with a pencil and a trash; the open row ends with a green **Done** that validates it; **Add another task / visit / day** appends a row (a new task's Start Time pre-fills with the previous End Time, a new expense day is the next date). Indoor shows "Total: X hours" (summed; tasks may run in parallel, so overlapping times are allowed, as in the updated guide); Expense shows "Total of all days". Editing a saved report is still one record. "Create DSR from lead activity" fills the open task.
- **Saving:** the HRMS API still takes one record per call, so a submit calls it once per row, in order, and stops at the first failure — rows already saved are removed from the screen, the rest stay with a message ("2 of 3 saved. '…' failed: … Fix it and submit again."), so nothing is lost or filed twice. Unlike the HRMS web form this is **not all-or-nothing**, and the approver gets one notification per row (not one per submission). No backend change.
- **Outdoor rule aligned with the guide:** a visit now needs a Company Name **or** a Reason for Visit (at least one) instead of requiring the company name; the star on Company Name is gone and a one-line hint says so. Entry pencil / trash buttons are 40 px with 20 px icons, as in the HRMS form.
- Files: `components/dsr/EntryRows.tsx` (new), `components/dsr/DSRForm.tsx`, `components/dsr/ExpenseForm.tsx`, `lib/dsr-helpers.ts`

### Rev 10 — 2026-09-28 (v1.4.2) — [Revision]
- **Guide updated for reuse:** added **§10 "React reference implementation — S&M Hub"** to `docs/DSR_MODULE_INTEGRATION.md` (+ a pointer near the top) so another React module can build the identical DSR UI: routes/navigation, files and their jobs, the shared permission function and hours rule (verbatim), display conventions (dd/mm/yyyy, employee code/"Staff", badges, Format label, tab styles, counts), create/history/pending/To-Do page behaviour, the API gaps we work around, the optional "DSR from activity" pattern with `Lead log #id` duplicate protection, and the tests to copy.
- Our copy only (per the user). ⚠️ Re-copying the guide from the HRMS repo will drop §10 — re-add it after any re-copy.
- Files: `docs/DSR_MODULE_INTEGRATION.md`

### Rev 9 — 2026-09-28 (v1.4.2) — [Revision]
- **Matched HRMS's real screens** (user-supplied screenshots + `templates/employees/daily_service_report_view.html` / `daily_service_report_list.html` in the local HRMS repo):
  - **DSR History back to HRMS's 4 tabs** (Indoor, Outdoor **(Marketing View)**, Expense Report, Pending My Approval) with a **count on every tab**; title "Daily Service Report History & Log"; "‹ Back to Dashboard" + "+ Log New DSR"; fixed **"Format: DSR 2025-26"** label (hard-coded in HRMS, `DSR_FORMAT_LABEL`); Reset Filters with refresh icon; employee filter shows "Name (code or Staff)".
  - Table: dates **dd/mm/yyyy**, Employee cell = name + employee code (or "Staff"), Task Details with **Department** (blue) and **Task Type** (grey) badges.
  - Log DSR page: "‹ Back to Dashboard", Format label on the form card, **Employee box always shown** ("Name (Me)"; editable only for people allowed to file for others).
- **My Tasks / Tasks I Assigned moved off DSR History to their own "My To-Do" page** (`/my-todo`, sidebar "Work & Approvals → My To-Do"), like HRMS's separate /todo/ page. Assign DSR Task now lands on My To-Do → Tasks I Assigned.
- Kept our Edit action (HRMS has none — guide note E).
- Known difference: HRMS shows **all employees'** reports by default to `dsr.view_all` users; its list **API** returns one employee at a time, so ours defaults to your own and uses the employee filter for others.
- Files: `pages/DailyServiceReportsPage.tsx`, `pages/DailyServiceReportFormPage.tsx`, `pages/MyTodoPage.tsx` (new), `App.tsx`, `components/dsr/DSRHistoryTable.tsx`, `components/dsr/PendingApprovalsPanel.tsx`, `components/dsr/DSRForm.tsx`, `components/dsr/useEmployeeOptions.ts`, `components/ui/Sidebar.tsx`, `lib/dsr-options.ts`

### Rev 8 — 2026-09-28 (v1.4.2) — [Revision]
- **Pending My Approval tab** (guide §3.7 / §9.7, new HRMS `GET /dsr/pending-approval/` + `/expense/pending-approval/`): a tab on DSR History listing every Indoor DSR, Outdoor DSR and Expense Report waiting on *my* decision across all employees, in **one table** sorted by date with a coloured Type badge, a count on the tab and a "N waiting on you" pill, search only, ✓ Approve / ✗ Reject (shared modals, no Delete), "You're all caught up!" when empty; an actioned row disappears. Shown only when something is (or was, this visit) waiting — non-approvers never see it. Approvers no longer need `dsr.view_all` to act.
- **Sidebar badge**: orange count next to "View DSR History" (links straight to the pending tab when > 0); refreshes every 5 min and right after any approve/reject (`DSR_PENDING_CHANGED_EVENT`). Approvers get the link even without DSR view permissions.
- **Assign DSR Task now creates HRMS To-Do tasks, not DSRs** (guide §9.3, HRMS behaviour changed 2026-09-28): pick **one or more** employees (checkbox list with search), Task Title, Description, **Complete By** date (required, default today) + time (default 18:00) → `POST /todo/create/` with `employee_ids` (one independent task + notification each). HRMS creates the DSR when the assignee marks the task done. Needs only `dsr.assign_task` now; the Employee picker on the normal Indoor/Outdoor form still needs `assign_task` + `view_all` (`canFileDSRForOthers`, the DSR create API still checks view_all).
- **My Tasks tab**: my HRMS To-Do tasks (Pending/Completed/All, search) with Assigned by, Complete by (red + "Overdue by …" when late), status badge; **Mark done** (confirm → `POST /todo/<id>/complete/`, HRMS creates the DSR, toast shows its id), **Edit** (title/description/deadline, pending only) and **Delete**. Count badge on the tab.
- **Tasks I Assigned tab** (with `dsr.assign_task`): pick an employee → the tasks I gave them (filtered by `assigned_by` when HRMS sends it) with Edit/Delete. No "reopen" — the HRMS API doesn't have one.
- Files: `lib/hrms-rbac.ts` (pending + To-Do client methods and types), `lib/todo-helpers.ts` (new), `lib/dsr-helpers.ts`, `components/dsr/PendingApprovalsPanel.tsx` (new), `components/dsr/TasksPanel.tsx` (new), `components/dsr/AssignDSRForm.tsx`, `components/dsr/useEmployeeOptions.ts`, `pages/DailyServiceReportsPage.tsx`, `pages/DailyServiceReportFormPage.tsx`, `components/ui/Sidebar.tsx`, tests `src/test/hrms-dsr-api.test.ts`, `src/test/dsr-helpers.test.ts`, `src/test/todo-helpers.test.ts` (new)

### Rev 7 — 2026-09-25 (v1.4.2) — [Issue]
- **No more duplicate DSRs from lead activity.** Clicking "Create DSR from lead activity" again for the same day re-offered every log, so the same log could become two DSRs. Now each DSR created from a log ends with a reference line **"Lead log #<id>"** (stored in HRMS, so no database change). When the box opens it loads the user's Indoor DSRs for that day (`GET /dsr/?filter_date=&type=indoor`) and **locks** any log that already has one — greyed out, unticked, can't be re-ticked, badge "Already in DSR · <status>"; header says how many are skipped; Create stays disabled until the check finishes.
- DSRs created before the reference line existed are matched by their exact generated title. Rejected (and outdoor) DSRs don't count, so a rejected log can be submitted again; deleting a DSR in HRMS frees its log automatically.
- Files: `lib/dsr-from-lead-logs.ts` (`leadLogRef`, `existingDSRsForLogs`), `components/dsr/CreateDSRFromLeadsModal.tsx`, `src/test/dsr-from-lead-logs.test.ts`

### Rev 6 — 2026-09-25 (v1.4.2) — [Revision]
- **One DSR per lead log** (user request — replaces Rev 4/5's one-combined-DSR-per-day). "Create DSR from lead activity" now lists each of the day's lead logs as its own row with a tick box and its **own Start / End Time** (Start = when it was logged, End = +30 min by default so nothing falls back to HRMS's 8-hour default; overnight allowed; duration shown per row). **Create N DSRs** submits one HRMS DSR per ticked row; any that fail stay in the box with the error so they can be retried, the rest still go through.
- Each DSR carries the log itself: Title "Company — what was logged", Task Type from the log type (Call/Contacted/Email/Contacted different person → Calling, Quotation submitted → Quotation, Meeting → Meeting), Description = "<type>: <log title>", the log's notes, and "Contact: name, phone, email"; Calling Details from the log's contact. **DSR History's Task Details** now keeps those line breaks (`whitespace-pre-line`) so the logged content reads as written.
- "Just fill the form" stays for editing a single ticked log before submitting.
- Note: HRMS stores hours to 0.1 h, so e.g. 10:00–11:15 is saved as 1.3 h (shown as "1 hour 18 minutes") — same rounding as the HRMS web form.
- Files: `lib/dsr-from-lead-logs.ts` (per-log builder replaces the daily combiner), `components/dsr/CreateDSRFromLeadsModal.tsx`, `components/dsr/DSRForm.tsx`, `components/dsr/DSRHistoryTable.tsx`, `src/test/dsr-from-lead-logs.test.ts`

### Rev 5 — 2026-09-24 (v1.4.2) — [Revision]
- **"Create DSR from lead activity" now submits in one click + confirm.** User feedback: after Rev 4's button filled the form, nothing appeared in DSR History (the user expected the click itself to create the DSR; Rev 4 only pre-filled and waited for Submit). The button now opens a confirm box showing the date, companies, one line per log and editable Start/End Time with live duration; **Confirm & Submit** creates the DSR in HRMS right away and goes to DSR History. **Just fill the form** keeps the old behaviour (copy into the form to edit first). With a single log there's no end time; the box warns that HRMS will record 8 hours unless one is added.
- Files: `components/dsr/CreateDSRFromLeadsModal.tsx` (new), `components/dsr/DSRForm.tsx`

### Rev 4 — 2026-09-24 (v1.4.2) — [Revision]
- **"Fill from lead activity" on the Indoor DSR form**: one click pre-fills the day's DSR from the user's own lead logs on the form's date — Department "Marketing", Task Type = most common kind of work (Calling / Quotation / Meeting), Title = companies worked on ("Lead follow-ups: A, B, C +N more"), Description = one line per log (time · type · company — title (contact)), Start/End Time = first/last log (End left blank if there's only one moment), Calling Details from the most recent log with a contact. The user reviews and submits — one DSR per day, one approval (chosen over auto-creating a DSR per log, which would flood approvers and record 8 h per DSR).
- Only work logs count: call, contacted, email, meeting, contacted different person, quotation submitted — system entries (lead edit, status change) are skipped. Only shown when creating your own report (not on edit, not when filing for another employee) and only with `marketing.view_lead`.
- **Backend: new `GET /api/leads/activities/mine?start=&end=`** (`marketing.view_lead`) — the current user's own work logs in a time range, oldest first, with lead display name and company (customer company, else contact's organization). The client sends its local day boundaries, so no server timezone guess. Read-only, no schema change / no migration; needs a backend redeploy.
- Files: `au-marketing-api/app/routers/leads.py`, `au-marketing-api/app/schemas.py`, `lib/marketing-api.ts`, `lib/dsr-from-lead-logs.ts` (new), `components/dsr/DSRForm.tsx`, `src/test/dsr-from-lead-logs.test.ts` (new)

### Rev 3 — 2026-09-24 (v1.4.2) — [Issue]
- **Hours now come from Start/End Time instead of a typed box.** The guide (updated §3.2, §9.3 note C) confirms the HRMS API saves whatever `hours` it's sent — defaulting to **8.0** — and ignores the times; only the HRMS web form calculates it. Our form had a separate Hours box, so a report with times but no Hours was saved as 8 hours regardless of the actual times. Now Hours is computed client-side exactly like HRMS (end − start, rounded to 0.1 h; End earlier than Start = overnight shift, +24 h) and sent with the report. With no times, nothing is sent and HRMS's 8-hour default applies, as on the web form.
- Live **"Duration: X hours Y minutes"** line under Start/End Time (marks overnight shifts); on edit of a report without times it shows the currently recorded hours.
- Removed the "End time must be after start time" check (overnight shifts are valid); only identical Start/End is rejected.
- History table **Hours** cell now reads like HRMS: "09:00 - 17:30" over "(8 hours 30 minutes)", or just "8 hours" without times (singular/plural, "30 minutes" for sub-hour).
- Already-saved reports with a wrong Hours value are left as-is; editing one recalculates Hours from its times.
- Files: `lib/dsr-helpers.ts` (`hoursBetween`, `hoursToWords`, `formatTimeRange`), `components/dsr/DSRForm.tsx`, `components/dsr/DSRHistoryTable.tsx`, `src/test/dsr-helpers.test.ts`

### Rev 2 — 2026-09-24 (v1.4.2) — [Revision]
- **Matched the HRMS screens (guide §9)** after the guide gained a verbatim UI reference, and **added Approve/Reject** (new HRMS API §3.5/§3.6/§8.3 — the guide's checklist now requires all six actions).
- **History page (`/daily-service-reports`, "DSR History") is now a table**, not cards: Indoor DSR / Outdoor DSR (OD Plan & Visit) / Expense Report tabs (`?tab=`); filter bar with search (client-side), date, status, Employee filter (only with `dsr.view_all` / `expense_report.view_all`) and Reset Filters; two-tier headers — Indoor "Calling Details" (6 cols), Outdoor "Contact Details" (4 cols) with Visit Plan / Reason / Appointment badges inside the "Visit Details" cell, Expense flat with all 7 amounts + Total; guide's Approved/Rejected/Pending badges; 15 rows/page (client-side — the HRMS list isn't paginated).
- **Approve / Reject**: ✓/✗ per pending row for users with `dsr.view_all` (DSR) or `expense_report.view_all` (expenses); one shared Approve modal (optional comments) and Reject modal (reason required). Limitation: the API also lets a report's own current approver act without `view_all`, but the list response doesn't identify the approver, so such users don't see the buttons; and an approver only sees other people's reports via the Employee filter (no "pending for me" endpoint).
- **Form page follows the guide's exact field order** with real dropdowns and the exact option lists (`lib/dsr-options.ts`): Indoor Department (11) → dependent Task Type (free text when "Other"); Outdoor Visit Plan / Department / Task Type / Reason for Visit / Appointment Status / Visit Status with HRMS defaults. Indoor calling details are a collapsible "Calling Details (Optional)" section, collapsed by default. Buttons are "Reset Form" / "Submit". No OT Minutes field (not in the API — guide note B); Hours kept.
- **Form layout**: full page width like the other form pages (was a narrow centred column), fields laid out in rows of 2–4 (still in the guide's order), consistent spacing, labels aligned across a row.
- **Assign DSR Task** is now its own short form (`/daily-service-reports/new?tab=assign`, no tab switcher): Employee (required) → Title → Description, filed as today's indoor DSR for that employee.
- **Expense form**: read-only "Submitted By", Date + Tour Destination, Description & Location of Work + Company, 7 amounts with a read-only Total in the same grid.
- **Sidebar**: new collapsible "Work & Approvals" group with "Log DSR" and "View DSR History" (permission-gated).
- Kept an **Edit** action on your own pending reports even though HRMS's table has none (guide note E leaves it to us). Outdoor "Location / Site" column shows `region` — the API has no location/site field.
- Files: `lib/hrms-rbac.ts`, `lib/dsr-helpers.ts`, `lib/dsr-options.ts` (new), `pages/DailyServiceReportsPage.tsx`, `pages/DailyServiceReportFormPage.tsx`, `components/dsr/DSRForm.tsx`, `components/dsr/AssignDSRForm.tsx` (new), `components/dsr/ExpenseForm.tsx`, `components/dsr/DSRHistoryTable.tsx` (new), `components/dsr/ApprovalModals.tsx` (new), `components/dsr/DSRStatusBadge.tsx` (new), `components/dsr/useEmployeeOptions.ts` (new), `components/ui/Sidebar.tsx`, `components/ui/Navbar.tsx`; removed `components/dsr/DSRTaskCard.tsx`, `components/dsr/ExpenseReportsPanel.tsx`; tests `src/test/dsr-options.test.ts` (new), `src/test/dsr-helpers.test.ts`, `src/test/hrms-dsr-api.test.ts`

### Rev 1 — 2026-09-24 (v1.4.2) — [Revision]
- **New page `/daily-service-reports`** with Daily Reports / Expenses tabs: list your own HRMS reports (filter by date and by Pending / Approved / Rejected), create Indoor or Outdoor DSRs, and edit/delete your own reports while they're still pending approval. Expenses tab lists, submits, edits and deletes daily expense reports; the total is computed by HRMS (form shows a preview).
- **Removed the old navbar clipboard "Today's DSR" dropdown** (it listed today's HRMS DSR tasks and linked to the Marketing DSR page); the "+" menu below and the new page replace it. Its Redux cache `store/slices/dsrSlice.ts` was only used by that dropdown and is deleted.
- **Full-page forms, not popups** (`/daily-service-reports/new`, `/daily-service-reports/:id/edit`, `/daily-service-reports/expense/:id/edit`), laid out like the HRMS form: breadcrumbs (Daily Service Reports › New/Edit Report), "View DSR History" button, and Indoor DSR / Outdoor DSR (OD Plan & Visit) / Expense Report tabs (each tab shown only with its create permission; edit locks to the report's own type). Edit takes the row from router state and falls back to re-fetching the list (HRMS has no get-one endpoint). Indoor now requires Department and Task type, matching the HRMS form.
- **Navbar "+" (Add Task) menu**: Add DSR, Assign DSR Task, Add Expense Report, plus "View my reports". Each item only shows with the matching HRMS permission and opens the form page (`?tab=expense` for expenses).
- **Assign DSR Task**: the form's Employee dropdown defaults to "<name> (Me)" and, for users allowed to assign, lists other employees (from the Marketing employee list, sent to HRMS as `username`). Shown only with both `dsr.assign_task` and `dsr.view_all`, because the HRMS API still checks `dsr.view_all` for this (guide §2 known inconsistency).
- Approval status shown as "Pending level N approval" / "Approved" / "Rejected" (with reason). Client-side validation of hours (0–24, one decimal), times, title length and expense amounts, since HRMS can 500 on bad values.
- HRMS client gained `createDSR`/`updateDSR`/`deleteDSR` and `getExpenses`/`createExpense`/`updateExpense`/`deleteExpense`; mutations throw the HRMS error message so it can be shown to the user. `status` and `total` are never sent.
- Test setup: `src/test/setup.ts` now provides an in-memory `localStorage` when Node 25+'s built-in global shadows jsdom's (any test importing `lib/api.ts` crashed at import).
- Not included: approve/reject (no HRMS API). The Marketing DSR page and My Team DSR list are unchanged.
- Files: `pages/DailyServiceReportsPage.tsx`, `App.tsx`, `components/ui/Navbar.tsx`, `store/index.ts`, `store/slices/dsrSlice.ts` (deleted), `CLAUDE.md`, `pages/DailyServiceReportFormPage.tsx`, `components/dsr/DSRForm.tsx`, `components/dsr/ExpenseForm.tsx`, `lib/hrms-rbac.ts`, `lib/dsr-helpers.ts`, `src/test/setup.ts`, `src/test/dsr-helpers.test.ts`, `src/test/hrms-dsr-api.test.ts`

---

## Global Search

### Rev 1 — 2026-09-25 (v1.4.2) — [Revision]
- The navbar **"Search leads, contacts, orders, pages… (⌘K)"** box now searches real records, not just page names: **Leads** (incl. Won/Lost — person, company, email, phone, city, lead no., assignee, quotation no.), **Orders**, **Contacts**, **Customers**, **Companies**, grouped under headings with a subtitle (company · status · assignee, etc.); clicking opens the record. Every word must match (any order); phone numbers match however typed.
- **Scoped exactly like the list pages**: new `GET /api/search/?q=` uses the same `app/scope.py` helpers as Leads/Orders/Database (`apply_scope_to_lead_query`, `apply_scope_to_order_query`, `apply_scope_to_contact_customer_query`, `apply_scope_to_organization_query`), and each type is included only with its view permission (`marketing.view_lead` for leads/orders, `view_contact`, `view_customer`, `view_organization`) — nobody finds a record they couldn't already see. Verified on local data that a user with no scope gets no results.
- 5 results per type, debounced 300 ms, min 2 characters.
- Files: `au-marketing-api/app/routers/search.py` (new), `au-marketing-api/app/main.py`, `components/ui/GlobalSearchResults.tsx` (new), `components/ui/Navbar.tsx`, `lib/marketing-api.ts`

---

## Intranet SSO

### Rev 1 — 2026-09-03 (v1.3.1) — [Revision]
- **New `/login-redirect` doorway page — lets the Intranet portal (or another app's app-switcher) drop a user straight into Marketing already signed in, no password.** The portal redirects to `/login-redirect?sso_token=<one-time token>&user_id=<id>`; the page strips those params from the URL immediately, calls `POST /api/rbac/sso/validate/` on HRMS, and on success stores the token + user/permissions/scope exactly the way the normal password login does, then routes to the app. On failure it shows an error with a "Go to sign in" button. Registered as a **public** route (outside `ProtectedRoute`), alongside `/login`.
- **New sidebar app-switcher — the *outgoing* direction.** The "S&M Hub" name in the sidebar header becomes a dropdown trigger (small chevron; the logo image stays a separate link home). The popover lists the other Intranet apps, **fetched live** from HRMS `GET {HRMS origin}/intranet-app/` (needs `intranet.view`). Picking one calls `POST /api/rbac/sso/generate/` with the token we already hold, then `window.location.href = redirect_url` — Marketing builds nothing itself. The current app is detected by host match and dropped from the list; per-item spinner; inline error for 401/403/404. When there are no other apps (logged out, no `intranet.view`, fetch failed) the name just renders as plain text.
- New `hrmsRBACClient.validateSSO(ssoToken, userId)` + `SSOValidateResponse` type; new `loginWithSSO` Redux thunk (mirrors the `login` thunk's storage + reducer cases); new `lib/intranet-sso.ts` (`listIntranetApps`, `generateSSOToken`, `isCurrentApp`); new `components/ui/AppSwitcher.tsx`.
- **HRMS status (verified live 2026-09-03):**
  - `demo-hrms.encryptedbar.com` — SSO fully working: `sso/validate/` returns `{ valid, token, user, employee, roles, permissions }` (the `RolePermission` crash is fixed and the auth `token` is included), `sso/generate/` returns `{ token, redirect_url }` pointing at `demo-marketing.encryptedbar.com/login-redirect`, `intranet-app/` lists the apps.
  - `hrms.encryptedbar.com` (prod) — still **500s** on `sso/validate/` with a real token: `NameError: name 'RolePermission' is not defined` (`employees/api_views.py`, `sso_validate_token`). The same fix demo already has must be applied to prod before SSO is used on `marketing.aureolegroup.com`.
- **Remaining to go live:** deploy this branch to `demo-marketing.encryptedbar.com` (currently on an old build with no `/login-redirect`); its `.env` already points at `demo-hrms`.
- **Reusable guide:** `docs/INTRANET_SSO_INTEGRATION.md` — a **stack-agnostic** spec for adding the same SSO (both directions) to any other module: endpoint contracts, the known HRMS-side bugs, behaviour requirements (not framework code), a "what to find in your module" adaptation table, and a test checklist. Includes the HRMS `intranet.view` / `intranet.manage` permission model and why a module must not re-gate SSO arrivals (HRMS already enforced `intranet.view` before issuing the token). This repo (React + Redux) is listed as one worked example.
- Files: `pages/SSORedirectPage.tsx`, `App.tsx`, `lib/hrms-rbac.ts`, `store/slices/authSlice.ts`, `lib/intranet-sso.ts`, `components/ui/AppSwitcher.tsx`, `components/ui/Sidebar.tsx`, `docs/INTRANET_SSO_INTEGRATION.md`, `docs/README.md`
