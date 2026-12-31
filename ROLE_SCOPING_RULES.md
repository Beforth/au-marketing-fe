# Marketing CRM - Role Scoping & Visibility Matrix

This document serves as the single source of truth for all hardcoded role-based visibility and access rules across the frontend and backend systems.

---

## 👥 Overview of System Roles

The system determines a user's access boundaries using the primary role mapped from the HRMS scope API:

1. **`super_admin` (Superuser / Staff)**: Full database access; bypasses all scope filters.
2. **`domain_head`**: Scoped to one or more entire markets (e.g., Domestic, Export).
3. **`domain_coordinator`**: Assigned to a domain as its coordinator; resolves to `domain_head` scope with `is_domain_coordinator = true` — domain-wide visibility but view-only actions.
4. **`region_head`**: Scoped to specific geographical regions (e.g., North America, Europe).
5. **`supervisor` / `region_coordinator`**: Mid-level access with region-wide visibility but restricted actions.
6. **`employee` (Salesperson)**: Strictly isolated to their own records or assigned workspace.

> [!IMPORTANT]
> **`marketing.admin` HRMS permission = super-admin *visibility***. A user holding the `marketing.admin` permission (e.g. a CEO) is resolved to `super_admin` scope in `app/scope.py` (`is_super_admin()`), so they see all domains/targets/leads and every employee in the Leads "Assigned:" filter — exactly like a superuser. This grants **data visibility only**: per-route action permissions (`marketing.create_lead`, `marketing.edit_lead`, `marketing.delete_lead`, etc.) are still enforced individually against HRMS, and the superuser/staff bypass inside `require_permission()` does NOT apply to `marketing.admin`. Grants/revokes take effect after the RBAC cache TTL (`RBAC_CACHE_TTL_SECONDS`, default 60s) or a profile/refresh-permissions call.
>
> The Leads "Assigned:" filter (backed by `GET /reports/scope`) also unions in every employee who is the assignee on at least one lead the user can see per their role scope, so real assignees are always filterable even without an active region assignment.

---

## 🌐 1. Domain & Region Visibility Matrix

Determines what elements are visible on the **Domains & Targets** dashboard as defined by the [DomainsPage.tsx](file:///Users/ady/Documents/au-marketing-fe/pages/DomainsPage.tsx) schema.

> [!NOTE]
> Visibility toggles marked as **Configurable** can be modified dynamically by an Administrator using Global Settings Presets (*Strict Isolation*, *Balanced*, *Open Team*, *Coordinator-Led*).

| Role | What They Can See | What is Hidden | Actions & Permissions |
| :--- | :--- | :--- | :--- |
| **Super Admin** | • All domains & region nodes.<br>• All targets & actuals.<br>• All assignee names. | • *None.* | • Create, edit, delete domains & regions.<br>• Assign Domain & Region Heads.<br>• Create region assignments.<br>• Set all targets. |
| **Domain Head** | • Assigned domain & its regions.<br>• Domain-level targets.<br>• Region-level targets. | • Other domains *(Configurable)*.<br>• Regions outside their domain *(Configurable)*. | • View-only. |
| **Domain Coordinator** | • Regions under their domain.<br>• Region-level targets *(Configurable)*.<br>• Employee targets *(Configurable)*. | • Other domains.<br>• Structural editing options. | • View-only. |
| **Region Head** | • Assigned region(s).<br>• Team members & targets in region.<br>• Domain Head's name. | • Sibling regions *(Configurable)*.<br>• Domain-level total target *(Configurable)*. | • View-only. |
| **Region Coordinator** | • Sibling regions.<br>• Domain Head's name.<br>• Employee targets in region. | • Domain-level target.<br>• Sibling region targets. | • View-only. |
| **Employee** | • Assigned region.<br>• Region Head and Domain Head names.<br>• Own sales target. | • Teammates' targets *(Configurable)*.<br>• Region total target *(Configurable)*. | • View-only. |

---

## 📈 2. Leads & Orders Scoping Rules

> [!IMPORTANT]
> **Leads and Orders both use creator-chain scoping.** A record's visibility is driven entirely by
> *who created it* and that creator's position in the reporting chain, not by the record's own
> domain/region (which is still recorded for reference/reporting, but no longer drives who can see
> it). This was a deliberate reversal from the old territory-shared model, where any lead/order
> automatically became visible to everyone in its domain/region. Implemented in
> [app/scope.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/scope.py)
> (`get_chain_visible_creator_ids`, shared by `apply_scope_to_lead_query`/`can_access_lead` and
> `apply_scope_to_order_query`/`can_access_order`).
>
> For an Order specifically, "creator" means **whoever converted the lead into an order**
> (`Order.created_by_employee_id`, set to the converting user at creation time) — not necessarily
> the original lead's creator. If a manager converts an employee's won lead on the employee's
> behalf, the resulting order's chain-visible set is the manager's, not the employee's — the
> employee only keeps visibility if they're also the order's assignee.

### 📈a. Leads — Creator-Chain Scoping

The reporting chain (top → bottom): **Domain Head → Domain Coordinator → Region Head → Region Coordinator / Supervisor → Employee.**

**Rule: a lead is visible to whoever created it, plus everyone *above* the creator in this chain — never to peers, never to anyone below the creator, and never just because the lead shares someone's domain/region.** The assignee (`assigned_to_employee_id`) can always see it too, regardless of chain position — same as before. Super Admin (and `marketing.admin`) always sees everything.

| Lead created by | Who can see it |
| :--- | :--- |
| **Domain Head** | Only themselves |
| **Domain Coordinator** | Themselves + Domain Head |
| **Region Head** | Themselves + Domain Coordinator + Domain Head |
| **Region Coordinator / Supervisor** | Themselves + Region Head + Domain Coordinator + Domain Head |
| **Employee** | Themselves + Region Coordinator/Supervisor + Region Head + Domain Coordinator + Domain Head |

Flipped the other way — from each **viewer's** point of view, whose leads they can see (their own, plus everyone *below* them in the chain, since those leads bubble upward to them):

| Viewer | Whose leads they see |
| :--- | :--- |
| **Super Admin** | Everyone's |
| **Domain Head** | Their own + everyone below them in their domain (Domain Coordinator, Region Head, Region Coordinator/Supervisor, Employee) — i.e. all leads in their domain |
| **Domain Coordinator** | Their own + everyone below them (Region Head, Region Coordinator/Supervisor, Employee) — **not** the Domain Head's own leads |
| **Region Head** | Their own + everyone below them (Region Coordinator/Supervisor, Employee) — **not** Domain Coordinator's or Domain Head's own leads |
| **Region Coordinator / Supervisor** | Their own + Employees below them — **not** Region Head's, Domain Coordinator's, or Domain Head's own leads |
| **Employee** | Only their own leads — **not even other employees'**, no matter the region/team |

`supervisor` is treated as the same tier as `region_coordinator` for this purpose (both mid-level/restricted-action roles).

* *Creation Restriction*: Employees can only select their assigned domain/region when creating a lead (unchanged).

#### On-behalf-of creation — follows the chain of the person the lead is for

Domain/Region Coordinators can create a lead with `created_by_employee_id` set to someone else — scoped to **their domain**, not their region (`leads.py` `create_lead`). A **Region Coordinator can name anyone in their domain**, not just their own region (the old "current region" restriction was removed 2026-08-14) — but still can't reach into a different domain. A **Domain Coordinator** could already name anyone across their whole domain; unchanged. The actual submitter is recorded separately on `Lead.on_behalf_of_by_employee_id` (added specifically for this rule — the coordinator's own employee ID; `null` for normal leads).

**A lead added on behalf of someone counts as that person's lead** and follows the normal creator-chain table above (changed 2026-12-31). It is visible to:
1. The **person it is for** (`created_by_employee_id`) and **everyone above them**: their Region Coordinator / Supervisor, Region Head, Domain Coordinator and Domain Head.
2. The **person who added it** (`on_behalf_of_by_employee_id`), but not that person's own managers.
3. The **Head of the lead's own domain**, even when the person it is for is in no region of the domain.

Example: Ritika (coordinator) adds a lead for Dnyaneshwar (employee in North).

| Who | Sees it? |
| :--- | :--- |
| Dnyaneshwar, North's Region Coordinator / Supervisor, North's Region Head | ✅ |
| Domain Coordinator, Domain Head | ✅ |
| Ritika (added it) | ✅ |
| Ritika's own Region Head, when Ritika is in another region | ❌ |
| North's other employees, other regions, other domains | ❌ |

- What counts is the **person's** region, not the region written on the lead.
- A person who is in no region of the domain is in nobody's chain, so their normal leads are hidden even from the Domain Head. Fix: add them to a region on the Domains page.
- The assignee and super admins see it as always.

From 2026-08-14 to 2026-12-31 only the submitter, the named person and the Domain Head could see these leads; that hid 576 of 678 Domestic leads from the Domain Coordinator.

Implemented in `can_access_lead` / `apply_scope_to_lead_query` ([app/scope.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/scope.py)) — the submitter and domain-head additions are Lead-specific and this does not affect Orders/Contacts/Customers.

> [!NOTE]
> `on_behalf_of_by_employee_id`/`on_behalf_of_by_username` are new columns on `Lead` — requires an `alembic revision --autogenerate` + `alembic upgrade head` on the server before this takes effect (per the migration workflow in `CLAUDE.md`).

### 📈b. Orders — Creator-Chain Scoping (same model as Leads)

Rules applied at the API query level in [orders.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/routers/orders.py): identical rule to Leads (§2a) — an order is visible to whoever created it (i.e. whoever clicked "convert to order"), plus everyone above that creator in the **Domain Head → Domain Coordinator → Region Head → Region Coordinator/Supervisor → Employee** chain, plus the assignee. Never to peers, never to anyone below the creator, and not based on the order's own domain/region.

| Order created by | Who can see it |
| :--- | :--- |
| **Domain Head** | Only themselves |
| **Domain Coordinator** | Themselves + Domain Head |
| **Region Head** | Themselves + Domain Coordinator + Domain Head |
| **Region Coordinator / Supervisor** | Themselves + Region Head + Domain Coordinator + Domain Head |
| **Employee** | Themselves + Region Coordinator/Supervisor + Region Head + Domain Coordinator + Domain Head |

* Creating an order requires access to the underlying **Lead** (checked via `can_access_lead` against the lead's own creator-chain, not the order's) — see `create_order` in `orders.py`.
* **Super Admin**: Full read/write access to all orders.

#### Order terms, setup, work orders & jobs (added Dec 2026)

Everything inside an order — order terms, Order setup (drawing / advance answers and files), work orders, jobs, History — is **only reachable by someone who can open the order** (the table above). The only extra visibility is for work order people and the current approver (below). Super Admin and `marketing.admin` see everything.

Who can do what (same lead permissions, no new ones):

| Action | Permission |
| :--- | :--- |
| See the order, terms, setup, work orders, jobs, history | `marketing.view_lead` |
| Fill and send the order terms · answer the drawing / advance questions · attach or remove files | `marketing.edit_lead` |
| Create a work order · add a job | `marketing.create_lead` |
| Delete an order | `marketing.delete_lead` |
| Approve / send back order terms | **Not a permission** — the HRMS approval template `order_terms` decides: only the person at the current level can act (a real super user can always). They must also be able to open the order. |

* **Approvals can be skipped for testing:** Settings → Approvals (`marketing.admin` only) has one switch for order terms and one for work orders, both off by default. While on, sending approves straight away and HRMS is not asked. Anything already waiting still needs its approver.
* **Order setup opens after the terms are approved** (a real super user is not held back).
* **Files and answers lock** once a work order exists; the order terms lock while waiting for approval and after approval.
* **Order status is automatic** (`app/order_pipeline.py`) — no manual moves, no kanban: Pending → Terms in approval → Terms approved → Drawing answered → Advance answered → Work order created → Jobs added (Yes and No both count as answered).
* **Numbers:** the person picks the numbering series for each work order / job; "Generate" only previews, the real number is taken on save.
* **The approver whose turn it is** (order terms or a work order) can open that one order even when they are not above the creator, only while it waits for them, and only to decide. They need `marketing.view_lead` or `marketing.view_work_order`.
* **Work order people** (`marketing.view_work_order` without `marketing.view_lead`) see every order that has a work order; with `marketing.create_work_order` also the orders ready for one. They never get the lead, order value, terms, log or files. Rule: `app/order_access.py`.
* **Super user** here means HRMS `is_superuser` only; "staff" cannot approve in someone else's place.
* **One order per lead, Won leads only** — checked in `create_order`.

### ✍️ Lead Assignment ("Assigned To" field)
Who can use the **"Assigned To"** dropdown on the lead create/edit form ([LeadFormPage.tsx](file:///Users/ady/Documents/au-marketing-fe/pages/LeadFormPage.tsx), `canUseAssignTo`):

| Role | Can use "Assigned To" | Assignee scope |
| :--- | :--: | :--- |
| **Super Admin** | ✅ | Anyone |
| **Domain Head** | ✅ | Employees in their domain(s) only (incl. region heads & coordinators in scope) |
| **Domain Coordinator** | ✅ | Employees in their domain(s) only (incl. region heads & coordinators in scope) |
| **Region Head** | ✅ | Employees in their region(s) only (incl. region heads & coordinators in scope) |
| **Region Coordinator** | ❌ hidden | — |
| **Supervisor** | ❌ hidden | — |
| **Employee** | ❌ hidden | — |

* The dropdown is **scoped** to `GET /reports/scope` → `employees` (the user's own region/domain team), not the full HRMS directory — so a Region/Domain Head can't pick (or even see) people outside their territory. A transient global-HRMS search is used only if the scope hasn't loaded yet.
* The backend independently enforces the same rule on create (`leads.py` `create_lead`) and update (`leads.py` `update_lead`): `assigned_to_employee_id` must be inside `_get_reportable_employee_ids_and_role(db, user)` (region scope for region head/coordinator, domain scope for domain head/coordinator, everyone for super admin), otherwise the request is rejected with *"You can only assign leads to employees in your current region or domain."* Assignment is the only lead field gated this way; other lead edits are governed by the standard lead-access rules above.

---

## 🗄️ 3. Database Scoping Rules (Organizations, Customers, Contacts)

Scoping rules applied in [contacts.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/routers/contacts.py) and [customers.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/routers/customers.py) to manage CRM directory data.

### 📞 Contacts & Customers — Creator-Chain Scoping (same model as Leads/Orders)

> [!IMPORTANT]
> Contacts and Customers now use the same creator-chain visibility as Leads and Orders (§2), not
> territory-based isolation. A record is visible to whoever created it, plus everyone above that
> creator in the **Domain Head → Domain Coordinator → Region Head → Region Coordinator/Supervisor →
> Employee** chain, plus the assignee — never to peers, never to anyone below the creator, and not
> based on the record's own domain/region. Implemented via the same
> `get_chain_visible_creator_ids` in [app/scope.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/scope.py)
> (`apply_scope_to_contact_customer_query`, `can_access_contact_customer`).
>
> The "assignee" field differs by model: **Contact** uses `assigned_to_employee_id`; **Customer**
> has no such field and uses `account_manager_employee_id` instead — whoever is set as account
> manager can always see that customer, regardless of chain position.

| Record created by | Who can see it |
| :--- | :--- |
| **Domain Head** | Only themselves |
| **Domain Coordinator** | Themselves + Domain Head |
| **Region Head** | Themselves + Domain Coordinator + Domain Head |
| **Region Coordinator / Supervisor** | Themselves + Region Head + Domain Coordinator + Domain Head |
| **Employee** | Themselves + Region Coordinator/Supervisor + Region Head + Domain Coordinator + Domain Head |

* Employees are strictly isolated by this rule already — two employees never see each other's contacts/customers, same as before.
* **Contact-to-Customer promotion**: the new Customer record's `created_by_employee_id` is set independently at promotion time — it does not inherit the original contact's creator, same wrinkle as lead→order conversion (§2b).

### 🏢 Organizations & Plants (unchanged — still territory-based)
> [!IMPORTANT]
> **Not part of this reversal.** Organizations/Plants are scoped by their own domain-derived query
> (`apply_scope_to_organization_query`) — everyone whose domain/region contains *any* linked
> contact/customer can see the organization, regardless of who created that contact/customer. This
> can now be **wider** than what you can see on the Contacts/Customers pages: you might see an
> organization card without being able to open the specific contact/customer that links it to your
> domain. Flag if this should be reversed too.

* **Super Admin**: Full access to all organizations and plants.
* **Domain Head / Domain Coordinator**: Sees organizations/plants that are either linked to a contact/customer in their domain or were created by a user in their domain.
* **Region Head / Region Coordinator**: Sees organizations/plants linked to contacts/customers within their specific region(s).
* **Employee**: Sees organizations/plants they personally created or those linked to their own contacts/customers.

### 🔄 Contact-to-Customer Promotion
* Promote contact requires `marketing.create_customer` permission.
* On conversion, the contact is marked as `is_converted = True` and links to the new `Customer` record.
* **Hardcoded Constraint**: Converted contacts **cannot be deleted**.

---

## 🎪 4. Exhibition & Roadshow Events Scoping Rules

Rules governing who can see and modify Exhibition/Roadshow events and visitors:

### 📅 Events Access boundaries:

**View** (rewritten 2026-12-02 — events no longer use the lead-style domain/region/employee scoping; enforced server-side in `apply_event_visibility` / `can_see_event` in `app/scope.py`):
* **Domestic events** (domain not flagged `is_export`, or no domain): visible to everyone holding `marketing.view_events`.
* **Export-domain events**: visible only to a super user (HRMS `is_superuser`), that Export domain's head, or the person who created the event. Everyone else gets nothing: not in the list, 404 on direct open / file download / lead attribution, hidden from the exhibition picker, reports log and the Price Book source links.

**Amounts**: totals (budget, total spent, analysis, budget pages and Excel) need `marketing.view_event_amounts` / `marketing.admin`; this is hidden on the screen only. Amounts on each entry and the bills are visible to every viewer of the event.

Applied to `GET /api/events/`, `GET /api/events/{id}`, `GET /api/events/{id}/lead-attribution`, the event file-download endpoint, the report log, `GET /api/exhibitions/active` and Price Book source events.

**Create / edit / delete**: `marketing.create_events` / `edit_events` / `delete_events` as before. In an Export domain additionally: super user, the domain head, or (create) a holder of `marketing.create_export_events`, or (edit/delete) the event's creator.

### 👥 Visitor Allocation & Sharing Rules:
* **Unique Links**: When linking a visitor to an existing contact, the contact's pre-existing assignment is preserved and displayed in the UI (*"Allocated to: [Employee Name]"*).
* **Direct Assigned Scoping**: Allocating a visitor to an employee sets the `assigned_to_employee_id` and `assigned_to_username` on the CRM Contact. The assigned employee immediately gains visibility to view and access that contact under their employee directory scope.
* **Unallocation cleanup**: If a visitor allocation is removed (reset to "Not allocated"), the CRM Contact's assignment fields are cleared, revoking the employee's visibility.
* **Assignment Notifications**: Allocating or re-allocating a visitor to an employee triggers a real-time push and in-app notification to the assignee.

---

## 🔧 5. Service Module Scoping Rules

The Service module (maintenance contracts, visits, work orders, store dispatch, complaints, service reports) is being built in stages from the client's 22-step requirement doc.

### Stages 1–5 — the whole Service module

**Visibility is permission-gated only — contracts, service plans, visits, work orders, material lines, complaints, calibration records, PO variances and service reports are NOT row-scoped.** Anyone with `service.view` sees every complaint and its full history (Step 13 is explicitly "all tickets available in history with filtering"). Anyone holding `service.view` sees every contract; there is no creator-chain or domain filter on the list/detail endpoints (`app/routers/service_contracts.py`). This is deliberate for now: the requirement's Step 22 says *"Everyone can have basic viewing permissions, but actions such as creating, managing, approving, closing, reopening and deleting are controlled separately."* Service work is cross-team (engineers, coordinators, store, accounts, marketing), so a Leads-style "creator + managers only" filter would hide contracts from the very people who need them.

**Actions** are gated per-permission (see `au-marketing-api/REQUIRED_PERMISSIONS.md`): `service.create_contract` / `edit_service_contract` / `delete_service_contract` for contracts; `service.manage_visit` for the service plan and all visit actions; `service.manage_work_order` for work-order create/edit/prepare/check + materials + prerequisites, `service.approve_work_order` for approve/reopen, and `service.manage_dispatch` for the store's dispatch actions. For complaints: `service.create_complaint`, `service.manage_complaint` (edit/assign/comment/status), `service.approve_complaint` (engineer-found issues), `service.reopen_complaint`, `service.close_complaint`, `service.delete`. For the visit report: `service.manage_visit` covers the visit-type / calibration / PO-variance / attachment records; `service.manage_report` covers writing and submitting the service report and (once email is wired) the report-to-Accounts and customer-feedback emails.

> [!NOTE]
> The work-order **Approve** step (`service.approve_work_order`) is a placeholder — it will be re-wired to route through an **HRMS approval template** (multi-step sign-off) once the user provides that context. See the memory note.

> [!NOTE]
> **Settled (Stage 6 review, 2026-09-09): permission-only visibility stays.** Every service endpoint was audited — all 40+ have a `require_permission` dependency, and the frontend gates match. No row-scoping was added: the module is cross-team by nature and Step 22 explicitly wants view to be a broad baseline with actions split. **If it ever needs tightening**, the natural move is domain-level — filter each list/detail by the linked customer's `domain_id` against `get_user_scope(...).filter_domain_ids()`, the same pattern as `apply_scope_to_organization_query`. That would touch the list/get endpoints in all five service routers plus `_load_*` access checks; it is not implemented.

---

## 📊 6. Dashboard Scoping Rules (Widgets)

Rules governing what each role sees on the Home/Dashboard page ([DashboardPage.tsx](file:///Users/ady/Documents/au-marketing-fe/pages/DashboardPage.tsx)) and how the data inside each widget is scoped. Two independent layers apply to every widget:

1. **Widget visibility** — which widgets a role may add (Add Widget catalog) and have rendered in their layout. Widgets a user is not privileged to see are **removed entirely** from their view (they do not appear in the rendered layout or the Add Widget picker).
2. **Data scoping** — the numbers inside each widget are filtered server-side to the user's scope (same `get_user_scope` used everywhere else).

### Cards on the live dashboards (`pages/dashboards/`)

The home page uses one fixed dashboard per role (`RoleDashboardRouter`). Cards that differ by role and show money:

| Card | Super Admin | Domain Head / Coordinator | Region Head / Coordinator / Supervisor | Employee |
| :--- | :--: | :--: | :--: | :--: |
| Leads by Region | ✅ | ✅ | ✅ | ❌ |
| World map | ✅ | ✅ with an Export domain | ❌ | ❌ |
| Revenue Pipeline | ❌ | ✅ | ❌ | ❌ |

### Widget visibility by role (old `DashboardPage.tsx`, no longer routed)

| Widget | Super Admin | Domain Head / Coordinator | Region Head / Coordinator / Supervisor | Employee |
| :--- | :--: | :--: | :--: | :--: |
| Head Summary | ✅ | ✅ | ❌ hidden | ❌ hidden |
| Leads by Region | ✅ | ✅ | ❌ hidden | ❌ hidden |
| Quotations Submitted | ✅ | ✅ | ❌ hidden | ❌ hidden |
| Audit Logs | ✅ (admin only) | ❌ hidden | ❌ hidden | ❌ hidden |
| All other ready-made widgets & charts | ✅ | ✅ | ✅ | ✅ |
| Custom builders (SQL / Code) | ✅ | ✅ | ✅ | ✅ |

- **Head-only widgets** (`head-summary`, `leads-by-region`, `quotation-submitted-chart`) render only when the dashboard role is `domain_head`/`super_admin` or `is_domain_coordinator === true` (frontend `isHeadRole`).
- **Audit Logs** renders only for users holding `marketing.admin` or `marketing.view_reports` — mirroring the backend gate in `audit_logs.py` (the widget would otherwise 403 into an empty state).
- **Dashboard role resolution**: `supervisor` and `region_coordinator` are presented as `region_head` (regional view, no head widgets); `domain_coordinator` is presented as `domain_head` with `is_domain_coordinator = true` (domain-wide view including head widgets).

### Which price a lead counts at
Used by Leads by Region (Lead value, Lost), Revenue Pipeline and the world map's Open pipeline (`lead_money` in `app/quote_values.py`, since 2026-12-31):
1. **Won**: the won value.
2. **Has a quote price**: its quotations, at the latest revision.
3. **No quote price**: the potential value, marked **PV** on screen.

### Data scoping per widget
- **Stat cards (Leads / Contacts / Customers)** — server-scoped via `getLeads`/`getContacts`/`getCustomers`; the card subtitle reflects scope ("In my scope" / "Region scope" / "Domain scope" / "All") instead of the misleading "Total in system".
- **Monthly Target Progress / Target vs Achieved / Won vs Lost** — `getScopeTargetStats`, role-scoped with `scope_label` ("My" / "Region" / "Domain" / "All"). Employee sees their own target (`employee_count = 1`); heads see their team's aggregated target.
- **Recent Leads + status / revenue / goal / inquiries-quotations charts** — computed from role-scoped leads and the scoped reports summary.
- **Performer of the Month** — top 5 ranking **scoped to the caller's team**: super admin = all domains/regions; domain head/coordinator = their domains; region head/supervisor/employee = their regions. No org-wide leaderboard leaks.
- **Custom SQL builders** — SQL is compiled server-side with scope placeholders (`{{employee_id}}`, `{{domain_id}}`, `{{region_id}}`, `{{role}}`) filled from the viewer's scope, so hand-written queries only return rows inside the viewer's scope.

---

## 🛠️ Code References

* **Backend Scoping Logic**: [app/scope.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/scope.py)
* **Backend Routers**:
  * Leads: [app/routers/leads.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/routers/leads.py)
  * Contacts: [app/routers/contacts.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/routers/contacts.py)
  * Customers: [app/routers/customers.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/routers/customers.py)
  * Organizations: [app/routers/organizations.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/routers/organizations.py)
  * Events: [app/routers/events.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/routers/events.py)
* **Frontend Rules Config**: [pages/DomainsPage.tsx](file:///Users/ady/Documents/au-marketing-fe/pages/DomainsPage.tsx)
* **Dashboard Widgets**: [pages/DashboardPage.tsx](file:///Users/ady/Documents/au-marketing-fe/pages/DashboardPage.tsx) / [app/routers/dashboard.py](file:///Users/ady/Documents/au-marketing-fe/au-marketing-api/app/routers/dashboard.py)
