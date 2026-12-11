# KEEP_IN_MIND.md

Things Claude keeps in mind when working on this repo (mirror of its memory notes, so the team can read and correct them). Update this file when a rule changes.

## How to work with you
- **Plan first, then wait.** Short plain-language plan (what exists, what changes, files, what you'll see, risks). Only edit after "go" / "ok" / "do it".
- **Plain, short language.** Ask all questions at once. No AskUserQuestion pop-ups.
- **Check before building.** Look for an existing component/helper/page first; say what was found.
- **Use existing UI:** `components/ui/` and befui, copy the nearest page (e.g. `EventsListPage`). No raw `<table>`/`<input>`/`<select>`/custom modals.
- **Always log:** `CHANGES.md` (every change, same turn), `ISSUES.md` (bug fixes). `CHANGELOG.md` only when asked: client-facing, no "Known Issue"/"Files Changed"/"Documentation" sections, patch bumps by default, written in both `CHANGELOG.md` files.
- **End every reply** with "Not tested" and a clickable "Files changed" list.
- **Never `git push`.** No `Co-Authored-By`/"Generated with" lines in commits or PRs. Never test against production.
- **DB:** only plain `alembic revision --autogenerate` + `alembic upgrade head` (no hand-written migrations, no raw SQL). Local backend runs in Docker `marketing_api` with no auto-reload: `docker restart marketing_api` after backend edits (restart after migrating, not before).

## Product decisions
- **Order assignee follows the lead's assignee, always.** Reassign a lead -> its orders move. No manual assigning on orders. Resigned staff: reassign their leads. Nothing happens automatically on HRMS "resigned".
- **Orders: no kanban.** Table + drawer + Pipeline. Status is automatic (`app/order_pipeline.py`): Pending -> Terms in approval -> Terms approved -> Drawing answered -> Advance answered -> Work order created -> Jobs added. Yes and No both count as "answered".
- **Order terms:** discount %, delivery weeks, transportation (Aureole/Client), payment split (4 lines totalling 100%), note -> sent for approval using HRMS template `order_terms`.
- **Order setup** (after terms approved; super user not held back): drawing + advance answers with optional multi-file uploads (advance % in the terms prompts for the file); Create work order (AP or APEQ) + jobs per equipment.
- **Numbers:** person picks the numbering series; "Generate" only previews, real number taken on save. Series needed in Settings -> Series: work-order series and job-number series.
- **Mark Won / Lost only from the Leads kanban**, never from Edit Lead.
- **Super admin != `marketing.admin`:** "super admin only" means HRMS `is_superuser`.
- **Quarters** = Apr-Mar financial year (use `lib/period-ranges.ts`).
- **Marketing DSR != HRMS DSR.** Tailwind runs from the CDN (no build config); design docs may be stale, read the .tsx.

## Access rules (see ROLE_SCOPING_RULES.md)
- Leads/Orders: creator-chain visibility + assignee; super admin and `marketing.admin` see all.
- Actions use lead permissions: view `view_lead`, edit/send terms/answer questions `edit_lead`, create work order/job `create_lead`, delete `delete_lead`. Approving terms = HRMS template (current approver or real super user), no permission.
- Everything inside an order (terms, setup, files, work orders, jobs, history) needs access to the order. No extra visibility for approvers.
- Two ID spaces: `created_by_employee_id` stores the auth **user** id, other columns store the HRMS **employee** id. Check both.

## Open items / not done
- HRMS approval template `order_terms` must be created; numbering series must be created.
- Job details form per equipment ("later" from user).
- Stuck approval if an approver leaves (no "change approver" yet); no warning for assignees who left.
- Production: run `alembic revision --autogenerate` + `upgrade head`; run a read-only query to see if any orders differ from their lead's assignee.
- Not tested in a browser: Orders table/drawer, Order terms/setup/History, series generate, role scoping with real users.
