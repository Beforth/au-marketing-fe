# ISSUES.md — Reported Issue Log

> **Internal-only** log of bugs/issues reported (by the client or found internally), investigated, and fixed — grouped by feature area, most recent first within each section.
> This is *not* the same as `CHANGES.md` (dev-facing log of every change, including planned feature work) or `CHANGELOG.md` (client-facing release notes). Every entry here should also have a matching `CHANGES.md` revision tagged `[Issue]` (see that file's "How to update" section) — this file carries the full plain-language writeup (what the user reported, root cause, fix, edge cases); `CHANGES.md` carries the short version.

## How to update this file (Claude must follow this)

1. Whenever an issue is investigated and fixed, add an entry here **in the same turn as the code change** — same rule as `CHANGES.md`.
2. Find the feature section it belongs to (index below). If none exists, create one and add it to the index.
3. Add a new entry at the **top** of that section:
   ```markdown
   ### YYYY-MM-DD — Short title
   **What was reported:** plain-language description of the symptom, as the user described it.
   **Root cause:** the actual mechanism, in plain language first, technical detail after.
   **Fix:** what changed, with file:line references.
   **Status:** e.g. "fixed, not yet committed" / "fixed and committed" / "existing affected records not recoverable — see note".
   ```
4. Also add a matching entry to `CHANGES.md` under the right feature section, tagged `[Issue]`.
5. Root copy only — do not mirror into `au-marketing-api/ISSUES.md`.

## Feature index

- [Events & Exhibitions](#events--exhibitions)
- [Dashboard Greeting Card](#dashboard-greeting-card)
- [Dashboard Follow-ups](#dashboard-follow-ups)
- [Dashboard Star Performer](#dashboard-star-performer)
- [List Pages — Back-Navigation Memory](#list-pages--back-navigation-memory)
- [Quote Numbers / Enquiry Log](#quote-numbers--enquiry-log)
- [Events & Exhibitions](#events--exhibitions)
- [Leads](#leads)
- [Reports](#reports)
- [Service Module](#service-module)
- [External Visiting Card Integration](#external-visiting-card-integration)
- [HRMS Daily Service Reports](#hrms-daily-service-reports)
- [Layout & Navigation](#layout--navigation)
- [Work Order Formats](#work-order-formats)
- [Numbering Series](#numbering-series)
- [Orders](#orders)

---

## Orders

### 2026-12-29 — Permission gaps found in the check of the order screens
- **Found:** (1) the work order permissions did nothing alone, because the order page also asked for "view lead"; (2) an approver outside the order's chain got the notification but could not open the order; (3) HRMS "staff" users could approve anything; (4) a direct link could make an order from a lead that was not Won, or a second order; (5) deleting an order with a work order failed with a database error.
- **Cause:** the order routes checked only `marketing.view_lead` and the creator chain; "super admin" was read as superuser or staff; the Won and "no order yet" rules lived only on the screen.
- **Fix:** one place decides who opens an order (`app/order_access.py`), and the rules are now checked on the server.
- **Edge cases:** work order people never receive the lead, value, terms or files. An approver loses access once their turn is over. An order whose log has entries still cannot be deleted, as before.
- **Existing records:** nothing to repair in the local data (no lead had two orders); the server's data was not checked.

## Events & Exhibitions

### 2026-12-30 — Price Book empty although a hotel was filled in on the event
- **Reported:** Shiva Associates was entered on an event with a final bill of ₹1,50,000, but the Price Book showed no hotels.
- **Cause:** the Price Book only took rooms that had both a price per night and guests. A hotel entered as one total was skipped without a message, and "Fill from events" skipped it too. Found from the code and the screenshot (room total ₹0); the saved record itself was not checked.
- **Fix:** such hotels are now listed with their total bill and "Price per night not entered".
- **Edge cases:** the total is never offered as a nightly price. People without "view event amounts" see the hotel but not the total. To correct a row, edit the hotel on its event. Once a room has a price and guests, the normal price row replaces it.
- **Existing records:** nothing to repair; hotels already saved appear by themselves.

### 2026-12-29 — Event totals visible without the amounts permission
- **Found:** a person without "view event amounts" could still see the totals on the combined budget page, in its Excel and in the Budget Plan Excel.
- **Cause:** those pages and buttons did not check the permission.
- **Fix:** they check it now.
- **Edge cases:** amounts typed on each entry, and the bills, stay visible on purpose, so the total spent can still be added up by hand.
- **Existing records:** not affected.

### 2026-12-02 — Someone in no domain could not create an event (Domain dropdown was empty)
- **Reported:** a person with the create-event permission but no domain should still be able to create an event.
- **Cause:** the New Event form filled its Domain dropdown from the Domains list, which shows only the person's own domain or region (and needs the view-domain permission). With no domain, the list was empty and the required field could not be filled.
- **Fix:** a new list for the form, `/api/events/domain-options`, returns every active domain the person may create in. Export domains appear only for the Export head, a super user or someone with the Create Export Events permission.
- **Edge cases:** on the Edit form the domain name still comes from the Domains list, so a person without the view-domain permission may see "Loading domain..." there.
- **Old records:** none affected.

### 2026-11-30 — Event employees showed as "Employee #94" instead of their name
- **Reported:** adding an employee to an event shows a number, not the name.
- **Cause:** only the ID is saved. The page looked names up from one request for 500 active employees, which the backend cut to 100. The edit page did not look up saved names at all.
- **Fix:** the backend now returns names for the requested IDs from the full HRMS list (all statuses, 200 per request, kept 10 minutes). Both event pages use it. On-notice staff can now be picked.
- **Edge cases:** an ID HRMS no longer has still shows as a number. A new or renamed employee can take up to 10 minutes to show. If HRMS fails partway, the incomplete list is not cached.
- **Old records:** fixed on display; no data change.
- **Not fixed:** other pages that ask for 500 employees now get at most 200.

### 2026-11-28 — Travel tickets disappeared after refresh; proofs could move to the wrong expense
- **Reported:** check that uploaded files are still there after refresh.
- **Cause:** the app sent a ticket's employee id as `vendor_id`, so `employee_id` was saved empty and the screen could not match the ticket. Travel proofs were linked to an expense by its position in the list.
- **Fix:** send `employee_id`; show old tickets using `vendor_id`. Each expense now has a fixed id that its proofs use; older expenses take their current position as id. An expense that has a proof is no longer dropped as blank.
- **Edge cases:** for old proofs, a position that had already shifted cannot be detected.
- **Old records:** old tickets show again, no re-upload or data change, if the file is still on the server.

### 2026-11-28 — Events list and audit log gaps
- **Reported:** budget and spent must be separate; list selection should be kept; everything in events should be properly audited.
- **Cause:** Budget column fell back to spent money; year/ticks were kept only in page memory; audit text printed lists as raw code and cut them off; attachment downloads and budget exports were not logged; every save logged an entry even with no change.
- **Fix:** see CHANGES.md Events Rev 10.
- **Edge cases:** browser-built PDFs are logged when the print window opens; the browser cannot tell whether the file was saved. Year/ticks are kept for the current browser tab only.
- **Old records:** earlier audit entries are not rewritten.

### 2026-11-28 — Saving one event tab erased unsaved typing in other tabs
**What was reported:** typed in Space Booking, didn't click Save, moved to Stall Design — the Space Booking entry wasn't saved.
**Root cause:** each tab's Save sent only its own fields, then `updateField` (`pages/EventDetailPage.tsx`) replaced the whole on-screen event with the server copy, wiping other tabs' unsaved values. Switching tabs alone never saved anything, and leaving the page lost it silently. File uploads could also overwrite typing done while uploading.
**Fix:** `pages/EventDetailPage.tsx` tracks the last saved copy; every save includes all pending edits; auto-save on tab switch (stays on the tab if it fails), End Event, header buttons and leaving the page; refresh/close warns; uploads use functional state updates.
**Status:** fixed, not yet committed, not yet tested in the browser. Values already lost before this fix are not recoverable (they never reached the database).

## List Pages — Back-Navigation Memory

### 2026-10-23 — Leads filters reset after opening a lead and pressing Back
**What was reported:** On Leads, click the Won/Lost button, open a lead, press Back, and the filter was switched off again. Same for the date filter.
**Root cause:** The Back-navigation memory (v1.4.8) was applied to search, status, page and hide-empty-columns on Leads, but the Won/Lost toggle, date range, employee filter and "Created by me" were still plain page state, rebuilt from defaults on Back.
**Fix:** Those filters now use the same remembering helper. A fresh visit from the sidebar still starts clean; a full browser refresh still resets (that would need query parameters).
**Status:** fixed, not yet committed. Frontend only.

### 2026-10-21 — List pages forget scroll position and filters on Back
**What was reported:** On the Leads kanban (and other lists), opening a lead and pressing Back put the user at the top of the board again, with their search and filters cleared. The client complained.
**Root cause:** Opening a lead is a page change, so the list page is thrown away and built again on Back. Nothing stored the scroll position, and the filters lived only in the page's memory. Also, the list loads after the page appears, so even the browser's own scroll memory had nothing to scroll to.
**Fix:** `hooks/useListMemory.ts` adds `useRestorableState` (filters/search/page come back on Back) and `useScrollMemory` (page scroll plus the kanban's sideways and per-column scroll are restored once data has loaded). Only Back/Forward restores; a fresh visit starts clean. Used on Leads, Orders, Contacts, Organizations, Customers and Events list.
**Status:** fixed, not yet committed. Typecheck passes; not yet verified in a live browser session. Restore is in-memory, so a full page refresh still resets.

---

## Dashboard Greeting Card

### 2026-12-30 — Empty space in the greeting card, and it grows with a long motivation line
- **Reported:** half of the card was empty, the numbers box floated in the middle, and the card got bigger when the motivation line was long.
- **Cause:** the two halves were allowed to wrap, and at a common laptop width they were about 14px too wide together, so the numbers and buttons dropped below. The height followed the line being shown, so a two-line one made the card taller.
- **Fix:** the halves stay side by side on a wide card and stack from the left on a narrow one. Room is always kept for the longest line. The typing cursor and the narrow pipeline stages were corrected too (`components/dashboard/DashboardHero.tsx`).
- **Edge cases:** a short line leaves one blank line under it; that is what keeps the height steady. On narrow cards long stage names are still shortened; pointing at a stage shows the full name.
- **Existing records:** display only, nothing to repair.

---

## Dashboard Follow-ups

### 2026-10-21 — Follow-ups Due card empty; automatic follow-ups not shown
**What was reported:** The dashboard's "Follow-ups Due" card is empty. The system has automatic follow-ups (the status group's "every N days" rule) — they should show there too, along with manual ones.
**Root cause:** The card only read the manual follow-up date on each lead. The automatic rule is worked out separately (Leads board and My To-Do), so with no manual dates set the card had nothing to show. Also, the reminder scheduler clears a one-time manual date once it fires, so overdue manual dates disappear on their own.
**Fix:** The dashboard summary now merges both: a manual date (wins when set) or the auto due date (last activity or status change + N days), for open leads that are overdue, due today or due in the next 7 days; rows are tagged Auto/Manual; the card is renamed "Follow-ups Needed". The auto date code is shared in `app/follow_up.py`.
**Status:** fixed, not yet deployed. Backend redeploy needed, no database change. The Hot Leads count still reads manual dates only.

---

## Dashboard Star Performer

### 2026-10-23 — Domain head still showing as Star Performer
**What was reported:** The domain head was still appearing as the Star Performer even though domain heads should not be eligible.
**Root cause:** The exclusion compared only the HRMS employee ID saved on the Domain, but a lead can hold the person's other number (the Django user ID): a lead with no chosen owner defaults the owner to the creator's user ID, and a lead filed on someone's behalf holds the user ID. The numbers never matched, so the head stayed eligible.
**Fix:** Both numbers of every domain head are blocked; the second number is read only from that head's own row in the local employee table (matching in both directions also blocked unrelated people and could leave the card empty). Covered by tests.
**Edge cases:** Only people set as Head on a Domain are excluded. In the rare case another person's employee number equals a head's user number, that person is skipped too. If a head has no user number in the employee table, only their employee number is blocked.
**Status:** fixed. Needs a backend redeploy, no database change.

### 2026-10-21 — Star Performer credited the coordinator, not the person a lead was filed for
**What was reported:** Coordinators add leads on behalf of other employees. The Star Performer should count those wins for the employee the lead was filed for, not for the coordinator who typed it in.
**Root cause:** The tile added up won value by the lead's owner (assigned-to). When a coordinator files a lead "on behalf of" someone and does not pick an owner, the owner defaults to the coordinator, so the coordinator collected the credit. The person it was filed for is stored separately and was ignored.
**Fix:** In `get_star_performer` (`au-marketing-api/app/routers/dashboard.py`) credit goes to `created_by_employee_id` when the lead has `on_behalf_of_by_employee_id` set, otherwise to the owner as before. Test added in `tests/test_star_performer.py`.
**Status:** fixed, not yet committed. Only the Star Performer tile changed; targets, leaderboards and reports still credit the owner. Needs a backend redeploy, no database change.

---

## HRMS Daily Service Reports

### 2026-09-25 — The same lead log could be turned into a DSR twice

**What was reported:** found internally while listing open gaps — clicking "Create DSR from lead activity" a second time for the same day offered the same logs again, so a log could become two DSRs (two approvals, double-counted hours).

**Root cause:** nothing linked a DSR back to the lead log it came from. The box always listed every log of the day with its tick box on.

**Fix:** every DSR created from a log now carries a last line "Lead log #<id>" in its description ([`buildDSRForLog`](lib/dsr-from-lead-logs.ts)). When the box opens, [`CreateDSRFromLeadsModal`](components/dsr/CreateDSRFromLeadsModal.tsx) loads the user's Indoor DSRs for that date from HRMS and [`existingDSRsForLogs`](lib/dsr-from-lead-logs.ts) locks any log that already has a (non-rejected) DSR — greyed out, unticked, badge "Already in DSR · <status>". The link lives in HRMS itself, so no database/migration is needed, a deleted DSR frees its log, and a rejected one can be redone.

**Status:** fixed, not yet committed (frontend only). DSRs created before this fix have no reference line; they're still detected by their exact generated title. If someone edits such an old DSR's title in HRMS, its log would be offered again — rare, and only for DSRs made before this fix.

### 2026-09-24 — Indoor DSR saved with the wrong Hours (8 hours regardless of Start/End Time)

**What was reported:** found internally when the HRMS integration guide (`docs/DSR_MODULE_INTEGRATION.md` §3.2 / §9.3 note C) was updated: the HRMS API does not calculate Hours from Start/End Time the way the HRMS website does.

**Root cause:** our Indoor DSR form had its own "Hours" box, separate from Start Time and End Time. HRMS's create/update API saves whatever `hours` value it receives and ignores the times; if no `hours` is sent it saves **8.0**. So anyone who filled in Start/End Time but left Hours empty got a report saved as 8 hours no matter what the times were, and anyone who typed Hours could contradict their own times. Our form also rejected End Time earlier than Start Time, while HRMS treats that as an overnight shift.

**Fix:** the Hours box is gone. [`hoursBetween`](lib/dsr-helpers.ts) computes hours from the two times exactly like the HRMS web form (end − start, rounded to 0.1 h, +24 h when End is earlier = overnight) and [`DSRForm`](components/dsr/DSRForm.tsx) sends that as `hours`, with a live "Duration: X hours Y minutes" preview. When both times are blank nothing is sent and HRMS's own 8-hour default applies, matching the web form. The overnight-blocking check was removed. The history table's Hours cell now shows "09:00 - 17:30 (8 hours 30 minutes)" / "8 hours" ([`HoursCell`](components/dsr/DSRHistoryTable.tsx)).

**Status:** fixed, not yet committed. This only affected reports created through this app's DSR page, which hadn't been released yet. Any such report already saved with the wrong Hours isn't corrected automatically; editing it (while still pending) recalculates Hours from its times.

---

## External Visiting Card Integration

### 2026-09-11 — Scanning a card shows "req rejected 307"

**What was reported:** scanning a visiting card in the external card-capture app returned a rejection showing status `307` instead of saving the card.

**Root cause:** `POST /api/visiting-card-contacts` (and the `GET` list) were only registered in FastAPI with a trailing slash — the real route is `/api/visiting-card-contacts/`. The scanner app calls the URL *without* the trailing slash. FastAPI's default `redirect_slashes` behavior doesn't 404 that mismatch — it responds with a `307 Temporary Redirect` pointing at the slash version, expecting the caller to retry there. That's normally invisible (browsers and most HTTP libraries auto-follow a 307), but the scanner app's HTTP client doesn't follow redirects on a POST, so it treated the 307 itself as the response and surfaced it as a rejected request. This is unrelated to the HRMS permission grant for this endpoint — a missing permission would show as `403`, and the redirect happens before any permission check runs.

**Fix:** [`app/routers/visiting_card_contacts.py`](au-marketing-api/app/routers/visiting_card_contacts.py) now registers both the create (`POST`) and list (`GET`) routes on two paths — with and without the trailing slash — pointing at the same handler, so no redirect is ever issued no matter which form the caller uses. No change needed on the scanner app's side; it does not need to be updated or reinstalled.

**Status:** fixed and committed.

---

## Service Module

### 2026-09-09 — Saving a work order crashes when it has checklist items

**What was reported:** "Instance '<ServiceWorkOrderPrerequisite …>' has been deleted. Use the make_transient() function…" error when clicking Save on a work order.

**Root cause:** on save, the backend rebuilt the material list and the site-checklist from scratch — it called `wo.materials.clear()` / `wo.prerequisites.clear()` and then re-added the rows. Because both collections use SQLAlchemy's `delete-orphan` cascade, `.clear()` marks *every* existing row for deletion, and the following `db.flush()` actually deletes them. The prerequisites helper then tried to re-attach the rows it wanted to keep (to preserve their tick state), but those Python objects now pointed at deleted database rows → SQLAlchemy raised "instance has been deleted". The materials helper didn't crash (it always created fresh rows) but it had a quieter data-loss bug: every save wiped the store's dispatch status (Not/Partly/Fully sent), dispatch note and proof attachments for parts that were already handled.

**Fix:** both helpers now do a proper diff instead of clear-and-recreate — [`_apply_materials`](au-marketing-api/app/routers/service_work_orders.py:100) and [`_apply_prerequisites`](au-marketing-api/app/routers/service_work_orders.py) match incoming lines against stored ones by name/text, remove only the ones actually taken out, add only the new ones, and leave the rest in place. Existing material lines keep their dispatch state + attachments; existing checklist items keep their is_done / confirmed_by / confirmed_at.

**Status:** fixed, not yet committed. No data migration needed. Any dispatch status / proof lost to a prior save of an affected work order is not recoverable — the store would need to re-enter it.

---

## Leads

### 2026-12-31 — New company not saved when the contact was already saved
- **Found:** picking a saved contact that has no company, then creating or choosing a company on the new lead form, saved the lead but not the company. Nothing told the user.
- **Cause:** Save only handled the company while creating a new contact; with a saved contact that step was skipped.
- **Fix:** Save now creates the company and its plant and links it to the contact. If that fails, the lead is not saved and the reason is shown.
- **Edge cases:** if the contact already belongs to another company, Save stops and says to change it in Database → Contacts, so nobody is moved by accident. Linking needs the "edit contact" permission.
- **Existing records:** 5 of 665 active contacts had no company in the 31 Dec copy; a company typed on their leads was never stored and has to be entered again.

### 2026-12-31 (after v1.6.8) — The same organization or contact was saved again from the lead form
- **Reported:** the lead form should say clearly when an organization or contact already exists. A check of live data found 39 extra organization copies and 68 extra contact copies.
- **Cause:** the suggestion box was easy to miss and closed as soon as the next box was clicked. Contacts were only looked up by name, never by phone or email. Organizations were only found when typed the same way, so "Ltd" did not find "Limited".
- **Fix:** the saved ones are listed in the page under the field, with a warning when it is the same one, lookup by phone and email, and organization names compared without Pvt / Ltd / Limited.
- **Limits:** it warns but does not block. A contact added by another team that the person may not see is not shown. Misspelled names (Oneiro / Oniero) are not caught as the same. Other forms that add organizations or contacts do not have the warning yet.
- **Records already affected:** still there. Joining the copies is separate work, after the team confirms the list.
- **Status:** done locally, not yet committed.

### 2026-12-31 — Super admin had no edit options in a lead's Enquiry log
**What was reported:** a super admin did not see the options that the person who added the entry sees.
**Root cause:** both the page and the server allowed changes only to the person who added the entry, with no exception for super admins.
**Fix:** HRMS super admins (`is_superuser`) pass the same check, in `canEditOrDeleteActivity` (`pages/LeadFormPage.tsx`) and `_check_activity_creator` (`au-marketing-api/app/routers/leads.py`).
**Edge cases:** `marketing.admin` alone is not enough. The order log is unchanged. Changes are in the audit log under the super admin's name.
**Status:** fixed, not yet committed. No records were changed; no migration.

### 2026-12-31 — Domain Coordinator could not see most leads of the domain
**What was reported:** the Domestic Domain Coordinator saw 11 won leads in the kanban, while the domain has 53.
**Root cause:** leads added "on behalf of" someone had their own narrow rule since 2026-08-14: only the person who added it, the person it is for and the Domain Head could see it. Coordinators add most leads this way (576 of 678 in Domestic), so the Domain Coordinator, Region Heads and Region Coordinators missed them.
**Fix:** such a lead now counts as the lead of the person it is for, and follows the normal chain (`can_access_lead` and `apply_scope_to_lead_query` in `au-marketing-api/app/scope.py`). Whoever added it still sees it.
**Edge cases:** the Domain Head's own leads stay hidden from the Domain Coordinator. People who are in no region of the domain are in nobody's chain; add them to their region on the Domains page.
**Related, not a bug:** the Orders page showed only 2 orders because marking a lead Won does not create an order; 49 won Domestic leads had none.
**Status:** fixed and committed in v1.6.8 (needs a backend deploy, no migration). No records were changed.

### 2026-12-30 — Lead log said "Won" when the PO upload had failed
**What was reported:** found while reworking the Won popup.
**Root cause:** marking a lead Won was three separate requests: write the log entry, upload the PO, then update the lead. If the second or third failed, the first stayed, so the log said "Lead marked as Won" on a lead that was not Won. Trying again added a second entry.
**Fix:** one request, `POST /api/leads/{id}/won` (`mark_lead_won` in `au-marketing-api/app/routers/leads.py`), saves everything in one transaction. If anything fails, nothing is saved and the file is removed. A second click while it is saving is refused.
**Status:** fixed, not yet committed. Wrong log entries made earlier are not removed; delete them by hand on the lead if one is found.

### 2026-12-28 — Lead showed only part of the name, and "No plant" on many cards
**What was reported:** after editing a lead's name, the card showed only one part of it; many cards showed no plant.
**Root cause:** (1) the edit sends only the changed name field, and the server rebuilt the full name from that field alone. (2) The card read only the lead's plant, not the contact's.
**Fix:** the server builds the full name from the changed and saved parts; the card falls back to the contact's plant. Name fix covers every screen showing the contact.
**Already-affected records:** first and last name are still stored separately, so editing the name once more after the backend deploy rebuilds the full name.
**Status:** fixed; frontend and backend each need deploy, no migration.

### 2026-12-28 — Eye icon on the lead board opened a new tab
**What was reported:** clicking the eye on a lead card opened the file on a new page instead of a popup like elsewhere.
**Root cause:** the lead board used `window.open` instead of the shared preview popup.
**Fix:** `pages/LeadsPage.tsx` now uses `PdfPreviewModal`. Word/Excel files may still download, as browsers cannot display them.
**Status:** fixed and committed.

### 2026-12-06 — Contact suggestions cut off, and name search used only one name
**What was reported:** on the Lead form, the "Did you mean an existing contact?" list was clipped at the bottom, and searching by first name only matched first names (and last name only last names).
**Root cause:** the grey new-contact box had `overflow-hidden`, which hid the part of the list that stuck out. Each name field sent only its own text to the search, and the search looked for the whole phrase inside one field at a time, so a full name could never match.
**Fix:** removed `overflow-hidden` on that box in `pages/LeadFormPage.tsx`. Both name fields now send "first last" together. `search_contacts` in `au-marketing-api/app/routers/contacts.py` splits the text into words and requires every word to match somewhere (first name, last name, email, phone, company). Other forms using the same search also get this.
**Follow-up the same day (found while checking the other search paths):** the Contacts page search box and the customer search still looked for the whole phrase in one field, so full names failed or only worked in one order; phones with spaces could miss; the lead form listed 10 contacts in no particular order with no way to see more (a common surname could hide the right person); a slow old answer could overwrite a newer one; and a second, invisible contacts+customers search ran on every keystroke. All fixed: shared word-by-word search (`app/search_utils.py`), best-match ordering with load-more on scroll for the lead-form suggestions, stale answers ignored, the invisible search removed. Test: `au-marketing-api/tests/test_contact_search.py`.
**Status:** fixed, not yet committed (frontend and nested backend repo each need their own commit; backend needs a deploy, no migration).

### 2026-12-05 — Leads had no region filter; people in several regions only saw one region in scope
**What was reported:** the Leads page needs a region filter that follows the role rules.
**Root cause:** the leads API had no region filter at all (the frontend's `region_id` was silently ignored), and `/reports/scope` only returned the first region of a person's assignments, so someone in Region A and B would only have been offered one.
**Fix:** `get_leads` takes repeated `region_id` and applies it after the creator-chain scoping (it can only narrow, never widen, what the person sees). `/reports/scope` now adds every active region assignment of the current person. The Leads page shows a multi-select Region button when the person has 2+ regions; saved selections for regions the person no longer has are ignored.
**Status:** fixed, not yet committed (frontend and the nested backend repo each need their own commit; backend needs a deploy, no migration).

### 2026-10-21 — "This Quarter" didn't match the Domains quarters
**What was reported:** the quarter on the Leads page should follow the Domains page quarter.
**Root cause:** targets and the Domains page use the financial year (Q1 = Apr–Jun … Q4 = Jan–Mar), but the "This Quarter" filters on Leads, Orders and My Team used plain calendar quarters (Jan–Mar = Q1), so in October the pages disagreed about what "this quarter" was. The dashboard's Quotations-by-quarter chart had the same calendar grouping.
**Fix:** all of them now use the shared financial-year helper `periodRange('quarter')` (`lib/period-ranges.ts`); the backend `get_quotation_stats` groups by financial-year quarter. My Team's "This year" (calendar Jan–Dec) now uses the financial year too (`periodRange('year')`) and is labelled "This Financial Year".
**Status:** fixed, not yet committed (frontend and the nested backend repo each need their own commit).

### 2026-10-14 — Order re-added from a Won lead showed value 0

**What was reported:** A user deleted an order by mistake and added it again with "New Order (from lead)". The lead was still Won, but the new order showed ₹0, and the lead's closed value also showed 0. Editing the order's value did not fix the lead.
**Root cause:** Deleting an order deliberately lowers its lead's closed value by the order's value, because the target adds up won leads' closed values, not orders. For an order that was the lead's whole value, the lead was left Won with ₹0 and nothing remembered the old number. The New Order form then copied that 0, and editing an order's value never wrote back to the lead.
**Fix:** `create_order` and `update_order` (`au-marketing-api/app/routers/orders.py`) now call `_raise_lead_closed_value`, which raises the lead's closed value to the total of its orders' values when that total is higher (it never lowers it, so normal order creation is unchanged). The New Order form (`pages/OrderFormPage.tsx`) has an Order value box, pre-filled from the lead, that is sent on create. The audit log notes when a lead's value is raised.
**Follow-up (same release):** editing an order's value now moves the lead's closed value by the same amount, up or down, and asks for a 100+ character reason (see `CHANGES.md` Orders Rev 5).
**Status:** fixed, not yet committed. Already-affected leads are repaired by re-saving their order (open the order, Edit, confirm the value, Save). The backend tests could not be run on this machine (dependencies not installed), so this is type-checked on the frontend only.

### 2026-09-22 — Attaching a quote file later doesn't move the card to "Quotation submitted"

**What was reported:** Create a lead with no quotation file (so it has an empty "Inquiry 0" placeholder), then later upload the actual file to that placeholder — the kanban card stays in its original column instead of moving to "Quotation submitted."

**Root cause:** The kanban board decides which column a lead sits in purely from `lead.status_id` (`pages/LeadsPage.tsx:370-387`). There are two different backend endpoints that can attach a quotation file, and only one of them advances that status:
- `POST /leads/{id}/activities/{id}/attachments` (brand-new attachment) already checks for a lead status flagged `set_when_quotation_added` and moves the lead there after saving the file (`au-marketing-api/app/routers/leads.py:1073-1088`).
- `POST /leads/{id}/activities/{id}/attachments/{id}/replace` (the "Attach file" / reattach action used to fill in a file-less quotation placeholder — exactly what a bare-created lead has) saved the file but never ran that same check, so `status_id` was left untouched.

This is what a lead created with a quote number but no file goes through: the backend auto-creates a file-less "Inquiry 0" placeholder at creation time, and the user later fills it in via "Attach file," which hit the endpoint missing the fix.

**Fix:** Added the identical status-advance check (skipped if the lead is already Won/Lost) to the reattach endpoint (`au-marketing-api/app/routers/leads.py:1265-1274`). Also updated `LeadFormPage`'s reattach handler to refresh the lead record, not just the activity list, so the status badge on that page updates immediately (`pages/LeadFormPage.tsx:841`).

**Already-affected leads:** this fix only applies to uploads from now on — leads that already got a file attached through the broken path are still stuck. A one-time backfill script was drafted and tested, but was not used — decided to have users move those specific leads to "Quotation submitted" manually on the Leads board instead (see the bolded note added to CHANGELOG.md).

**Status:** fixed and committed.

---

### 2026-08-30 — `POST /api/leads/` fails with "cannot access local variable 'EmployeeRegionAssignment'"

**What was reported:** Creating a lead on the live API (`http://api-marketing.encryptedbar.com/api/leads/`) returned `cannot access local variable 'EmployeeRegionAssignment' where it is not associated with a value` (a Python `UnboundLocalError`).

**Root cause:** `EmployeeRegionAssignment` is imported once at the top of `au-marketing-api/app/routers/leads.py` and used inside `create_lead` (the "add lead on behalf of another employee" coordinator check, ~line 1447). Python's rule: if a name is *assigned or imported anywhere in a function*, it is treated as **local for the entire function** — so a `from app.models import …, EmployeeRegionAssignment` placed *inside* `create_lead` (below that check) makes the earlier use at line 1447 read an unassigned local and crash. The committed repo code does **not** have such a local import — the version running on the server does (an edit made directly on the host, not committed; the deployment bakes in whatever `.py` files physically sit in the directory regardless of git — see CLAUDE.md "Database migrations" note about the same drift with migration files).

**Fix:**
- On the server: open `app/routers/leads.py`, find the `from app.models import …` line **inside** `create_lead()`, and delete it (everything it imports is already imported at the top of the file) — or at minimum remove `EmployeeRegionAssignment` from it. Then rebuild/restart.
- In the repo (hardening so a redeploy can't reintroduce it): `ExhibitionEvent` — added this session for exhibition attribution — was moved from two function-local `from app.models import ExhibitionEvent` statements up into the module-level import block, so no name in `create_lead`/`update_lead` is function-local by accident.
- `au-marketing-api/app/routers/leads.py`

**Status:** Repo hardened, not yet committed. The actual crash is in the server's own uncommitted copy of `leads.py` and must be fixed there (or replaced by deploying the repo version).

---

## Reports

### 2026-12-05 — My Team: "You can only run reports for yourself or your team members"
**What was reported:** opening some people on My Team gave that error.
**Root cause:** two different lists of people. The My Team list (`/reports/scope`) was the role team **plus** everyone who owns a lead the user can see. The four report calls My Team makes (summary, target stats, expected orders, OD plans) only accepted the role team, so anyone listed only because of a lead was refused. The logged-in user's own id was also refused when it differed from their employee id (two id spaces, see CLAUDE.md).
**Fix:** one shared list (`_get_team_view_employee_ids`) builds the page's list, and the same list (plus the caller's own user id and employee id) authorises all four calls. The role team helper used for lead assignment is untouched. Checked live as super admin: loading "All" (17 people, 68 report calls) gave no refusals; the log had shown refusals for employees 567 and 7 before.
**Not changed (open):** a region coordinator or supervisor still gets the same list as a region head (can open the head's report), which differs from the Leads rule; My Team still makes one request per person per section.
**Status:** fixed, not yet committed (backend repo only; needs a deploy, no migration).

### 2026-08-30 — Reports crash with 500 instead of "access denied"

**What was reported:** `name 'logger' is not defined` error hit while using a reports endpoint.

**Root cause:** `au-marketing-api/app/routers/reports.py` used `logger.warning(...)` in three spots — the permission checks for viewing another employee's *report summary* (`reports.py:502`), *expected orders* (`reports.py:732`), and *OD plans* (`reports.py:829`) — but the file never ran `import logging` or created a `logger`. Every other router does. So on the exact path where a user asked for a report they weren't allowed to see, the code tried to log the denial, hit the undefined name, and returned a generic HTTP 500 instead of a clean 403. Pre-existing bug (not introduced by recent work); only reachable on the denied-access branch, which is why it went unnoticed.

**Fix:** added `import logging` and `logger = logging.getLogger(__name__)` at the top of `reports.py`, matching the pattern in every other router. No behaviour change beyond denials now logging and returning 403 as intended.
- `au-marketing-api/app/routers/reports.py`

**Status:** Fixed, not yet committed.

---

## Events & Exhibitions

### 2026-08-30 — Exhibitions were visible to every user regardless of domain

**What was reported:** An employee who isn't in a given domain could still see that domain's exhibitions (in the Events list and in the new exhibition picker) — "that isn't good".

**Root cause:** `ROLE_SCOPING_RULES.md` §4 documents that exhibition/roadshow events are domain-scoped, but `get_events` in `au-marketing-api/app/routers/events.py` never implemented it — the query was a plain `db.query(ExhibitionEvent)` with only type/status/search filters, no `get_user_scope` call. `GET /api/events/{id}` was likewise open, so any event could be opened by ID. The generic `apply_scope_to_query` helper couldn't be reused because it keys off `model.region_id`, which `ExhibitionEvent` doesn't have (events carry only `domain_id`).

**Fix:** new `apply_event_scope()` and `can_access_event()` in `app/scope.py` implementing §4 (super = all; domain/region roles = domain-level; plain employee = only events they're listed on or created). Wired into `GET /api/events/`, `GET /api/events/{id}`, `GET /api/events/{id}/lead-attribution`, and the file-download endpoint (out-of-scope → 404). `GET /api/exhibitions/active` is scoped at domain level for all roles so the card-capture picker stays usable. Event **creation** deliberately left unrestricted by domain (permission-only), per product decision.
- `au-marketing-api/app/scope.py`, `au-marketing-api/app/routers/events.py`, `au-marketing-api/app/routers/exhibitions.py`

**Status:** Fixed, not yet committed. No data migration. Needs a backend restart; verify with a domain-head and an employee account after deploy.

---

### 2026-08-30 — Travel expense for exhibitions was never counted

**What was reported:** In an exhibition's Travel section you can only upload tickets (plane/train), there's nowhere to record what the travel cost — so travel spend never shows up anywhere. It should be a proper expense, sitting before Local Travel like it does now.

**Root cause:** The Travel tab (`pages/EventDetailPage.tsx`) was built to capture only two things — how many days before the event the production team travels, and per-employee ticket file uploads. There was never an amount field. As a result:
- The Analysis tab listed a "Travel" row but its amount was the literal `0` (`pages/EventDetailPage.tsx`, `expenseCategories` array).
- The backend's `total_spent` recalculation (`au-marketing-api/app/routers/events.py`, in `update_event`) summed space booking + table booking + hotel + local travel + gifting, with no travel term at all.

So every exhibition's reported total spend was understated by the entire cost of flights/tickets.

**Fix:**
- New `travel_cost` column on the events table (`au-marketing-api/app/models.py`, `ExhibitionEvent`), exposed through `EventUpdate` / `EventResponse` (`au-marketing-api/app/schemas.py`) and returned + included in the `total_spent` sum in `au-marketing-api/app/routers/events.py`.
- Frontend: `travel_cost` added to `ExhibitionEvent` / `EventUpdateInput` (`lib/marketing-api.ts`); a "Travel Cost (₹) — flights / tickets" `CurrencyInput` on the Travel tab, saved by the existing "Save Travel" button; Analysis tab "Travel" row now reads `event.travel_cost`.
- Tab order unchanged — Travel already sits before Local Travel.

**Status:** Fixed, not yet committed. Needs the `events.travel_cost` migration run on production (`alembic revision --autogenerate` + `alembic upgrade head`). Existing events show ₹0 travel until someone opens the Travel tab and enters the amount — the figure was never captured before, so there is nothing to backfill from.

---

## Quote Numbers / Enquiry Log

### 2026-12-11 — Same quote number (031) saved on two different leads

**What was reported:** Premchand Reddy K's lead and, the next day, Elangovan Rajavelu's lead both got quote number 031 (`AP/QUOTE-N/031.12/2026/…`).

**Root cause:** in plain words — the quote counter works like a ticket machine, and Premchand's 031 never came from it. It was saved as ordinary text, so the machine still thought 031 was free and gave it out again the next day. The server log showed a "Generate" preview just before Premchand's lead was saved, but the lead was saved with the number as text and no series (no GENERATE audit line, counter unchanged) — exactly what happens when the number is entered through "Use manual number instead". Reproduced locally: Generate then Save and Generate then "+ Add to list" then Save both take a real number from the counter; Generate then "Use manual number instead" then typing the same text saves it without touching the counter. The counter itself is safe: two saves at the same moment got 001 and 002 (row lock).

**Fix:** no code block on typing, because the team enters backdated quotes by hand. Added a bold line beside the manual number ("use manual only for backdated entries — for new quotes use Generate") and a note under the Create Lead title that the generated number is only a preview (`pages/LeadFormPage.tsx`). Also made Create Lead save all-or-nothing in one commit (`au-marketing-api/app/routers/leads.py`, end of `create_lead`), and the form now stays on the new lead and shows the real quote number.

**Status:** fixed locally, not yet committed. The older duplicate pairs already in production (e.g. Revin Labs, Synthokem, Eugia, Ambumed, Appidi) are not changed and need fixing by hand. A counter check that skips numbers already in use was offered and left out for now.

### 2026-11-17 — Two "Generate" buttons could use up numbers without saving them

**What was reported:** follow-up to the APEQ 4 → 10 jump: other places could still lose or waste numbers.

**Root cause:** (1) the Numbering Series page `#` button called the real generator (not the preview) on every click, so each test click used a number. (2) In the Leads-board status-change pop-up, "Generate lead number" took the number in one request and saved it on the lead in a second ([`LeadsPage.tsx`](pages/LeadsPage.tsx), old `handleStatusChangeGenerateQuote`); a failure between the two lost it, and pressing Cancel left a number on a lead whose status had not changed.

**Fix:** (1) preview only on the Numbering Series page ([`NumberingSeriesPage.tsx`](pages/NumberingSeriesPage.tsx)). (2) The pop-up button is now a preview; Confirm takes the real number in one request with `updateLeadSeries` and then does the log, files and status. Checked in the app: both previews send `?preview=1` and the counters did not move. The real Confirm click was not tested (it would use a number locally).

**Status:** fixed, not yet committed. If a step after the number fails at Confirm, the lead keeps the number (not lost, not taken twice).

### 2026-11-17 — Quote number box accepted a series and a typed number at the same time

**What was reported:** the Inquiry #0 "System Quote" box says "Or type manually" but let a user pick a series and type a number together (a screenshot showed series "AP Quote N" selected with `100000` typed).

**Root cause:** typing a number never cleared the selected series, and the list entry carried the series, so on "Save quotation" the app saved a number *generated from the series* (using up a real number) and ignored the typed one ([`LeadFormPage.tsx`](pages/LeadFormPage.tsx), `handleCreateSystemQuote`: series first, typed number only if no series).

**Fix:** typing in the manual box now clears the series (one line); picking a series already cleared the typed number. Checked in the app: after selecting AP Quote N and typing `100000`, the series reverted to "Choose series" and Generate went grey. The create form, edit form and activity form were read too and were already safe (typing cancels the generated number), so they were left alone.

**Status:** fixed, not yet committed. Also in this change: the Leads-board status-change pop-up no longer offers New/Revise Quotation (plain attachments only), by request.

### 2026-11-17 — APEQ quote number jumped from 4 to 10; blank leads left behind

**What was reported:** someone saw the APEQ Quote N number go from 4 straight to 10.

**Root cause:** the quote number contains the company name, and `leads.quote_number` allowed only 100 characters. On 4 Nov a lead was created for "School of Engineering Sciences and Technology (SEST) at the University of Hyderabad (UoH)", whose number is 114 characters. The app took the number first (and saved it straight away together with the new lead row), then tried to write it onto the lead; the database refused it, so the user saw an error, the lead stayed blank, and the number was gone. The user clicked Save six times in two minutes: six blank leads (624–629 for contact 453) and six lost numbers (004–009). Evidence: the series row's last update (08:48:30.266431) equals lead 629's creation time to the microsecond; no "Created Lead" audit rows exist for 624–629; the organization name makes the number 114 characters. The server logs for that window were empty (the API writes no request log), so the exact error text was not seen — the cause is confirmed from the data and the code, not from a log line.

**Fix:** (1) `leads.quote_number` and `leads.series` widened to 255 characters ([`models.py`](au-marketing-api/app/models.py)). (2) `generate_next_value_for_series(..., commit=False)` now moves the counter inside the caller's transaction ([`series.py`](au-marketing-api/app/routers/series.py)); create lead, edit lead, the lead-number action, add-quotation and upload-quotation use it, so a failed save rolls the counter back too ([`leads.py`](au-marketing-api/app/routers/leads.py)). (3) New `_commit_or_400` turns a database refusal into a plain 400 ("Not saved, and no number was used: …"), shown by the existing error toast. Test: `tests/test_series_give_back.py`.

**Status:** fixed, not yet committed or deployed (needs the two-column Alembic migration on production). Numbers 004–009 and the blank leads 624–629 were **not** touched: the counter must not be rewound (duplicate-number risk) and deleting the blank leads is a separate decision. The Won-screen "Generate lead number" button still takes a number in one request and saves it in another, so it can still lose a number if its second step fails.

### 2026-09-28 — Leads list error: "1 validation error for PaginatedResponse — total: Input should be a valid integer (None)"

**What was reported:** the Leads page failed to load with a Pydantic validation error on `PaginatedResponse.total`.

**Root cause:** a regression from the 2026-09-25 quote-value fix. In `list_leads` the per-lead quote value was unpacked as `total, count = quote_totals.get(...)` inside the loop over leads — reusing `total`, which already held the number of leads for the paginated response. After the loop `total` was the *last lead's* quote value, which is `None` for a lead with no quotation (and a wrong number otherwise), so building the response failed.

**Fix:** renamed the loop variables to `quote_total` / `quote_count` in [`leads.py`](au-marketing-api/app/routers/leads.py) (list, single lead, post-Won update), so the lead count is no longer overwritten.

**Status:** fixed, not yet committed; needs a backend redeploy. No data affected — it was a response-building error only.

### 2026-09-28 — "Add another quotation" on Inquiry 0 says one quote number but saves under another

**What was reported:** on lead #396 (Autopro Technologies) the Inquiry 0 "Add another quotation" box said *"Using this lead's quote number: AP/QUOTE-TT/029…"*, but the uploaded file was saved as `AP/QUOTE-CL/011…(rev1)` — a revision of a different quote.

**Root cause:** two parts. (1) The box only *displayed* the lead's Quote No.; the upload sent no quote number at all, so the server fell back to "revision of the lead's **first** quotation" (CL). (2) The server's revise path ignored the chosen number even when one was sent — the "Revise Quotation → Which quotation?" picker in the log form and in "Add attachments" sent it, but every revision still became `first quotation(revN)`. So on any lead with several quote numbers, revising the 2nd/3rd one was saved as a revision of the 1st.

**Fix:** the server now saves each revised file as the next version of the quote number it was given (`base` if none exist yet, else `base(revN)`), falling back to the first quotation only when no number is sent ([`leads.py`](au-marketing-api/app/routers/leads.py) `upload_activity_attachments`). The Inquiry 0 box now has a **"This file is for:"** picker (the lead's Quote No. + every quotation on the lead) and a **"Will be saved as: …"** preview that uses the same numbering rule; the upload sends the picked number. If the picked quote still has a file-less row, the box says to use that row's **Attach file** instead and blocks the upload (otherwise the file would land as a revision next to an empty row). Quote value is now required there (the server already required it). The outdated "This value won't be reflected in the kanban quotation bar" note on revisions was reworded — since the 2026-09-25 fix the latest revision's value *is* what counts.

**Status:** fixed, not yet committed; needs a backend redeploy. **Already-saved rows are not changed** — e.g. lead #396's `CL…(rev1)` stays as is (per the user it was intended as a CL revision). Separately, lead #396's TT row is missing with no "Deleted attachment" audit entry; the code has no path that removes a row without logging, so this is still unexplained (see server checks suggested in the session).

### 2026-09-25 — Revised quote price not reflected on the kanban card or the Quotation target bar

**What was reported:** when a lead's quote value is updated later — the new price can be lower or higher than the original, and a quote can be revised many times — the kanban card still shows the first value, and the question was which value counts toward the targets.

**Root cause:** a revised quote is saved as a new quotation row numbered `QTN-001(rev1)`, `QTN-001(rev2)`, … each with its own price. Every place that totals quote value — the lead list (kanban card), the single-lead view, the lead returned after marking Won, and the dashboard's `quotation_submitted_value` behind the Domains page "Quotation" target bar — filtered with `quotation_number NOT LIKE '%(rev%'`, i.e. summed only the original quotations and ignored all revisions. So the card and the Quotation bar were stuck on the first price. (The sales "Target" bar was never affected: it sums the Won value `Lead.closed_value` of leads won in the period, which is the intended behaviour and wasn't changed.)

**Fix:** one shared rule in [`app/quote_values.py`](au-marketing-api/app/quote_values.py): group each quotation's base number with all its revisions, count it **once**, at the **latest revision's value** (highest rev number; a revision with no price falls back to the previous priced one). For date-based totals the quotation counts in the period it was **first sent**, so a revision updates the value without moving it to another quarter. Used by [`leads.py`](au-marketing-api/app/routers/leads.py) (list, single lead, post-Won) and [`dashboard.py`](au-marketing-api/app/routers/dashboard.py) (Quotation bar). Tests: `au-marketing-api/tests/test_quote_values.py`.

**Status:** fixed, not yet committed; needs a backend redeploy. **Existing leads are corrected automatically** — the totals are computed live from the stored revision rows, nothing needs re-entering and no migration. Side effect to expect: past quarters' Quotation-bar figures change for any lead that had revisions (they now reflect the latest price).

### 2026-08-14 — "Attach quotation file" button still shows after a file is already attached

**What was reported:** On an Inquiry #0 entry that already had quotations with files attached, a "+ Attach quotation file" button/box was still shown underneath them, making it look like something was still missing even though the files were genuinely there.

**Root cause:** This button is intentionally always present on Inquiry #0 — it's meant to let you add *another* quotation later, not just attach the first one. The bug was purely in its label: it was hard-coded to always read "Attach quotation file" for Inquiry #0, regardless of whether a quotation already had a file — unlike every other log entry, where the same button correctly reads "Add attachments" (which reads fine either way).

**Fix:** The label now checks whether Inquiry #0 already has a quotation with a real file attached — if so, it reads "Add another quotation" instead, only showing "Attach quotation file" when nothing has been attached yet.
- `pages/LeadFormPage.tsx:4177`, `pages/LeadFormPage.tsx:4182`

**Status:** Fixed, not yet committed.

---

### 2026-08-14 — Enquiry log shows stale data right after saving a quotation

**What was reported:** After using the "Inquiry #0 / System Quote" box to generate/type a quote number and attach a file, the saved entry in the Enquiry log still showed a "+ Attach quotation file" prompt right after saving — as if no file had been attached, even though a file was clearly selected before clicking Save.

**Root cause:** `loadActivities` (`pages/LeadFormPage.tsx:847-850`) fetches the fresh activity/attachment list but never `return`s the promise chain. `handleCreateSystemQuote` calls `await loadActivities()` expecting to wait for the refreshed data before finishing — but since nothing was returned, the `await` resolved immediately, and the "Saving…" state cleared while the UI was still showing data from *before* the save. The file was genuinely saved correctly on the server the whole time (confirmed via a direct database check) — this was purely a display timing bug, not data loss.

**Fix:** `loadActivities` now returns its fetch chain, so every caller that awaits it (this one, specifically) genuinely waits for the refreshed data before continuing.
- `pages/LeadFormPage.tsx:847-850`

**Status:** Fixed, not yet committed.

---

### 2026-08-14 — "Inquiry #0" banner shows on leads that already have a quotation

**What was reported:** Opening a lead that already had a quotation attached still showed the blue "Inquiry #0 · System · System Quote — Generate or type this lead's first quotation number..." box, as if no quotation existed yet.

**Root cause:** The banner's visibility check only looked at one field (`lead.quote_number`) and one specific log entry (an activity literally numbered `0`). It never checked whether the lead had a quotation anywhere else in its log — a broader check for that (`hasExistingQuotation`) already existed elsewhere in the same file but wasn't being used here.

**Fix:** The banner now also checks `hasExistingQuotation` before showing itself, so it correctly stays hidden once any quotation exists on the lead, not just the one narrow case it checked before.
- `pages/LeadFormPage.tsx:3591` (condition), `pages/LeadFormPage.tsx:141-143` (`hasExistingQuotation`, pre-existing)

**Status:** Fixed, not yet committed.

---

### 2026-08-14 — Lead's own quote number field silently stays blank

**What was reported:** Underlying cause of the banner issue above — a lead could have a real quotation in its log, but the lead's main quote-number field never got updated to match.

**Root cause (two bugs, same symptom):**
1. When a quotation number was **auto-generated by the system** (rather than typed in by hand) through the "Log Activity" screen, the sync code only recognized manually-typed numbers — a generated one was never picked up, so the lead's record never got the update.
2. Separately, the save-back step was wrapped in error handling that silently did nothing on failure — so even a typed number could fail to sync with zero indication to the user.

**Fix:**
- The sync step now reads the number back from the server's response after upload (which includes server-generated numbers), instead of only trusting what the user typed client-side.
- A failed sync now shows an error toast instead of failing silently.
- `pages/LeadFormPage.tsx:920-951`

**Status:** Fixed, not yet committed.

---

### 2026-08-14 — Extra quote number silently vanishes when creating a lead with multiple numbers

**What was reported:** Creating a new lead with more than one quote number generated at once — sometimes one of the extra numbers just disappeared from the system log, no error shown.

**Root cause:** Quote numbers shown while filling out the "create lead" form are only **previews** — the real, final number is only decided at Save. The lead's *primary* quote number was already generated fresh, for real, at Save time. But the *extra* numbers were still using their earlier preview values. If another quote number got generated from the same numbering series while the user was still filling out the form (a second employee, or the same person in another tab), the counter moved — and the primary number generated at Save could end up textually identical to one of the stale "extra" previews already in the list. The backend had a rule that silently discarded any extra number matching the primary, treating it as a duplicate — so the extra number was deleted with no warning.

**Fix (generate everything together, only at Save):**
- The frontend no longer sends stale preview numbers for extra, series-generated quote-number rows — it sends the **series code** for each such row instead.
- The backend now generates all extra series-based numbers for real, in the same request as the primary, right at the moment the lead is actually saved — nothing is decided ahead of time, so nothing can go stale or collide.
- The silent-drop rule was removed entirely — every quote number the user added is now kept.

Confirmed edge cases handled correctly:
- **Two employees saving at the same instant** — already protected: number generation locks the series row in the database, so concurrent saves can never produce the same number.
- **A user cancels lead creation instead of saving** — costs nothing; nothing is generated or reserved until an actual successful Save.
- **Preview numbers do not reflect what will actually be assigned** — only save order determines real numbers.

- `pages/LeadFormPage.tsx:1574-1594` (frontend: send series codes for extras instead of stale previews)
- `au-marketing-api/app/schemas.py:620-627` (new `extra_quote_series_codes` field)
- `au-marketing-api/app/routers/leads.py:1622-1652` (backend: generate all extras atomically at save time)
- `lib/marketing-api.ts:401-403` (frontend type)

**Known remaining edge case (not yet fixed):** extra numbers are generated one at a time in a loop, each committing for real immediately. If generating the 2nd or 3rd extra number fails (e.g. an invalid/paused series), the earlier ones in that same request were already committed and burned, even though the whole request then fails with an error. The user sees an error (not silent), but 1-2 real numbers can still be wasted in that specific failure case. Proposed fix: validate all series codes up front, before generating any of them.

**Status:** Fixed, not yet committed. Existing leads affected by the pre-fix version of this bug are **not recoverable** — the dropped number was never saved anywhere, so there's no record of what it was. Would need manual correction using the client's own outside records.

---

## Layout & Navigation

### 2026-12-30 — Calendar opens behind the popup
- **Reported:** in "Mark lead as Won", the Won date calendar opened behind the popup, so no date could be picked.
- **Cause:** every popup sits on layer 120, but the shared befui calendar and dropdowns were on layer 50. Tooltips and toast messages (100) were behind popups as well.
- **Fix:** raised in the shared components (`components/befui/popover.tsx`, `components/befui/select.tsx`, `components/ui/popover.tsx`, `UI/Tooltip.tsx`, `components/ui/Toast.tsx`), so every popup is covered, not only this one.
- **Edge cases:** a new kind of dropdown must use the same layer (noted in `components/ui/Modal.tsx`).
- **Existing records:** display only, nothing to repair.

### 2026-12-29 — "---" at the end of the last bullet in What's new
- **Found:** while redesigning the popup, the last bullet of each version ended with "---".
- **Cause:** the changelog script read the line between two versions as more text of the last bullet.
- **Fix:** the script skips that line.
- **Existing records:** corrected the next time `python scripts/populate_changelog.py` is run, because it rewrites every version's text.

### 2026-12-29 — White square corner over a card's rounded edge
- **Reported:** the corner of a card looked broken: a white square over the rounded border.
- **Cause:** the table inside has a white background and square corners. Most pages clipped it by hand (`overflow-hidden`), but a few, such as the Events list, did not.
- **Fix:** `components/ui/Card.tsx` clips the content of every `noPadding` card.
- **Edge cases:** it uses `overflow-clip`, so sticky table heads keep working.
- **Old records:** display only.
- **Status:** fixed, released in v1.6.3.

### 2026-11-28 — Page slid in on refresh, with a grey bar moving down the screen
**What was reported:** on refresh, a horizontal grey bar came down the page.
**Root cause:** styling loads in the browser, so for a moment the page had no left spacing. When the spacing arrived, `transition-all` animated it, so the page slid out from behind the menu; while sliding it was wider than its box, showing a sideways scrollbar (the grey bar) that moved down as content loaded. Seen in the reporter's Firefox screen recording.
**Fix:** removed `transition-all` from `components/layout/DashboardLayout.tsx` (content area), `components/ui/Navbar.tsx` (top bar) and `components/layout/PageLayout.tsx` (page wrapper). Also changed `transition-all` to `transition-colors` in `components/ui/Sidebar.tsx` and `Navbar.tsx`, so menu and top-bar items no longer grow into place on refresh. The shared pill switch (`components/ui/SegmentToggle.tsx`) had the same problem: now `transition-colors`, and the white pill animates only when the selection changes (`layoutDependency`). A brief unstyled moment can still happen because of how styling loads.
**Status:** fixed, not yet committed; to be confirmed in Firefox.

### 2026-09-28 — Sidebar doesn't scroll

**What was reported:** the left sidebar can't be scrolled, so some menu items can't be reached.

**Root cause:** the sidebar is fixed to the full screen height (`fixed … h-screen`) with an inner column (`flex flex-col h-full`), but neither the column nor the menu had any scrolling set. When the menu grew (the new Work & Approvals section added Log DSR, DSR History and My To-Do), everything below the screen edge was simply cut off — most visible on laptops and smaller windows.

**Fix:** the menu list (`<nav>`) in [`components/ui/Sidebar.tsx`](components/ui/Sidebar.tsx) now takes the free space and scrolls on its own (`flex-1 min-h-0 overflow-y-auto`); the logo/version at the top and the settings/profile section at the bottom stay fixed (`shrink-0`). On screens where everything fits, nothing changes.

**Status:** fixed, not yet committed. Frontend only — no data involved.

---

## Work Order Formats

### 2026-12-29 — Order setup stays on "Loading…"
- **Reported:** the Order setup card shows "Loading…" and nothing else; it looked like a slow server.
- **Cause:** the server was returning an error, not being slow. The database did not have the newer work order columns (`order_work_orders.delivery_date` and others) because the migration had not been run. The card hid the error.
- **Fix:** the card now shows an error with **Try again**, and a skeleton while it is really loading. The data itself needs the migration (`alembic revision --autogenerate`, then `alembic upgrade head`).
- **Edge cases:** the live server needs the same migration before this version is used there.
- **Old records:** nothing is lost; they show again after the migration.
- **Status:** screen fixed, released in v1.6.3; the migration still has to be run.

### 2026-12-29 — RHS system asked twice; wrong compressor wording on two walk-ins
- **Reported:** on the Walk In Humidity Chamber job form, "RHS system is double". The PQ section also had no choice of compressor or set point.
- **Cause:** the format had both the Technology integration dropdown (Conventional / RHS) and a separate "RHS system" Yes / No, so a job could say RHS and No together. The validation sentence was fixed text ("one set point with one compressor"), although the Word files of the Walk In BOD and Walk In Deep Freezer say both compressors.
- **Fix:** the Yes / No is removed; the compressor and set points are now answered in the PQ section and the sentence uses the answers (`au-marketing-api/app/work_order_format_seed.py`).
- **Edge cases:** the form does not stop "Both compressors" when standby refrigeration is No. Formats edited by an admin are not updated by "Update starting formats".
- **Old records:** saved jobs keep the format version they were filled with and print as before.
- **Status:** fixed and committed on staging (2026-12-29).

---

## Numbering Series

### 2026-12-29 — Numbers changed year at 5:30 am instead of midnight
- **Reported:** found while planning the April start of work orders; the business follows India time.
- **Cause:** the numbering code read the current time in UTC, which is 5 hours 30 minutes behind India. A number made between midnight and 5:30 am got the previous day, and on 1 April the previous financial year.
- **Fix:** both places in `au-marketing-api/app/routers/series.py` now use India time. A test covers 00:10 on 1 April.
- **Edge cases:** applies to every number made from a series (quotations, work orders, jobs).
- **Old records:** not changed; numbers already given stay as they are.
- **Status:** fixed, released in v1.6.3.
