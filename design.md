# S&M Hub — design rules

The one reference for how this app looks and how to build a screen. Written for people and AI agents.
Follow it literally. Where this file and the code disagree, the code wins: fix this file in the same change.
`UI_COMPONENTS_LIBRARY.md` is out of date; ignore it where it differs.

Last checked against code: 2026-12-27, branch `tailwind4-befui`.

## 0. Ten rules

1. Look at the closest existing page first and copy its structure.
2. Build only from existing components (§6). No hand-made `<table>`, `<select>`, modal, dropdown or KPI box.
3. Colours come from tokens (`bg-card`, `text-muted-foreground`, `text-primary`). No raw hex in pages.
4. The page is flat cool grey; cards are white on top. No page washes, dots or patterns.
5. **NEVER centre a page.** Every page, forms included, fills the full content width, left aligned, in line with the page title. No `max-w-*`, `mx-auto` or `justify-center` on a page or form wrapper. Short forms use more columns, not a narrower page. Only popups and sign-in are centred.
6. A saved record is read-only until **Edit**. Only a new record opens editable.
7. Words are plain and short. Sentence case ("New lead", not "INITIATE LEAD").
8. Colour carries meaning: green good, red lost/danger, amber needs action, blue primary/info.
9. Nothing scrolls sideways at 390, 768, 1024, 1440 or 1920px.
10. A restyle removes no column, field, label, filter or action.

Sources this design follows: `../HRMS-ady.edit-fe` (`DESIGN.md`, `src/layout/AppSidebar.tsx`, `src/pages/Login.tsx`)
for layout and behaviour; befui (`components/befui/`) for popovers, menus and new controls.
The one deliberate difference from HRMS: the background and greys are **cool**, not warm cream.

## 1. Stack

- React 19, React Router 6, Vite 6, **Tailwind 4** built by Vite (`index.css`, `@theme`). No CDN, no `tailwind.config.js`.
- Theme tokens and keyframes live in `index.css`. A few globals (fonts link, `--ui-padding`, `--ui-scale`, third-party
  overrides) are in the `<style>` block of `index.html`.
- Icons: `lucide-react` in pages; `components/befui/icons.tsx` inside befui code. Never emoji as an icon.
- `cn()` from `lib/utils` to join classes.
- Light theme only.

## 2. Tokens

| Token (class) | Value | Use |
| --- | --- | --- |
| `bg-paper` | `#f4f6f9` | page background behind everything |
| `bg-card` / `bg-background` / `bg-popover` | `#ffffff` | cards, popovers, inputs |
| `text-foreground` | `#111827` | main text |
| `text-muted-foreground` | `#5b677a` | secondary text, hints |
| `bg-secondary` | `#eef1f5` | hover, quiet chips, segmented track |
| `bg-muted` | `#f8fafc` | recessed areas, table head |
| `border-border` | `#e2e8f0` | card and divider lines |
| `border-input` | `#d8dfe8` | form controls |
| `primary` | `#2563eb` | main action, active nav, links |
| `bg-primary-soft` | primary 10% | selected/current tint, icon tiles |
| `destructive` | `#e11d48` | delete, lost, errors |
| `success` | `#047857` | won, done |
| `warning` | `#d97706` | pending, behind, needs action |
| `info` | `#2563eb` | information |

`slate-*`, `gray-*` and `blue-*` are remapped in `index.css` to the same family, so old classes match.
New code uses the semantic tokens.

Section colours (sidebar icons and page-heading tiles): default `text-primary`; Events and My Team `violet-600`;
Reports/MIS `cyan-600`; Settings and Support `pink-600`; Work & Approvals `warning`; Service `success`.

Radius: controls 8px (`rounded-md`), menus/rows 12px (`rounded-xl`), cards 14px, large banners 16px (`rounded-2xl`),
sign-in card 24px (`rounded-3xl`), chips `rounded-full`.
Shadow: cards `shadow-xs`/`shadow-sm`; popovers `shadow-bf-lg`. No glows.

## 3. Type

- **Outfit** (`font-sans`): default, all UI text.
- **Caveat** (`font-hand`): greetings, quotes, empty states, sticky notes. Never labels, buttons or data.
- **JetBrains Mono** (`font-mono`): code, domain/region codes and keyboard keys. Lead, quote and order numbers stay in Outfit.
- Page title `text-xl font-semibold`; card title `text-sm font-semibold`; body 14px; dense UI 13px;
  meta `text-xs`; tiny labels `text-[10px]`–`text-[11px] font-semibold uppercase tracking-wider`.
- Numbers in tables and stats: add `tabular-nums`.
- Money: `formatINRShort` from `lib/region-report` (₹4.2 L, ₹1.14 Cr).
- Base font size scales with the screen (`--ui-scale` 0.875 ≤1280px … 1.06 ≥1920px). Use rem-based classes.

## 4. Layout shell

`components/layout/DashboardLayout.tsx` = floating sidebar + top bar + page. Pages render inside it; they never
draw their own frame or background.

- Sidebar width: 16.75rem open, 4.5rem rail (`--side`). Remembered in `localStorage['sidebar-collapsed']`;
  starts as the rail below 1440px; slide-over with dim backdrop below 1024px (Escape or navigating closes it).
- Page padding comes from `--ui-padding`.
- Multi-column page layouts switch at `xl:`, not `lg:` (the sidebar takes the room). Inside cards prefer container
  queries (`@container` + `@xl:`/`@4xl:`).

### 4.1 Sidebar (`components/ui/Sidebar.tsx`)

- White, rounded, floating with a gap around it. Header: Aureole logo, "S&M Hub", version chip (opens What's New).
- Top-level rows: 36px, `rounded-xl`, 13.5px. Active top-level page = solid primary pill. Groups open with a chevron;
  the active page **inside** a group is only a soft tint (so its coloured icon stays visible).
- Dividers split the sections. Settings and Support & Tickets are full rows near the bottom.
- Footer: **account card** (avatar with green dot, name, role chip, time, up/down chevrons). Clicking opens a befui
  popover: Settings, Support & Tickets, Logout (red). "Powered by BeForth" under it.
- New menu link: add it to `constants.tsx` (`SIDEBAR_LINKS`, `SERVICE_LINKS` or `SECONDARY_LINKS`); the page heading
  icon follows automatically.

### 4.2 Top bar (`components/ui/Navbar.tsx`)

Menu toggle, search (⌘K opens the befui `CommandDialog`), quick add (+), notifications, who's online, support, settings, user, logout. No bottom line.
Quick add and notifications are **befui popovers**. Below the `sm` size search takes its own row.

## 5. Page structure

Every page uses `PageLayout`:

```tsx
<PageLayout
  title="Events"
  description="Manage exhibitions, roadshows and seminars."
  breadcrumbs={[{ label: 'Events' }]}
  actions={<Button size="sm" leftIcon={<Plus size={14} />}>New event</Button>}
>
  …cards…
</PageLayout>
```

It draws the breadcrumb, a 44px tinted icon tile (picked from the sidebar link; add exceptions to `GROUP_PAGES` in
`PageLayout.tsx`), the title and the actions on the right.

### 5.1 List page recipe (copy `pages/EventsListPage.tsx`)

1. `PageLayout` with the primary action in `actions`.
2. Filter row: `SearchInput`, `Select`/`Combobox`, `SegmentToggle`, `FilterPopover`.
3. `Card noPadding` › `DataTable dense` with `isLoading`, `onRowClick`.
4. `Pagination` in `<div className="border-t border-slate-100 px-4 py-3">` under the table.
5. Row click opens `DetailDrawer` (quick look) or the record page.

Lists that can pass 25 rows are always paged. Never silently cut off results.

### 5.2 Record page (form)

- New record: editable. Saved record: read-only view with **Edit** (see `pages/LeadFormPage.tsx`); no autosave.
- Where history matters, Edit opens the next revision and Save closes it (`pages/OrderJobPage.tsx`).
- Group fields in cards with a title; 1 column on phones, 2–3 from `xl`; full content width.
- Actions at the top right or a footer bar: primary last, destructive separated and confirmed with `ConfirmModal`.

### 5.3 Kanban

Leads and Orders boards stay as they are. Do not restyle columns or cards without being asked.

## 6. Components

Two sets. **Pages** (lists, records, dashboards) use `components/ui/`. **Popovers, menus, sign-in and new small
surfaces** use `components/befui/`. Don't mix two button sets inside one card. `UI/` is legacy: only `UI/Tooltip`
(and `Switch`) may be imported from it.

### 6.1 `components/ui/`

| Component | Key props | Notes |
| --- | --- | --- |
| `Button` | `variant`: default/primary, outline, secondary (dark), success, soft, ghost, link, danger/destructive · `size`: xxs, xs, sm, default/md (36px), lg (44px), icon · `isLoading`, `leftIcon`, `rightIcon`, `asChild` | one primary per view |
| `Input` | `label`, `icon`, `rightElement`, `onClear`, `error`, `hint`, `inputSize` sm/md/lg | |
| `CurrencyInput` | `value` (raw string), `onChange(raw)`, `allowDecimal` | all money fields |
| `Select` | `options[{value,label,disabled}]`, `value`, `onChange`, `label`, `error`, `hint`, `searchable`, `clearable`, `creatable`, `inputSize` | |
| `AsyncSelect` | `loadOptions(search)`, `initialOptions`, `minChars` | server search |
| `Combobox` | `options`, `value`, `onValueChange`, `searchable`, `emptyText` | |
| `MultiCombobox` | `options`, `values`, `onChange`, `hideChips` | |
| `DatePicker` | `value` "YYYY-MM-DD", `onChange`, `showTime`, `showNow`, `minDate`, `maxDate` | never `<input type="date">` |
| `SearchInput` | input props + `onClear`, `inputSize` sm/md | |
| `SearchSuggestion` | `items`, `onSelect`, `renderItem`, `onLoadMore` | |
| `SegmentToggle` | `options[{label,value,icon}]`, `value`, `onChange`, `layoutId` | 2–4 views |
| `Card` | `title`, `description`, `headerAction` (shows on hover), `noPadding`, `maxHeight`, `onClick` | |
| `DataTable` | `data`, `columns[{key,label,sortable,align,width,render}]`, `rowKey`, `onRowClick`, `sortConfig`, `onSort`, `isLoading`, `dense`, `resizable` | |
| `Pagination` | `page`, `pageSize`, `total`, `totalPages`, `onPageChange`, `onPageSizeChange` | |
| `Badge` | `variant`: default, success, warning, error, outline | state, not decoration |
| `Modal` | `isOpen`, `onClose`, `title`, `footer`, `contentClassName` | short tasks only |
| `ConfirmModal` | `title`, `message`, `onConfirm`, `variant`, `confirmLabel` | before anything destructive |
| `DetailDrawer` | `open`, `onClose`, `title`, `subtitle`, `status{label,tone}`, `fields`, `headerActions`, `onEdit`, `footer` | quick look from a list |
| `FilterPopover` | `isOpen`, `onClose`, `triggerRef`, `onApply`, `onClear` | |
| `Avatar` | `name`, `src` (through `resolveHrmsMediaUrl`), `className` | every row about a person |
| `Breadcrumb`, `DeleteButton`, `Toast`, `PdfPreviewModal` | | toasts via `useApp().showToast(message, type)` |
| `charts/*`, `PaceChart`, `number-ticker` | | reuse before drawing a chart |

### 6.2 `components/befui/`

| File | Exports | Notes |
| --- | --- | --- |
| `button.tsx` | `Button` — `variant`: primary, secondary, outline, ghost, destructive, link, soft · `size`: xs, sm, md (40px), lg, icon, icon-sm · `loading`, `asChild` | |
| `input.tsx` | `Input` (`leftIcon`, `rightSlot`, `loading`), `Textarea` | |
| `label.tsx` | `Label`, `Field` (`label`, `htmlFor`, `hint`, `error`, `required`) | the standard form row |
| `alert.tsx` | `Alert` (`variant` info/success/warning/danger, `title`) | |
| `badge.tsx` | `Badge` (`variant`, `dot`) | |
| `popover.tsx` | `Popover`, `PopoverTrigger`, `PopoverContent` | use for every dropdown panel |
| `select.tsx`, `combobox.tsx`, `segmented.tsx`, `calendar.tsx`, `date-picker.tsx`, `currency-input.tsx`, `phone-input.tsx`, `command.tsx`, `spinner.tsx` | | |
| `adapters.tsx` | befui-looking `Input`, `Select`, `DatePicker`, `CurrencyInput`, `AsyncSelect`, `SectionTitle` with the old props | used by work-order screens |

befui classes are prefixed `bf-` (`bg-bf-popover`, `text-bf-muted-foreground`, `rounded-bf-md`). To add a befui
component, copy it into `components/befui/` and check its imports.

**Menu row** (inside a popover):

```tsx
<PopoverContent align="end" className="w-64 p-1.5">
  <button className="flex w-full items-center gap-3 rounded-bf-md px-2.5 py-2 text-left text-sm font-medium hover:bg-bf-secondary">
    <Icon size={16} className="text-bf-muted-foreground" /> Label
  </button>
</PopoverContent>
```

**Trees** use `components/befui/hierarchy.tsx` (`Hierarchy`): joined lines, square toggles, every branch open, reorder among siblings only. **Quarter progress** uses `components/domains/QuarterTrack.tsx`.

## 7. Dashboard (`pages/dashboards/*`, `components/dashboard/*`)

Grid: `BentoGrid` (12 columns) with `Tile span="full|wide|small" height="auto|medium|big"`.
Order: greeting banner → star performer → Monthly Target → Won by Person (super user) → role cards.

- **Greeting banner** (`DashboardHero`): typed greeting; typed motivation line that changes (own lines, picked by
  time of day, target state, month-end; hover holds, click skips); month numbers box (To go / Days left / Per day) and
  follow-ups waiting; one action bar with the first action filled; **live pipeline**.
- **Live pipeline**: one arrow per status in kanban order, width by count, won last with a trophy, lost hidden.
  Hover widens the stage (others shrink), shows share and rank **beside** the number. Height never changes on hover.
- **Star performer**: slim dark-blue strip, photo with crown, name, "#1 this month". **No money or counts.**
  Hover: lift, shine sweep, crown and trophy move. Cached in `localStorage` per month so it shows at once.
- Role dashboards show the same components; data is already role-scoped by the server.

## 8. Sign-in (`pages/LoginPage.tsx`, `pages/login.css`)

Same as HRMS: soft two-tone backdrop with drifting light; logo + "S&M Hub" on top; one wide card — animation,
headline and rotating messages on the left (hidden below `lg`), greeting chip, "Welcome back" and the form on the
right. befui `Field`/`Input`/`Button`/`Alert`; show/hide password, Caps Lock warning, shake on error.

## 9. Motion

- Hover and state changes 150–300ms. Popovers use befui's built-in pop.
- Decorative motion only where it celebrates or guides (greeting, quotes, star performer, pipeline, sign-in).
- Every animation must be off or instant with `prefers-reduced-motion` (`motion-safe:` / `motion-reduce:` or a
  `matchMedia` check). New keyframes go in `index.css`.
- `animate-in` / `fade-in` classes in old code do nothing; don't rely on them.

## 10. States

- **Loading:** skeleton or `isLoading` shaped like the content. Don't leave a blank hole that pops in later.
- **Empty:** one plain sentence saying what will appear, plus the action to add it.
- **Error:** say what failed and offer retry; toasts for action results.
- **Permission:** a plain card naming the required permission (see `EventsListPage`). Gate actions with
  `useAppSelector(selectHasPermission('marketing.xxx'))`, routes with `ProtectedRoute`.

## 11. Accessibility

Icon-only buttons need `aria-label` and a `Tooltip`. Keep visible focus rings. Every input has a label.
Clickable things are `<button>` or `<Link>`, not `div`. Don't use colour alone to say something.

## 12. Printing

Printouts (quotation, work order) open in their own window with their own HTML; app CSS does not affect them.

## 13. Before saying it is done

- [ ] **One size per form.** Every input, select, file picker and button in the same box has the same height (`h-9`; `Button size="sm"` is `h-9` for this reason), and every field heading has the same text style. Measure with `getBoundingClientRect().height`; do not judge by eye.
- [ ] Page fills the full width: nothing centred, its left edge lines up with the page title (`grep -rn "mx-auto" pages` shows only the sign-in page).
1. `npx tsc --noEmit`
2. `npm run test:run`
3. `node scripts/ui-inventory.mjs --check` — must say "nothing removed", or every listed removal is one you were
   asked for (then run it without `--check` to save the new baseline).
4. `npx vite build`
5. Open the page next to the sibling you copied; check 390px and 1440px.
6. Add the change to `CHANGES.md`.
