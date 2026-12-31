# 📋 Changelog — AP | S&M Module

All notable changes to the **au-marketing-fe** project are documented here.  
Format: `[Date] — Category: Description`

---

## [2026-12-31] — Contact work history and an easier lead form (v1.6.9)

### 🖥️ Frontend

#### Contacts
- **Work history.** When a contact moves to a new company, change the company on the contact. Their leads so far stay with the old company, and new leads show the new one.
- **See where they worked before.** Click a contact to see their current company, then the earlier ones with dates, phone, email and number of leads. One added by mistake can be removed if no lead uses it.
- **Moved on.** The edit form shows "Moving from … to …" and asks for the date they moved.
- **Clearer table.** The columns are now Contact Person, Company, Email and Plant.

#### New lead form
- **Companies already saved show as you type.** Pick one from the list, or use **Create new** if it isn't there.
- **Contacts already saved show too,** so the same person isn't added twice.
- **New company for a saved contact.** If the contact had no company, the one you add with the lead is now saved to them.

#### Leads
- **Quote series filter.** Show only the leads with a certain kind of quotation.
- **Enquiry log.** Super admins can edit or delete any entry.

#### Organizations, Contacts and Customers
- **Sort.** Sort each list A to Z, Z to A, newest first or oldest first.
- **Better search.** Type the words in any order.

---

## [2026-12-30 to 2026-12-31] — Clearer leads and real prices on the dashboard (v1.6.8)

### 🖥️ Frontend

#### Leads
- **See your whole team's leads.** A lead added on behalf of someone now shows to that person's region coordinator, supervisor, region head and domain coordinator. The person who added it and the domain head still see it.
- **PO file on won leads.** The top of a won lead shows its PO file, with Preview and Download, or Reattach if the file is missing. The value there is now called **Won value**.
- **View lead.** A new button that shows everything saved on a lead in a side panel, without opening the edit form. Won leads show their won value and PO file there too.

#### Quotations
- **One lead, one quotation.** A new price is a revision of the same quotation. A separate quotation needs a new lead. Leads that already had a quotation or quote number keep working as before.
- **One simple box.** Quote number, file and value are filled in together when you create a lead.

#### Dashboard
- **Real prices.** A won lead counts at its won value, and other leads at their latest quote price. This applies to Leads by Region, the open pipeline on the world map and Revenue Pipeline.
- **PV mark.** When a lead has no quote price, its potential value is counted and marked **PV**, so you can tell an estimate from a real price.
- **Simpler Revenue Pipeline.** "Committed" is gone, because it always showed the same amount as Pipeline.

#### Domains and regions
- **People who leave.** Someone made inactive in HRMS is taken out of their domains and regions, and admins get a notification. Their leads stay with the team.
- **Sync employees** lists people who are inactive in HRMS and asks before removing them.
- **Clearer popup.** Removing someone from a region shows the person's name and the region.
- **Remembers your view.** The Domains page keeps the domains and regions you closed.

#### Settings
- **HRMS Connection.** A new tab for super admins to connect HRMS and check that its messages arrive.

---

## [2026-12-27 to 2026-12-30] — A whole new look for S&M Hub (v1.6.7)

### 🖥️ Frontend

#### The new look
**The whole app now shares one look, the same as HRMS.** Your fields, buttons and steps work the way they did before, and the Leads board keeps its layout.
- **One look everywhere.** The same menu, page headings, cards, tables, page numbers, search boxes, popups and side panel on every screen.
- **Softer colours.** Warmer page background, text and borders.
- **Matching fields.** Dropdowns, text boxes, date boxes, checkboxes and buttons look alike and share one height.
- **Clear confirmations.** Delete and remove actions ask in the app's own popup instead of the browser's grey box.
- **Tidier dashboard greeting.** The month's numbers and buttons stay beside the greeting, and the card keeps its size when the daily line changes.
- **Calendars and dropdowns open on top.** They no longer open behind a popup.

#### What's new
- **One list, newest first.** Every version in one box that you scroll. The version you are reading stays at the top.
- **Easier to read.** Each version has a title, dates in words, and an icon for every section.

#### Who's Online
- **See what people are doing.** It says "Creating a contact" or "Created lead Acme Corp", not only the page. Amounts are never shown.
- **Updates straight away.** The list changes the moment someone does something, and reconnects by itself if the connection drops.

#### Leads
- **Simpler "Mark lead as Won".** A wider box with only what you need: closed value, Won date and the PO file.
- **Saved together.** The value, date and PO file are saved in one go. If the upload fails, the lead is not marked as Won, and the box stays open with what you filled in.

#### Work orders
- **Print work order.** A new button on AP work orders: a first page with the logo, work order number, dates, jobs, options and packaging, followed by every job. It shows who created and approved it, or "Not yet approved".
- **Rack quantity fills by itself.** It comes from the standard size on Walk In Humidity, Cold and BOD chambers. Standard sizes now go up to 14,000 Ltr; use Odd size for anything bigger.
- **PQ protocol.** Enter how many set points to validate and what they are, and choose a single compressor or both on machines where it applies.
- **RHS system is asked once.** It is now only under Technology integration.
- **Access without leads.** People who have only the work order permissions can open **Orders**. The lead, order value, terms and files stay hidden from them.

#### Orders and approvals
- **Simpler New Order page.** Pick the won lead, check the value and create. It shows the order number the system will give.
- **Move to Orders.** A new button on won leads that do not have an order yet. Orders come only from won leads, one order per lead.
- **Approvers always get in.** The person whose turn it is can open that order, even if it is not one of their team's. Only the approver or a super admin can approve order terms and production work orders.
- **Clearer messages.** Order pages show a loading outline, offer **Try again** if Order setup cannot load, and say why an order cannot be deleted.

#### Events and budgets
- **Budget for all events.** A new button on the Events page puts the exhibitions, roadshows and seminars of one financial year in a single budget, as Excel and PDF. Opening it and downloading its files are two separate permissions.
- **Detailed Excel.** One event has a summary, a group and description for every cost item, and graphs. Many events have totals by quarter and by cost item, and a detailed tab for each event with a budget plan.
- **Easier to read.** Key totals on top, a subtotal for every cost item in each quarter, and events without a budget listed under **Budget pending**.
- **Amounts stay private.** The combined budget page and all budget files need the permission to see event amounts.
- **Select all.** A clear checkbox that says how many events it selects.
- **Price Book.** Hotels entered as one total bill now appear, with a link to the event. Hotels saved earlier appear too.

### ⚙️ Backend

#### Numbering
- **India time.** Dates and the financial year in new numbers now follow India time.

---

## [2026-12-27] — Work order format changes (v1.6.1)

### 🖥️ Frontend

#### Work orders — form updates
- **S.G. system** is no longer asked for Cold Chamber, Dual Zone Chamber, Walk In Cold Chamber, Walk In Deep Freezer and Ultra Low Deep Freezer (-80°C).
- **Hot Air Oven:** tray type can be Perforated or Mesh.
- **Other MOC:** choose "Other" to type the inner body, outer body and model name yourself.

---

## [2026-12-23] — Work order approval, delete and form updates (v1.6.0)

### 🖥️ Frontend

#### Work orders — approval
- A work order can be **sent for approval** once all its jobs and the options and packaging are saved. It shows whose turn it is, for example "Level 1 of 2".
- The approver can **Approve** or **Send back** with a reason. After a send back, the jobs can be corrected and the work order sent again.
- While a work order is waiting for approval or approved, it is locked: no new jobs and no changes to saved jobs. It can still be printed.

#### Work orders — delete
- A job or a whole work order can be deleted by people with the delete permission, after a confirmation. This is not possible while it is waiting for approval or approved. Deleted numbers are not used again.

#### Work orders — form updates
- **Humidity sensor make:** "Rotronic" and "Hygroflex" are now one choice, "Rotronic Hygroflex".
- **S.G. system** is no longer asked on humidity chambers.
- **Compressor make** starts as "Emerson", can be changed, and shows only when there is a standby refrigeration system.
- **Wooden box package** is now one dropdown for the type (rubber or pine wood, crate or full box) and one quantity.
- **Standby sensor make** is removed.

### ⚙️ Backend (API)
- Work order approval follows the approval template set in HRMS and notifies the approver.
- Work orders have their own permissions to view, create, fill, edit and delete, and to manage formats. People with the earlier lead permissions keep the access they had, except for deleting, which needs the new permission.
- Deleting a job or work order is recorded in the activity log.

---

## [2026-12-16] — Work order formats, job details and clearer order pages (v1.5.9)

### 🖥️ Frontend

#### Work orders — job details
- Every job has its own **details page** in numbered steps: Job, Production, QC, Third party sensor calibration certificates and PQ protocol. A progress bar shows how much is filled.
- Picking a **standard size** fills the capacity, sizes and trays. **Odd size** lets you type them. Picking the model fills the inner and outer body.
- Details save by themselves while you fill them. The first **Save** makes Rev 00 and locks the page. **Edit** and save again makes Rev 01, Rev 02 and so on, and **History** keeps every revision.
- **Delivery date** and **FAT** are set once on the work order and shown on every job.
- **Options and packaging** is asked once for the whole work order, after all its jobs are saved.
- Work orders **print** in the same layout as the Word work orders.
- New equipment: **Photostability cum Humidity Chamber**.

#### Settings — Work Order Formats
- A new **Work Order Formats** tab holds the standard work order of each equipment. Admins can change the lines, usual values, standard sizes and documentation text.
- Each change makes a new version. Saved jobs keep the version they were filled with.
- Settings tabs are coloured, and the Profile tab is tidier.

#### Orders — clearer order page
- An **Order progress** bar shows the steps and what comes next. Finished steps fold away.
- **Order terms** can be saved as a draft, viewed and edited before they are sent for approval.
- The **New Order** page shows the won lead, fills in its value and shows the next order number before you create the order.
- Work orders for Aureole Pharmatech and Aureole Process Equipment can be created together, and the numbering series is picked automatically.

### ⚙️ Backend (API)
- Work order formats, job revisions, work order options and the order number preview are available through new endpoints.
- Creating work orders is all or nothing, so a failure does not use up a number.

---

## [2026-12-11] — Order terms and setup, orders pipeline, work orders and jobs, screen scaling (v1.5.8)

### 🖥️ Frontend

#### Orders — new table with a pipeline
- Orders no longer use a kanban board. They are a **table** with a quick-view side drawer.
- Each order shows a coloured **Status** and a **Pipeline** of five steps: Terms, Drawing, Advance, Work order, Jobs, with what it is waiting for next.
- The status moves by itself as steps are completed, so nobody moves orders by hand. Each change is written to the order's history.
- New **Stage** filter ("Waiting for: …"). The eye icon opens the quick view and a separate pencil icon opens the order page.
- The "New Order (from lead)" button is removed. Orders come from Won leads.
- An order always has the same **Assigned to** as its lead. If the lead is reassigned, its orders move too.

#### Orders — order terms and approval
- A new **Order terms** box: discount given (%), delivery timeline (weeks), transportation (Aureole scope or Client scope), payment terms and a special note.
- Payment terms are four lines (advance, before dispatch, after dispatch, after installation), each a percentage, and they must total 100%.
- Terms are sent for approval and can be approved or sent back with a comment. The creator, the sender and the assignee are notified when they are approved.
- Terms are locked while waiting for approval and after approval.

#### Orders — order setup, work orders and jobs
- After approval, a new **Order setup** box asks whether the client approved the drawing and whether the advance was received. Yes or No are both answers. Files can be attached, several at a time, and are optional. If an advance percentage is in the terms, the advance question offers the file too.
- **Create work order** (Aureole Pharmatech or Aureole Process Equipment): you pick the numbering series, **Generate** shows the next number as a preview, and the real number is taken when you save.
- Add a **job** for each piece of equipment from a searchable list, again with a chosen numbering series.
- The order History is redesigned as a timeline.

#### Leads
- **Mark as Won** and **Mark as Lost** are removed from Edit Lead. Won and Lost are set from the Leads board only.

#### Screens and layout
- The app now scales with the screen: smaller on small or low-resolution laptops (and at 125–150% zoom), slightly larger on big monitors.
- The search and filter bars on Leads, Orders, Contacts, Customers, Organizations, Visiting Cards and Service Contracts wrap onto a second line on narrow screens, so the search box is always visible.

### ⚙️ Backend (API)
- Order terms approval uses the HRMS approval template, with notifications and history.
- Order setup, work orders, jobs and numbering-series preview are available through new endpoints, with the same access rules as leads: whoever can see an order can see its terms and setup, creating a work order or job needs the create-lead permission, and editing needs the edit-lead permission.
- Order status follows the pipeline automatically.
- Reassigning a lead updates the assignee of its orders.
- The activity log now records sign-ins, sign-outs, failed sign-ins, views and downloads, and describes settings changes in plain words.

---

## [2026-12-06] — Organization drawer details and smarter contact search (v1.5.7)

### 🖥️ Frontend

#### Organizations — Details drawer
- The drawer is wider and now lists the organization's **Contacts**, **Customers** and **Plants**, each with a count.
- You only see the contacts and customers you are allowed to see, the same as on the Contacts and Customers pages.
- Click a contact or customer to open it on its own page.

#### Lead form — Existing contact suggestions
- The "Did you mean an existing contact?" list is no longer cut off at the bottom.
- Typing in **First name** or **Last name** now searches the full name together. "JP Singh" and "Singh JP" both find JP Singh.
- Best matches come first: the exact name, then names that start with what you typed.
- Scroll to the end of the list to load more matches.
- A slow search can no longer replace newer results.

#### Contacts and Customers search
- The Contacts page search box and the customer search now match full names in any order, and a company together with a person (for example "Alexa Ravikant").
- Phone numbers are found however they are spaced or dashed, for example "+91 98765".

### ⚙️ Backend (API)
- Contact search pages through results and puts the best matches first.
- Contacts and Customers lists can be filtered by organization.

---

## [2026-12-05] — Leads region filter, MIS by quarter, Leads by Region redesign and Monthly Target bar (v1.5.6)

### 🖥️ Frontend

#### Leads — Region filter
- The Leads page has a new **Region** filter. People who work in more than one region can pick one, several or all of their regions; everyone sees only the regions they are allowed to see.
- A new **Clear filters** button resets the region, owner and other toggles in one click.

#### My Team
- Fixed the message "You can only run reports for yourself or your team members" that appeared for some people on My Team. The team list and the reports now use the same list of people.

#### MIS
- MIS can now be read **by quarter** (financial-year quarters, April to March) as well as by month. Switch with **Month | Quarter**; the arrows then move one quarter at a time, and every number covers all three months.
- The team table has a **Region** filter, and the totals and "Needs attention" count follow it.
- Each person's summary shows a small chart of **won value for the last 3 months** (or last 3 quarters).
- The first-load screen now shows changing messages ("Gathering your team…", "Counting won leads…") instead of a fixed "Loading…".

#### Leads by Region
- The page uses the same search box, tables and buttons as the rest of the app. Click a lead in a region to open it.
- Each region shows its **share of the total won value** as a bar.
- An empty result now offers a **Clear filters** button, and "1 leads" now reads "1 lead".

#### Dashboard — Monthly Target
- The target progress bar now looks like the bars on the Domains page: the colour changes as you get closer to the target, it has a soft highlight, shows the percentage inside, and fills in smoothly when the card loads or you switch Month, Quarter or Year.

### ⚙️ Backend (API)
- Leads can be filtered by one or more regions.
- MIS reports accept a quarter as well as a month.
- My Team and the target card use the same list of people.

---

## [2026-12-02] — Seminars, Roadshow & Seminar budgets, Food / Supplies / Other costs, amounts permission and Export events (v1.5.5)

### 🖥️ Frontend

#### Events — Seminars
- You can now create a **Seminar** as a third event type, next to Exhibitions and Roadshows.
- A seminar has **Venue Booking**, **Lecturer Expense**, Stall and Banner Design, Travel, Hotel, Gifting, Food, **Seminar Supplies** and Other Expense. Each lecturer is added with a name, fee, note and files.

#### Events — Roadshows
- Roadshows now have the same tabs as exhibitions, with **Table Booking**, Machine Transportation, **Roadshow Supplies** and the Stall and Banner Design tabs. The budget has no square metres: Table Booking is one amount.

#### Events — New cost tabs
- New **Food**, **Supplies** and **Other Expense** tabs. Add each entry in a popup with a note, an amount and any number of bills or files.
- Every **Food** entry needs a **date**, chosen from a date picker and shown in the list.
- The Budget Plan has a line for each of these, and they count in totals, Analysis charts, Excel and PDF reports and the yearly budget.
- **Machine Transportation** now records each vehicle with its number and, inside it, as many machines as you need.

#### Events — Budget and Overall Budget
- **Overall Budget** now adds up from the Budget Plan and cannot be typed over. Change it in the Budget Plan; the event form has a button that takes you there.
- The combined budget can now be created for roadshows and seminars too, not only exhibitions.
- The budget lines on every tab are shown together at the top, so budget and spent amounts are easy to tell apart.

#### Events — Easier screens
- New tab layout with groups (Overview, Booking & Design, People, Costs, Analysis) and a thin scroll bar. Required fields in forms are marked with a star.
- New budget bars on the Analysis tab, and simpler wording on cost fields (for example "How much did the banner cost").

#### Events — Who can see amounts
- New permission to see rupee amounts. Without it you see percentages above or below budget, and the Analysis tab, Overall Budget, budget totals and reports amounts are hidden.

#### Events — Budget lock, admin alerts and combined report
- Once an event's budget has been saved it is **locked**: only a super user or a marketing admin can change it. Everyone else can still see the amounts they entered, but not edit them. The Total shows only for people who can see amounts.
- Super users and marketing admins are **notified** when a budget is added to an event.
- The combined budget report (tick events, then Create Budget) now needs its own permission, **Create Event Budget Report**.
- The "Create PO" box on Stall Design is removed.
- Anyone who can create or edit events can now pick employees from HRMS on an event, without needing extra permissions.
- The production-team travel alert and its "Days Before Exhibition" field are removed.
- Deleting a payment, vendor, local travel entry or gift on an event now asks for confirmation first.

#### Events — Export and domestic events
- Events in an **Export domain** can only be created and managed by that domain's head, by a super user, or by someone given the new **Create Export Events** permission. A person with that permission sees only the export events they created.
- Export events are hidden from everyone else: the list, links, files, reports and dropdowns. Domestic events are visible to everyone who can view events.

### ⚙️ Backend
- Seminar event type, Food / Supplies / Other / Lecturer costs and their files.
- Totals follow the event type and match what the screen shows.
- Export-domain rules and the new event visibility rules are enforced on the server.

---

## [2026-12-01] — Travel, Local Travel & Hotel, Price Book, new Analysis charts and quick-view panels (v1.5.4)

### 🖥️ Frontend

#### Events — Travel, Local Travel & Hotel
- **Travel**, **Local Travel** and **Hotel & Accommodation** are now separate. Earlier amounts are kept.
- **Travel** records each trip by flight, train or bus with the date, who travelled, tickets and invoices.
- **Local Travel** records the amount with as many proof files as you need.
- **Hotel** records the hotel name and address, each room with its price per night × nights, who stays in which room, the final billed amount and invoices.
- Trips, hotels and payments are added and edited in a **popup**. Saved entries show as read-only lines with an edit icon.
- Employees are picked from a dropdown with tick boxes. Chosen people show as chips, and a hint tells you that you can select many.
- The delete message now says clearly what will be removed, including its files.
- The tab you are on stays open after you refresh the page.
- Employee **names** are shown instead of "Employee #94".

#### Events — Space Booking & Stall Designs
- Space booking shows the **exhibition name** instead of a vendor name. The "PI sent to accounts" tick is removed and the amount is called **Amount finalised ₹**.
- Each space payment can have its own **invoice file**.
- Stall and banner designs can have **many revisions**, and you can mark one as **Final**.

#### Events — Analysis & Reports
- The Analysis tab has new charts: headline numbers, a budget-used ring, where the money went, budget against spent for each cost item, space booking payments, travel by type, hotels, and what the exhibition's leads returned.
- The graphs in the Excel and PDF cost report match: budget against spent turns red when over budget, where the money went is a pie, and a new space booking payments bar appears when payments exist. All graphs fit on one PDF page.

#### Events — Price Book
- New **Price Book** (Events → Price Book) keeps hotel room prices by the number of people in the room, and gift prices.
- Prices are added automatically when an event is saved. A changed price replaces the old one, and each event keeps its own row. A **Fill from events** button adds prices from events saved earlier. You can also add, edit or delete prices by hand.
- Each price shows the date of the event it came from and a link to that event. Hotel prices also show the invoice files, which you can preview or download.
- When adding a hotel or a gift to an event you can pick a saved one, and the saved price for that room size is offered.
- People without access to an event see "Another event" instead of its name and invoices.
- The Price Book has its own permissions: view, create, edit and delete.

#### Events — Machine Transportation
- Exhibitions have a new **Machine Transportation** cost. The Budget Plan has a line for it, and the event has a new tab.
- Add each machine in a popup with its name, where it moved from and to, the amount and any number of files. Saved machines show as read-only lines with edit and delete.
- It is counted in the totals, the Analysis charts, the Excel and PDF reports and the yearly exhibition budget.

#### Events — Quick View
- Click an event on the Events list, or the eye icon, to open a **side panel** with its summary: dates, budget, spent, team and cost by item. **Open full page** and **Edit** are inside it.
- In the sidebar, **Events** now opens into **All Events** and **Price Book** for people who can see the Price Book.

### ⚙️ Backend
- New Price Book service with its own permissions.
- Employee names are looked up in bulk and kept for a short time, so pages load faster.
- Trips, hotels and invoices are saved with each event and shown in the Audit Log in plain words.

---

## [2026-11-28] — Event budget planning, combined exhibition budget & smoother page loading (v1.5.3)

### 🖥️ Frontend

#### Events — Budget Planning
- You can now **create an event without a budget**. After creating it, a **Budget Plan** page lets you enter the planned amounts, or skip and add them later. Employees can be added after the event is created.
- Space booking is worked out for you: **area (sq m) × price per sq m**. **Travel & Hotel** is one item with the number of people and one total budget.
- Actual costs are added later in the event tabs. The Analysis tab shows **planned, actual and the difference**.
- Stall vendor and banner design amounts can now be entered and are counted in the total spent.
- What you type in one event tab is now kept and saved when you move to another tab. You are warned before refreshing or closing the page with unsaved changes.

#### Events — Yearly Exhibition Budget
- New **financial year** filter (April to March) on the Events list.
- Tick exhibitions, or use **Select all**, and click **Create Budget** to see one combined budget with quarterly totals. It shows planned budgets only, and lists any exhibition that has no budget yet.

#### Events — Excel & PDF
- The combined budget, an event's budget plan and an event's cost report can be downloaded as **Excel or PDF** in a clean, print-ready layout with totals and space to sign for **Prepared by** and **Approved by**.
- Excel totals are live formulas. The budget plan and combined budget PDFs also include a small cost chart.

#### Event Cost Report
- Excel and PDF files now have clear names, for example "Exhibition Cost Report - Event Name - 19 Nov 2026".
- The report shows Budget, Spent and the difference, **wide graphs** comparing budget with spending and showing where the money went, and details of local travel, gifting, space booking payments and employees.
- The PDF is landscape. Excel has **Summary**, **Graphs** and **Details** tabs. The Excel graphs are pictures: export again after changing numbers.

#### Entering Actual Spend
- A new **Employees** tab on each event lets you add or remove people at any time until the event ends.
- Each cost tab shows your **Budget**, what you have **Spent** and whether you are over or under.
- You only enter the **amount spent**. Space booking area and price are no longer typed again.
- Space Booking, Travel & Hotel and, for roadshows, Table Booking take **one amount** each.
- **Travel tickets** no longer disappear after refreshing, and earlier ones show again. Local travel proofs stay with the correct expense.

#### Events List & Audit Log
- The **Budget** column shows only the planned budget, or "Not set". Money spent stays in the **Spent** column.
- Your chosen financial year and ticked exhibitions stay after refreshing or going back, and the year box no longer overlaps the Roadshow button on small windows.
- The **Audit Log** now shows event changes in plain words with amounts and names. It also records attachment downloads and budget previews, Excel and PDF exports.

#### Smoother Page Loading
- When you refresh a page, it no longer slides in from behind the menu or shows a grey bar moving down the screen. The menu, top bar and option switches also no longer grow or shift into place.

---

## [2026-11-25] — Detail side panel in Database, Visiting Cards export & a cleaner MIS (v1.5.2)

### 🖥️ Frontend

#### Database
- Click any **Contact, Customer, Organization or Visiting Card** to see its details in a **side panel** that slides in from the right. Details are grouped (contact, company, ownership, notes), emails, phone numbers and websites are clickable, and an **Edit** button is at the bottom if you are allowed to edit. Close it with ✕, Esc or by clicking outside.
- **Visiting Cards:** new green **Export** button that downloads all cards matching your search as a spreadsheet (CSV). Only super admins can see it.

#### MIS
- A person's month now opens in the same smooth side panel, with the month status shown next to their name and Prev / Next to move between people.
- Team overview table is easier to read: money changes are shown short (for example ₹7.5 Cr), zeros are greyed out, each person has an avatar, "Not due yet" is lighter, and long "needs attention" lists are shortened to two with "+N more" (hover to see all).

## [2026-11-17] — Easier-to-read Audit Logs, Series filter on Quotations & quote numbers that no longer get lost (v1.5.1)

### 🖥️ Frontend

#### Audit Logs
- The filters now fit on **one row**: search, one **Date** box (Any time, Today, Last 7 days, Last 30 days, or Pick dates), Type, Action and User. The table starts higher, so more entries are visible without scrolling.
- Easier to read: the date column says **Today**, **Yesterday** or a date like "17 Nov 2026", the time is always on a **12-hour clock with seconds** (for example "3:21:32 pm"), and the labels and text are bigger and darker.
- Database numbers such as "Enquiry #130" are no longer shown; the lead's name is shown instead.
- Search now shows **why a row matched** (the matching words are highlighted), says how many results were found, and pressing **/** jumps to the search box. You can also search by a lead's **quote number**.
- A lead's name in the log **opens that lead**. When you come back with Back, your search, filters and the Audit Logs tab are still there.
- New **Refresh** button to see the newest entries, and a clear "No entries match" message with a Clear button when nothing is found.

#### Quotations
- New **Series** box next to Search, so you can show only the quotations in one numbering series straight away. It lists only the series your quotations actually use.
- The **Filters** panel is smaller and tidier, and its Industry, Domain and Region lists are now searchable dropdowns.

#### Leads
- Moving a lead on the board no longer lets you add a quotation in the pop-up (add it from the lead page); you can still attach files there.
- In that pop-up, **Generate lead number** is now **Preview lead number**: it shows the next number without using it, and the real number is taken when you press **Confirm**.
- When adding a lead's first quotation you now choose **either** a numbering series **or** type a number. Typing a number clears the series, so the number you typed is the one that is saved.

#### Numbering Series
- The **#** button now only shows the next number; it no longer uses up a real number each time it is clicked.

### ⚙️ Backend (API)

#### Numbering & Leads
- Quote numbers and lead numbers can now be up to **255 characters**, so quotes for companies with very long names can be saved. Before, saving such a lead failed and used up a number every time.
- If a lead or quotation does not save, the number it picked is **given back** instead of being lost, so numbers no longer skip. A clear message explains what went wrong.
- Every number taken while saving a lead is now **recorded in the Audit Log** with who took it.

#### Audit Log
- Audit Log search also finds a lead by its quote number.

---

## [2026-10-23] — Won by Person widget, Star Performer fix, Won/Lost dates on lead cards & Leads filters remembered (v1.5.0)

### 🖥️ Frontend

#### Dashboard
- **Monthly Target** is easier to read: the numbers on the left are bigger and clearer, and when you point at the orange "should be here today" line, the black "Target" line or the blue bar, a small box shows the exact amount.
- New **Won by Person** card on the Super Admin dashboard: every employee who won a lead, with the total won lead amount and the number of leads, biggest first. Filter by **Month**, **Quarter** (pick Q1 to Q4 of the financial year, April to March) or **Year**.

#### Leads
- Cards in the **Won** and **Lost** columns now show the date, for example "Won on 12 Oct 2026" with the closed value, and "Lost on 12 Oct 2026". A Won lead that was never given a Won date shows "no date". For Lost leads the date is the last time the lead was updated.
- The **Won/Lost** button, the **date filter**, the **employee filter** and **Created by me** are now kept when you open a lead and press Back, instead of switching off again.

### ⚙️ Backend (API)

#### Dashboard
- New **Won by Person** data for the Super Admin dashboard, available to super admins only. A lead filed on someone's behalf counts for that person.
- A **domain head** can no longer be picked as the **Star Performer**, whichever of their two numbers (employee number or login number) their sales were saved under.

---

## [2026-10-21] — Follow-ups Needed, Monthly Target pace chart, Lost in Leads by Region, clearer Roles page & smarter Who's Online (v1.4.9)

### 🖥️ Frontend

#### Dashboard
- The **Follow-ups Needed** and **Recent Leads** cards are removed from the dashboards, along with the **Won vs Lost by Region** card and the **Won Value — Last 6 Months** chart, so each dashboard is simpler.
- **Monthly Target** now sits full width right under the greeting with a simple progress bar: what has been won so far, where you should be by today, and an "ahead of pace" or "behind pace" note. New **Month / Quarter / Year** buttons show the target for this month, for any quarter so far this financial year (Q1 = April to June), or for the whole year, and a finished quarter shows whether the target was met.
- The four number cards (Leads, Hot Leads, Open Pipeline, Quotes Sent) and the **Won vs Lost** card are removed to keep the top of the dashboard simple. The greeting still shows your follow-ups, hot leads and open leads.
- The **Leads by Region** widget now also shows **Lost**: a Lost tile with the value lost and the count, a red Lost bar for each region, and the lost count on each region's summary.
- The **By stage** view in the Lead Breakdown card is now a column chart, one column per stage, so it is easier to compare stages at a glance.
- The **Star Performer** card has a new look with a soft glow and shine, and no longer shows the region.

#### Quarters
- "This Quarter" on the Leads, Orders and My Team pages, and the quotations-by-quarter chart, now follow the financial year (Q1 = April to June) exactly like the Domains targets. My Team's year filter is now **This Financial Year** (April to March).

#### Roles
- The **Marketing Roles** page now groups roles by level (highest first) with a summary at the top, a level bar and a permissions bar on each role card, and a clear System / Custom tag.

#### Who's Online
- The **Live Activity** page now updates the moment someone moves instead of asking the server every few seconds, and every screen now shows a clear name (for example "Service · Work Orders") instead of a web address.
- **Who's Online** now shows whether each person is **active**, **idle** or **away** with a green, amber or grey dot, so a browser tab left open no longer looks like someone working. A summary shows how many are in each state.

---

## [2026-10-21] — Lists remember where you were when you go Back (v1.4.8)

### 🖥️ Frontend

#### Going Back to a List
- Open a lead, order, contact or event from a long list, press Back, and you now land at the same spot instead of the top of the page.
- Your search, filters and page number are kept too, so you no longer have to set them up again.
- On the Leads and Orders boards, the sideways position and each column's scroll position are also restored.
- Works on Leads, Orders, Contacts, Organizations, Customers and the Events list. Opening a page fresh from the menu still starts clean.

#### Dashboard
- The **Open Pipeline** card now also shows how much has been quoted on your open leads (for example "₹120 Cr quoted") beneath the pipeline value.
- The **Leads by Region** widget is taller and now opens with four summary numbers for the selected period: total leads, the value of those leads, quoted value and won value. The lead value also appears for each region.
- On the Domain Head and Super Admin dashboards, **Recent Leads** and **High Value Leads** are now one **Leads** card with two tabs, so the dashboard is less crowded and nothing is lost.
- The **Performer of the Month** card is removed from the dashboards; the neighbouring cards now fill the space.
- The **Star Performer** now credits wins to the employee a lead was added *on behalf of*, instead of the coordinator who entered it.
- On the Region Head and Super Admin dashboards, **Leads by Stage** and **Lead Sources** are combined into one **Lead Breakdown** card, with stages on the left and sources on the right.

---

## [2026-10-17] — Star Performer of the Month, financial-year numbering & smoother order moves (v1.4.7)

### 🖥️ Frontend

#### Dashboard
- New **Star Performer of the Month** card beside the greeting on every dashboard: the person with the highest value of leads won this month, with their photo, name and region. Domain heads are not included, no amounts are shown, and it starts fresh on the 1st of each month. If nobody has won yet, it says so.
- The greeting banner is wider, and the four number cards (Leads, Hot Leads, Open Pipeline, Quotes Sent) now sit in their own row so their labels and amounts are easy to read.
- The **Monthly Target** card no longer breaks when a target is set far too low: the percentage stops at **999%+**, the amounts no longer wrap, and a short note points out that the target looks too low.
- New **Leads around the world** map on the Domain Head and Super Admin dashboards. It shades each country by how many leads it has, with a country list, domain buttons and a switch between **Leads, Won value and Open pipeline**. Domestic leads count as India, and for Export domains each region is shown as a country. Super admins and Export domain heads only.
- The hover boxes on all dashboard charts are smaller and tidier. On **Leads by Region**, the hover box now sits above the bars instead of covering them, and the region's ₹ amounts light up underneath while you hover.

#### Daily Service Reports
- The Indoor report now has a new **Store and Purchase** department with its own task types (Purchase Requisition, Enquiry, Quotation, PO Generation, GRN, Dispatch, Stock Verification, Vendor Follow up and more).

#### Orders
- Each order card on the board now shows its **quotation number** (the latest one, plus "+N more" when there are several).
- When you move an order to another column, **title and description are optional**. If you leave them empty, the log records "This order was moved from … to …" for you. Moving an order to **Lost** still needs a written reason.
- The move window shows an **arrow** between the old and the new status.
- Every status change is saved in the order's log once, with the old status, the new status, who made the change, and the date and time.

#### Numbering Series
- **Work Order** and **Job Number** are now available in the "Used for" list.
- New **Financial Year** button for patterns. It adds the financial year (April to March, for example 2026-27) and changes by itself each April.
- New **Every financial year** option for restarting the counter, so numbers begin again at 1 each April.

### ⚙️ Backend

#### MIS
- **Leads created** now follows the enquiry date. A lead entered late with an earlier enquiry date is counted in the month it came in, in both a person's MIS and the team overview. Past months update automatically.

---

## [2026-10-14] — Orders board filters, order value changes with a reason & simpler log options (v1.4.6)

### 🖥️ Frontend

#### Leads — Log Activity
- The file dropdown when logging an activity on a lead no longer offers **New Quotation**. It now shows only **Revise Quotation** and **Attachment**. New quotations are added from the **Inquiry 0** entry or the quote-number box.

#### Orders
- The **Orders board has the same filters as Leads**: Only mine, Hide Empty, filter by employee, and a date range (This Month, This Quarter or a custom range for heads and admins).
- **Newest orders first** in every column, older ones further down. The board now shows all orders, not just the first 100.
- **Changing an order's value asks for a reason** (at least 100 characters) right in the Edit order window, and everything is saved together. The reason is kept in the audit log and in the order's inquiry log.
- **The lead's value follows the order's value**, up or down, so targets stay correct. The audit log shows the lead's old and new value.
- **Re-adding a deleted order no longer shows a value of 0.** The **New Order** form now has an **Order value** box, filled from the lead and editable. Saving an order with a value also brings the lead's closed value back up to match, so the target counts it again. To repair a lead affected earlier, open its order, choose Edit, confirm the value and save.

---

## [2026-10-04] — MIS month-end review, OD plan and expected order upgrades, multi-entry DSR & a cleaner look (v1.4.5)

### 🖥️ Frontend

#### MIS (formerly Reports)
- The **Reports** page is now called **MIS**, built as a **month-end review**: from the 1st to the 10th it opens on last month, and you can switch months any time. Each month shows whether it is complete or in progress.
- **Team overview** for domain heads, region heads and admins: one row per person with won value against their monthly target, leads, activities, lost, last activity, and whether the OD plan and expected order are filed — with ▲/▼ changes against the month before, a **Needs attention** filter, search, sorting, grouping by region, and a **Download Excel** button.
- Click anyone to open their month in a **side panel** (with Previous / Next to move through the team): a summary, the **Plans** (OD plan calendar and visit table, expected order and the leads **carried forward**), and the **Won / Lost** leads. Wins show whether they came from the expected order or outside the plan.
- Each person's next-month plans show as **On time**, **Late**, **Not filed** or **Not due yet**, with alerts for anyone who missed.

#### OD plan
- For a visit, choose **who or where**: an **existing contact**, a **company and plant** (no person needed — add a new company and plant right there with its domain and region), or **just a place**. Companies you can pick follow the same visibility rules as the Organizations pages.
- **Unplanned visits:** record a visit that was not in the plan (today or earlier in the month). It works after the plan deadline, is tagged **Unplanned**, and shows in MIS next to the planned visits.
- The page now tells you what to do: **Step 1** pick the days, **Step 2** add a plan for each day, with clear **Add plan** buttons, visit / travel / return home as three buttons with hints, and a **Saved** tick after each save.
- Plans can only be made for **next month**; other months open read-only. The submission deadline is now the **last day of the month, 8:30 PM**.

#### Expected order
- A lead already in next month's plan is greyed out and **can't be added twice**; adding more later goes into the same plan.
- A richer **lead picker**: name, company, plant and region, stage, potential and quoted value, expected closing date, last activity and follow-up, with a stage filter, a "closing within 30 days" toggle and a bar showing the selected count and total value.

#### Daily Service Reports
- **Indoor, Outdoor and Expense reports take several entries in one submission** — several tasks, visits or days — as in the updated HRMS form. Each finished entry folds into a one-line summary you can edit or delete, with **Add another task / visit / day**, a total duration (Indoor) and a total of all days (Expense). Tasks may overlap in time.
- An Outdoor visit now needs a **company name or a reason for the visit** (either one).

#### A cleaner look
- **Dropdowns, inputs, date pickers, cards, buttons and pop-up windows** have a lighter, more modern finish: thinner borders, softer shadows, and a tick on the selected option. Sizes are unchanged. The smallest buttons now use normal text instead of tiny capitals.
- The **sidebar's** bottom section is more compact: Settings and Support sit side by side, the profile is slimmer, and the menu scrollbar only appears when you hover over it.

### ⚙️ Backend

#### MIS and plans
- New MIS data for the team overview and each person's month (wins, losses, quotations counted once with revisions, targets, plan filing times).
- OD plan entries can now hold a company, a plant and an unplanned flag, and saving a plan never removes unplanned visits.
- Expected orders and OD plans can only be created for next month, an expected order never repeats a lead, and a company or plant must be one you are allowed to see.

---

## [2026-09-30] — Service module: one work order per contract, approvals, reminders & reports (v1.4.4)

### 🖥️ Frontend

#### Contracts
- Creating a contract for a **new customer** now asks for the **contact person first, then the company, then the plant** — the same way the Lead form does. Type a name and you are offered existing contacts and customers to connect to, so the same person is **not turned into a second customer**. A **plant is now required** on every contract.
- The **numbering series** is picked from a list of your active series (no more typing a code that silently gave no number), and a contract that has no number yet can be given one while editing.
- **Customer part names, per contract:** record what a customer calls one of your parts, and the work order and the store screen show it next to yours.
- Customer search now finds the **contact person by name**, and look-alike customers show their customer number and plant so you can tell them apart.

#### Service plan & visits
- **Add visits one by one** — no more typing a number of visits and creating a plan first.
- Each visit has **our date** and the **customer's preferred date**; when the customer's date is filled in it takes priority for reminders, lists and work order dates.
- Choose the **engineer** for a visit (also when scheduling a visit from a complaint). The **assigned engineer can fill in and submit that visit's report**.
- The report is now called the **Visit report**. Once saved it opens as a clean read-only view with an **Edit** button, and uploading photos or documents no longer reloads the whole page.

#### Work orders
- **One work order per contract**, covering all its visits; each part says which visit it is for. Parts have a **unit**, and old work orders keep working.
- Send a work order to **one or several departments**. Upload the client's **work order file for each visit** (one file per visit; uploading opens 2 months before the visit), shared with those departments.
- **Approval follows the approval template set up in HRMS:** the work order shows who has to approve at each level, only that person can approve, and an approver can send it back with a reason. A **Reopened** tag and a history show when that happened, and a **Waiting for me** button lists what needs your approval. Reopening a work order now asks why.
- A cleaner work order page: a **Customer box** (company, contact person, plant), the status steps, and one tidy box for details, parts and the customer checklist — with **Edit** to change it. Editing a part no longer erases its shipment history, and changing a contract's plant now updates its visits and work order.

#### Store
- Record **each shipment of a part** with its date, quantity, docket number and courier — a part can be sent several times. The store screen groups parts by visit and shows a **countdown** to each visit.

#### Complaints
- Assign a complaint to a **department**, **add your own issue types**, see the **contract number** on every complaint, and tell contracts apart in the contract list (dates, plant, what is covered).

#### Reports
- A new **Service → Reports** page: by company, equipment, person and department, with dates and a CSV export.

#### Sidebar and orders
- A cleaner profile card and Administration section in the sidebar.
- **Deleting an order now takes its value off the target**, and the delete box tells you how much.

### ⚙️ Backend

#### Reminders
- Automatic reminders across the whole Service module: **contracts** ending, ended but still active, with no visits planned, or still a draft; **visits** overdue, done without a submitted visit report, or moved to a new date; **work orders** stuck waiting for approval, parts overdue, or the customer checklist not confirmed; **complaints** not assigned, waiting for approval, with no movement, or resolved but not closed; and a **PO difference** the customer has not answered.
- Parts still to send are reminded **30, 15 and 7 days** before each visit, and a missing work order file **30, 15 and 7 days** before too, to the department heads chosen on the work order.

## [2026-09-29] — Redesigned Dashboard (v1.4.3)

### 🖥️ Frontend

#### A new-look dashboard
- Every dashboard now opens with a **welcome banner** — a greeting, today's date, a one-line summary (follow-ups due, hot leads, open leads) and quick buttons for **New Lead**, **Log DSR**, **Leads board** and **Leads by Region** / **My To-Do**. The **Refresh** button (and, for admins, the role preview) now sits inside the banner.
- A **bento-style layout**: the banner sits next to your key numbers, the trend chart sits beside your monthly target and won/lost overview, and the list you work from every day (your follow-ups, or Leads by Region for domain heads and admins) runs full width below — cards fit together neatly on desktop, tablet and phone.
- The number cards now show **Leads, Hot leads, Open pipeline value and Quotes sent this month**.
- **Monthly target as a progress ring**, with what's achieved, the average per day and a projection for the month.
- A **Won vs Lost** card with your conversion rate, and **leads by stage** shown as easy-to-read bars with an open / won / lost summary.
- **Performer of the Month** sits higher up as a compact card.
- All cards share one clean style, lift slightly on hover, and show money the same short way everywhere (₹ Cr / L / K).
- While the dashboard loads you see soft placeholder shapes instead of a blank page, and if something fails to load there's a **Try again** button.
- Empty cards suggest a next step, such as **+ Add a lead** or **Go to My To-Do**.

#### Get things done from the dashboard
- **Follow-ups:** log a call or reschedule the follow-up straight from the list, without opening the lead.
- **My To-Do:** see the tasks assigned to you, overdue ones first, and tick one to mark it done — it's logged as your DSR.

#### Leads by Region graph
- The **Leads by Region** card is now a graph: for each region, the number of leads, quotations sent and won leads, with each region's quotation value and won value shown under the graph and when you hover. Switch between this month, this quarter, this financial year or all time, and click a region to open its leads.

#### Sidebar
- The left menu now scrolls when it doesn't fit on the screen, so every item can be reached on smaller laptops.

## [2026-09-28] — Daily Service Reports, Leads by Region, Detailed Audit Log & Quotation Fixes (v1.4.2)

### 🖥️ Frontend

#### Daily Service Reports (DSR) — now connected to HRMS
- A new **Work & Approvals** section in the sidebar with **Log DSR**, **View DSR History** and **My To-Do**. The "+" button in the top bar also has quick links to log a DSR or an expense.
- **Log DSR** opens as its own full page (not a pop-up) with tabs for **Indoor DSR**, **Outdoor DSR** and **Expense Report** — the same fields and dropdown choices as HRMS.
- Everything you log here is saved straight into HRMS, and anything logged in HRMS shows up here — it's the same data in both places.
- **Hours** are worked out automatically from the start and end time.
- You can **edit or delete** your own DSRs and expense reports while they're still waiting for approval.
- Only the old clipboard DSR shortcut in the top bar has been removed; the existing Marketing DSR page is unchanged.

#### DSR History
- Laid out like HRMS: **Indoor DSR**, **Outdoor DSR**, **Expense Report** and **Pending My Approval** tabs, each showing how many items it has.
- Dates shown as dd/mm/yyyy, with the employee's name and code, and Department / Task Type labels.
- Filter by date range, status and search text; managers can pick an employee to see their reports.
- **Pending My Approval** lists every DSR and expense report waiting for your decision in one place — approve (with an optional comment) or reject (with a reason). A count badge in the sidebar shows how many are waiting.

#### Create DSRs from lead logs
- Turn the inquiry/activity logs you added on leads into DSRs in one step.
- **Each log becomes its own DSR**, with its own start and end time you can adjust, and the log's text filled into Task Details.
- A log that has already been turned into a DSR is locked, so the same log can't be added twice.

#### Assign tasks & My To-Do
- Managers can **assign a task to one or more employees** with a "Complete by" date and time — each person gets their own task and a notification.
- **My To-Do** shows the tasks assigned to you. Marking one done automatically logs it as your DSR in HRMS.
- Managers also get a **Tasks I Assigned** view to edit or remove tasks they've given out.

#### Quotation values now follow the latest revision
- When a quotation is revised (e.g. QTN-001 → QTN-001(rev1) → QTN-001(rev2)), the lead card on the Leads board now shows the **latest revised price**, whether it went up or down.
- The **All Domains Quotation** bar counts each quotation **once**, at its latest price, in the quarter it was **first sent** — revisions no longer add up to an inflated total. This also applies to leads already in the system.
- The **Target** bar is unchanged — it still counts the Won amount.

#### Adding & removing quotations
- Clicking **Remove** on a quotation or attachment in a lead's Enquiry log now shows a warning with the quote number first — nothing is deleted until you confirm, so a mis-click can no longer lose a quotation.
- When adding a quotation file to a lead's **Inquiry 0**, you now pick which quote number it's for, and the box shows exactly what it will be saved as (e.g. `…/029(rev1)`) before you upload.
- **Revising a quotation now revises the one you choose.** On leads with several quote numbers, a revision of the second or third quote was previously saved as a revision of the first one.

#### Leads board search
- Search now also matches quotation numbers, and filtering happens instantly without reloading the board.
- A hint shows when a lead you searched for is in a Won/Lost column.

#### Audit Log
- Filter by **date range**, user, action and record type.
- Search by **lead name** as well as other words in the log.
- The list loads more entries automatically as you scroll.
- Entries now say **exactly what was affected** — the lead, enquiry, contract, visit, work order, organization, event or person by name, plus the quote number or file — instead of ID numbers like "attachment #49".
- Every **edit now shows what changed, from old to new** (e.g. "Phone: 98200 → 97300", "Quote value: ₹1,35,500 → ₹1,20,000"), shown as a short list under the entry.
- Removing a quotation from a lead is now found when you search that lead's name.

#### Leads by Region
- New **Leads by Region** card on the dashboard: for each region, the number of leads, quotations sent and their value, and won leads and their value — for this month, this quarter, this financial year or all time.
- New **Reports → Leads by Region** page listing every lead under its region with its quotation and won values, region totals and a grand total. Filter by period (or your own dates), domain, region, status, owner and search, and **download it as CSV**.
- Quotations count once at their latest revised price, in the period they were first sent; won leads count by their Won date. You only see regions and leads you already have access to.

#### Global search
- The search bar at the top now finds real records — leads, orders, contacts, organizations, customers and more — and takes you straight to them.
- Results respect your access: you only see records from the domains and regions you're allowed to see, the same as on the list pages.

### ⚙️ Backend
- New endpoint listing your own lead activity logs so they can be turned into DSRs.
- Quotation totals on leads and the dashboard now use the latest revision of each quotation.
- Revised quotation uploads are numbered from the quote you pick.
- New Leads by Region endpoint used by both the dashboard card and the report page, so their numbers always match.
- Audit log: readable names and old → new values on every change, word search, lead-name matching and filter options.
- New scoped global search endpoint.

## [2026-09-22] — Leads: Quotation Status Fix (v1.4.1)

### 🖥️ Frontend

#### Attaching a quotation file now moves the lead correctly
- When a lead is created without a quotation file and the file is attached later (via "Attach file" on the lead), the lead now correctly moves to **Quotation submitted** on the Leads board — this previously only happened when the file was uploaded at the time the quotation was first added.
- The lead's status now updates immediately on the lead's page after attaching the file, without needing to refresh.
- **This fix only applies going forward. Any lead where a quotation file was already attached this way before today will not move on its own — please move those cards to "Quotation submitted" manually on the Leads board so their status is accurate.**

## [2026-09-10] — Service Module: Contracts, Visits, Work Orders & Complaints (v1.4.0)

### 🖥️ Frontend

A new **Service** section in the sidebar covers everything that happens *after* a machine is sold and installed — the maintenance contract, the engineer visits, the parts the store sends, on-site calibration, the service report for each visit, and customer complaints. It appears only for people who have been given "view service" access, and every action within it (create a contract, approve a work order, close a complaint…) is its own separate permission.

#### Contracts
- Record an **AMC / AMC-I / CMC / CMC-I** maintenance contract for a customer's plant or site — start and end dates, terms & conditions, and an automatic contract number.
- Spell out **what's covered vs chargeable** line by line (spare parts, compressor, PLC, HMI, sensors…), and flip any line if you agreed something different with that customer.
- A tick-box for the case where everything is inclusive but extra charges are already built into the contract.
- If the customer isn't in the system yet, you can create them — company, contact person and a site — right from the contract form.

#### Service Plan & Visits
- Each contract gets a **service plan**: the customer's preferred service dates and how many scheduled visits the contract includes.
- **Add each visit with its date**, or quick-add blank slots to fill in later. Add **unscheduled** visits any time the customer asks for an extra one — no limit.
- **Rescheduling a visit requires a reason**, and every change is kept as history ("rescheduled ×2" — hover to see the old date and why).
- Completed visits are marked **Done** and turn green.
- Automatic reminders go out **15, 7, 3 and 1 days before** every visit (in-app and phone push). Changing the date restarts them.
- A single **Service Plan** list shows every visit across every contract, filterable by status, type and text.

#### Work Orders
- Raise a **work order** for any visit — it moves through **Prepared → Checked → Approved**, showing who did each step and when.
- **Approval is a separate permission** — whoever checks a work order can't approve their own. Approved work orders can still be edited; each edit is recorded as "edited N× after approval".
- List the **parts & materials** needed, each with a "needed by" date that fills in automatically (visit date minus the store's lead time).
- Build the **site-readiness checklist** — what the customer must have ready — send it to the customer, and tick items off as they confirm.

#### Store / Dispatch
- A dedicated **storekeeper worklist**: every approved work order still waiting on parts, most urgent first, with overdue dates in red and due-tomorrow in amber.
- For each part the storekeeper sets **Not sent / Partly sent / Fully sent**, notes what actually went out, and attaches proof (challan photo, packing slip). That status shows straight back on the work order.

#### The Visit & Service Report
- One page per visit captures everything: the **visit type** (Normal / Fitting-only / Migration), **calibration / validation** records (With Load / Without Load, hours, compressor count), any **PO difference** ("PO said X, the site needed Y") with an extra charge that only counts once the customer accepts, and **photos & documents**.
- Write and **submit the Service Report** — a summary plus an optional box for data exported from the customer's machine software.
- A complaint tied to a visit **cannot be closed until that visit's service report is submitted**.

#### Complaints
- Log a customer machine complaint against a customer and plant/site — issue type **H/W · S/W · PLC**, title, description, and planned time. It can optionally be linked to one of the customer's contracts, or marked "not under a contract (chargeable)".
- **Assign** it to an employee (who gets a notification); reassign later if needed.
- Status flow **Open → In progress → Resolved**, with a step back for "not actually fixed", and **Close** (a separate permission) that records the actual hours.
- An issue an engineer spots mid-visit starts as **Needs approval** and can't be worked until a coordinator approves it.
- **Reopen** a solved complaint (reason required) — its number gains an "i" each time (CMP-1 → CMP-1i → CMP-1ii) so repeat problems stand out.
- Every action is on the complaint's **timeline** — raised, assigned, reassigned, status changes, approved, reopened, closed, comments — and the list filters by status, type and text.

#### Still to come
- **Sending emails** — the PO-difference note to the customer, the service report to Accounts, and the customer feedback email — is fully recorded and has "send" buttons in place, but the buttons stay disabled until a mail service is connected. Nothing is lost in the meantime; only the actual send is missing.

---

## [2026-09-03] — Intranet Single Sign-On (v1.3.1)

### 🖥️ Frontend

#### Sign in from the Intranet portal
- Open S&M Hub straight from the Intranet portal (or from another Intranet app) and you are signed in automatically — no need to type your username and password again.
- If a sign-in link is broken or has expired, S&M Hub shows a clear message and a button to the normal sign-in page.

#### Switch to other apps from the sidebar
- The **"S&M Hub"** name at the top of the sidebar is now a menu. Click it to see the other Intranet apps you have access to and jump to any of them — again without signing in again.
- The menu only appears if there are other apps you can open; otherwise the name just shows as before.

## [2026-08-30] — Visiting Cards, Exhibition Attribution & Access Control (v1.3.0)

### 🖥️ Frontend

#### Visiting Card Contacts
- New **"Visiting Cards"** tab in the Database section, alongside Organizations, Customers, and Contacts.
- Shows business-card contacts — name, company, designation, phone numbers, emails, website, social links, address, notes — either pushed in automatically from the external card-capture app or added by hand here.
- Search, add, and edit visiting cards directly from this tab.
- **Convert to Contact**: turn a visiting card into a full Contact with one click, then finish assigning it a company, domain, and region on the familiar Contact form.

#### Exhibition Attribution
- A visiting card can now record **which exhibition it was collected at**. That choice carries over automatically when the card becomes a Contact, and again to any Lead created for that contact.
- Each exhibition's **Analysis tab** has a new **"Leads from this Exhibition"** section: number of leads generated, open pipeline value, won value, and a return-vs-spend figure, plus the list of those leads.
- The exhibition dropdown on the Visiting Cards form lists only exhibitions in your own domain.

#### Exhibition Travel Cost
- The Travel section of an exhibition or roadshow now has a **Travel Cost (₹)** field for flight and train ticket spend. Until now you could only attach ticket files with no way to record what they cost, so travel spend never appeared anywhere.
- The Analysis tab and the event's total spend now include travel cost alongside space booking, hotel, local travel, and gifting.
- Existing events show ₹0 for travel until someone opens the Travel tab and enters the amount — the figure was never captured before.

#### Uploaded File Names
- Each assigned person's uploaded travel ticket now shows its file name, with preview and download, instead of just a "Ticket Uploaded" tag.
- While a file is uploading anywhere on an event (stall design, banner design, travel tickets, local travel proofs), the file name and progress percentage are now shown instead of a bare progress bar.

### ⚙️ Backend
- New API for the external card-capture system to push captured business cards in and for staff to manage them.
- New lightweight "active exhibitions" endpoint so the external card-capture app can offer an exhibition picker without exposing internal budget or vendor details.
- Visiting cards, contacts, and leads can now carry an exhibition reference; a lead inherits it from its linked contact automatically. New per-exhibition lead and value report.
- Event records now store a travel cost value, included in the automatic total-spend calculation.

#### Exhibition Access Control
- Exhibitions and roadshows are now restricted by domain — previously every user could see every event across all domains.
  - Domain heads and coordinators see events in their domain(s); region heads, supervisors and region coordinators see events in their region's domain; other staff see only the events they are assigned to or created.
  - Creating an event stays open to anyone with the create-event permission, in any domain.
- The exhibition picker (in the app and for the external card-capture app) now only lists exhibitions in the user's own domain.

#### Fixes
- Fixed a server error when opening a report for a team member you don't have access to — it now returns a clear "access denied" instead of failing.
- Fixed a crash that could occur when creating a lead.

## [2026-08-20] — Leads Toolbar Cleanup & UI Color Tints (v1.2.10)

### 🖥️ Frontend

#### Leads Page Toolbar
- The 4 separate action buttons (Manage Statuses, Manage Lead Types, Number Series, New Lead) were collapsed into a single "Manage" dropdown, cleaning up the page header.
- Search, filter toggles, employee avatars, date range, and the Manage dropdown now sit in one compact command bar row.
- Filter checkboxes became pill-style toggle buttons (Won & Lost, Only mine, Hide Empty) with active/inactive states.
- Custom date pickers moved to their own row so they don't squeeze other buttons when selected.
- Fixed a runtime crash caused by an unresolved `Tag` icon import.

#### Subtle Color Tints
- Data table headers now use a soft blue-tinted background instead of plain grey, with light zebra striping on alternating rows and blue hover effects.
- Input fields have a faint blue default background and a stronger focus ring for better visibility.
- DatePicker focus rings and time selects use the same blue tint.
- Page headers now have a soft blue gradient wash behind the title area.
- Major form section headings (Lead Form, Settings) now have a blue left-border accent and blue-tinted section dividers.

## [2026-08-15] — Dashboard Redesign (v1.2.9)

### 🖥️ Frontend

#### A Cleaner, More Useful Dashboard
- Every dashboard (Employee, Region Head, Domain Head, Super Admin) now shares one compact, consistent layout: a slim 4-card KPI row on top, a target-progress hero, and charts that fill their cards evenly — no more mismatched card sizes or awkward empty gaps inside chart rows.
- KPI cards are more information-dense: a smaller value with a month-over-month trend chip and a mini sparkline under the number. Lead/Order cards link straight through to the Leads/Orders pages, and the won/lost split now shows as a small green-and-red donut on the conversion card.
- Card headers across the whole app were made slimmer so content (not chrome) dominates.

#### Target Progress
- The monthly-target hero now shows how many leads were won this month, how many days are left, and a projected end-of-month figure, so it reads as a living progress tracker rather than a static bar.

#### Performer of the Month
- Now a compact top-3 leaderboard with trophy/rank badges instead of a long list.

#### Loading
- The old centered spinner was replaced with a skeleton that mirrors the new dashboard layout while data loads.

#### Leads List
- "Recent Leads" now has a "View all leads →" link at the bottom for quick access to the full list.

#### Won vs Target Trend
- The 6-month chart on every dashboard now shows a dashed target line alongside your won value, so you can see at a glance which months beat (or missed) the monthly target for your scope.

#### Performer of the Month (Employees too)
- The top-3 leaderboard now also appears on the Employee dashboard beside the target-progress hero, so it's the same across all roles.

#### Tighter Cards
- Chart cards got lighter padding, giving the charts themselves more room without changing the layout.

## [2026-08-14] — Lead & Order Visibility Overhaul, Quotation Fix (v1.2.8)

### ⚙️ Backend

#### Who Can See a Lead or Order
- Leads and Orders are no longer automatically shared with everyone in their domain or region. A lead or order is now visible only to the person who created it, plus their reporting chain above them (their coordinator, region head, domain coordinator, and domain head) — never unrelated teammates or other regions.
- Whoever a lead or order is assigned to can still always see it, no matter their position.

#### Contacts & Customers Visibility
- The same rule now applies to Contacts and Customers: visible to whoever created them plus their reporting chain, instead of everyone sharing the same domain or region.

#### Leads Created On Someone's Behalf
- When a Domain or Region Coordinator creates a lead on behalf of a teammate, that lead now follows a tighter visibility rule: only the coordinator who created it, the teammate it was created for, and that domain's head can see it — not the wider team.
- A Region Coordinator can now create a lead on behalf of anyone across their whole domain, not just their own region.

#### Domain Head Visibility Fixed
- Domain Heads can now properly see contacts, leads, orders, and customers created by their team (Domain Coordinator, Region Heads, Region Coordinators, and Employees) — this was silently incomplete in some cases even when the team was set up correctly.
- Fixed an error that could interrupt saving changes to a Domain, including assigning a Domain Head or Coordinator.

#### Dashboard Numbers Now Match What You Actually See Elsewhere
- Fixed the dashboard's region breakdown and Performer of the Month leaderboard so they only count leads you'd actually be able to open on the Leads page — previously these two could show a broader picture than the rest of the app.

### 🖥️ Frontend

#### Add a Quotation Number to a Lead That Doesn't Have One
- A lead with no quotation number or file yet now shows a ready-to-use quotation entry automatically at the top of its Inquiry Log — generate a number from a series or type one in manually, attach the file, and add more than one at a time, all in one step.
- You can now add a new quotation to a lead at any time, even after it already has one — previously this only worked the very first time.

#### Quotation Number Reliability Fixes
- Leads that already have a quotation number no longer incorrectly show a prompt to add their first one.
- A lead's quotation number is now reliably kept up to date after adding one from the activity log.
- Fixed a rare issue where, when adding more than one quotation number to a new lead at once, one of the extra numbers could fail to be saved.

#### Add a Quotation to an Existing Lead — Review Before Saving
- The quotation box on a lead's Enquiry Log (for a lead with no quotation yet) now lets you build a list first: add a number and file, click "+ Add to list" to review it, add more, remove any you don't want, then click "Save quotation" once to save everything together — instead of it saving immediately with no chance to review.
- Generating a quote number here is now just a preview until you actually save — removing an entry from the list before saving no longer wastes that number.
- Fixed "Attach quotation file" staying on screen even after a quotation already had a file attached, making it look like something was missing. It now correctly reads "Add another quotation" once a file is already there.

#### Dashboards Are Live
- The new role-based dashboards (Super Admin, Domain Head, Region Head, Employee) are now switched on for everyone.
- Reworked the dashboard layout — Monthly Target and Performer of the Month now sit in their own row below your stats, charts are laid out side by side instead of stacked one after another, and the Recent Leads / High Value Leads / Follow-ups Due lists scroll within a fixed height instead of growing the whole page taller.
- Dashboard charts now use a more modern chart style with smoother lines and cleaner bars.
- Added a "last updated" indicator and a manual refresh button to every dashboard.

---

## [2026-08-13] — Lead Form & DSR Log Improvements, Audit Fixes (v1.2.7)

### 🖥️ Frontend

#### Leads — Easier, Cleaner Lead Form
- The "Assigned To" field is now available only to users who can actually assign leads (super admins, domain heads, and region heads), and it lists only the people in their own team — not the whole company directory.
- The lead form sections were reordered and every section now has a simple, plain-language description so it's clear what goes where.
- "Through" and "Referred By" each show a short hint right next to their label ("Where the enquiry came from." / "Who sent this lead to you.").

#### DSR — Enquiry Logs at a Glance
- The Leads and Orders enquiry logs now stack full-width as clean table rows instead of side-by-side boxes.
- Lead rows now show the potential value, expected closing date, and the enquiry source ("Through"), plus who the lead is assigned to.
- Order rows now show who the order is assigned to and the expected delivery date.
- Super admins (users with the marketing.admin permission) can pick an employee from a dropdown to view that person's DSR tasks, leads, and orders for the selected period.

### ⚙️ Backend

#### Audit Log — Lost Leads Now Log Correctly
- Marking a lead as Lost now records the action as "lost" in the audit log instead of being logged as a generic edit.

#### Audit Log — Expected Orders & OD Plans Tracked
- Creating an expected order report and saving an OD Plan now write an audit log entry, so those actions are traceable too.

---

## [2026-08-11] — Quotation Values Count Toward Targets, Quote Number Fixes (v1.2.6)

### 🖥️ Frontend

#### Quotations — Quote Number Stays Visible When Uploading a File
- Picking a quotation file no longer wipes the quote number you generated or typed — the number stays on screen next to the file, so you can always see which number the file is going under.

#### Quotations — No More Duplicate Quote Numbers (Generated vs Manual)
- Generated quote numbers (from a numbering series) and manually typed numbers are now committed separately when a lead is saved: generated numbers are created by the system exactly once at save time (the series counter advances once), while manual numbers are stored exactly as typed. Previously the two could get mixed together, which could produce duplicate quote numbers.

#### Quotations — Values Count Toward Targets Even Without a File
- A quotation no longer needs a file attached to count toward targets — file-less quotation rows carry a value that is counted the same way as file-based quotations, so you can enter the value on the spot or add it later.
- You can now add or edit the value on any quotation row directly from the enquiry log, even after the lead has been created.

### ⚙️ Backend

#### Quotations — Value on File-less Quotations
- File-less quotation rows can hold a monetary value, and that value counts toward targets just like file-based quotations.
- Added an endpoint to update a quotation's value without touching its file.

---

## [2026-08-10] — Multiple Quote Numbers, Dashboard Role Scoping, Date Format (v1.2.5)

### 🖥️ Frontend

#### Enquiry & Quotations — Multiple Quote Numbers Without Files
- A lead can now carry more than one quotation number, even before any quotation file is uploaded — the numbers are registered up front as file-less quotation rows, and you can attach the actual files to them later without retyping the number.
- Quotations that don't have a file attached yet now show "No file yet" instead of the old "Media Missing" warning.

#### Dashboard — Role-Scoped Stats & Widgets
- The Leads / Contacts / Customers summary cards now state what scope the numbers cover (for example "In my scope" or "Domestic scope") instead of a generic "Total in system".
- Widgets that only make sense for leadership (head summary, leads by region, quotation-submitted chart) and the audit-log widget are now hidden from roles that can't view that data.

#### Performance Leaderboard — Scoped to Your Team
- "Performer of the Month" now ranks only the people within your own scope (a domain head sees their domains, a region head or employee sees their regions) instead of a company-wide list.

#### Dates — Consistent DD/MM/YYYY Format
- Dates across the app now display in a uniform DD/MM/YYYY format (with time where relevant) instead of the browser's default.

#### Leads Kanban — Steady Follow-Up Glow (No More Blinking)
- The pulsing glow animation around follow-up-highlighted lead cards is gone — the colored halo now sits steady on the card instead of blinking, so urgent cards are still easy to spot without the distracting motion.

### ⚙️ Backend

#### Quotations — File-less Quote Numbers
- Leads can register pre-generated quotation numbers without an attached file, and the file fields are now optional — a quotation can exist before its file is uploaded.

#### Leads & Events — Database Role-Value Fix
- Saving or editing a lead could fail with a database error because the database was missing the "coordinator" role value the app already uses (the same class of problem could also affect event travel-proof files). The values are now in place, with a safe one-time patch script for existing databases.

---

## [2026-08-09] — Leads Kanban Card Cleanup, Automatic Follow-Up Highlighting (v1.2.4)

### 🖥️ Frontend

#### Leads Kanban — Card Cleanup
- Removed the "Source" line and the lead-type badge from Leads kanban cards, and combined the separate "Next follow-up" and "Last inquiry" lines into a single "Next follow-up" line, to reduce clutter on the card.

#### Leads Kanban — Automatic Follow-Up Highlighting
- Leads whose status carries an automatic "follow up every N days" rule, but which don't have a follow-up manually scheduled, now get the same graded red/orange/amber urgency highlighting and glow as manually scheduled follow-ups — previously only leads with a manual follow-up date showed this highlighting, so leads that were actually due (via the automatic rule) could sit unhighlighted.

### ⚙️ Backend

#### Employee Sync — Missing Names in Assignee Filters
- Some employees were showing as a plain "Employee 178"-style placeholder instead of their real name in assignee filters (e.g. Leads) — they had leads assigned to or created by them, but no region assignment of their own, so the "Sync Employees from HRMS" action never picked them up. Sync now also covers employees found as a lead's owner or creator, so re-running the sync fills in their real names.

#### Regions & Domains — Deletion Blocked by Removed Employees
- Removing an employee from a region (or replacing a domain's head/coordinator) now fully detaches them, instead of leaving a hidden link behind that only showed up later as an error when trying to delete the region or domain. Regions and domains that were stuck this way can now be deleted normally.

#### Regions — Multiple Coordinators
- Regions can now have more than one Coordinator, each with the same region-wide access as before — previously only a single person could hold that role per region.
- The Edit Region page now shows everyone currently assigned to the region (Head, Coordinators, Supervisors, Employees), with the ability to add or remove people directly from there.
- A region can no longer be deleted while it still has a Head, Coordinator(s), or other assigned employees — they need to be removed via Edit Region first, with a clear message explaining why if you try to delete too early.

---

## [2026-08-06] — Auto Quote Placeholder, Orders Inquiry Log Redesign, Comma-Formatted Values (v1.2.3)

### 🖥️ Frontend

#### Leads Kanban — Plant Field Fix
- Lead cards were showing "No plant" even when a plant was selected on the lead — the card was reading the wrong field name. Fixed to correctly display the assigned plant.

#### Leads — Auto Quote Number Placeholder ("Inquiry 0")
- When a lead is created (or later edited) with a quote number but no quotation file attached yet, the enquiry log now automatically gets a system entry holding that number, ready for a file to be attached — no more retyping the number into a new log entry later.
- Attaching a file to this entry automatically uses the lead's existing quote number, with no extra series or number selection needed.

#### Orders — Inquiry Log Redesign
- Orders' inquiry log now matches the Leads enquiry log's layout and capabilities: numbered entries, editing and deleting your own entries, and attaching files to an existing entry after the fact — previously attachments could only be added when first creating the entry.

#### Comma-Formatted Value Fields
- Price and value fields across Leads, Orders, Events, and Domains (potential value, quote value, closed value, order value, event costs, yearly targets) now show Indian-style comma grouping as you type (e.g. 1,00,000) instead of a long unbroken string of digits.

---

## [2026-08-05] — Follow-Up Urgency Highlighting, Orders Kanban Redesign, Paste Sanitizer, Profile Picture Fix (v1.2.2)

### 🖥️ Frontend

#### Leads Kanban — Graded Follow-Up Urgency Highlighting
- Kanban cards now color-grade by how close a lead's next follow-up is: red (overdue), orange (today), amber (tomorrow), yellow (this week), blue (later) — previously only a single amber "due" state existed, with no distinction between overdue and merely upcoming.
- Each urgency tier also gets a looping colored glow-pulse animation around the card border (intensity/speed scaled to urgency) and a matching colored label ("· Overdue", "· Today", etc.) next to the follow-up date.

#### Lead Follow-Up Date Picker — Timezone Bug Fix
- The "Custom follow-up" date/time picker on `LeadFormPage` was displaying the wrong hour/minute — it built the picker's input value from a UTC ISO string instead of local time, so the displayed hour was off by the browser's timezone offset (e.g. showing 04:45 when the actual saved time was 10:15 IST). The saved value itself was always correct; only the picker's own display was wrong. Fixed by building the input value from local date/time components.

#### Orders Kanban — Card Redesign
- Removed the hover tooltip (`OrderTooltipContent`) — phone, email, and Won date are now shown directly on the card face, matching how the Leads kanban already works. The tooltip's live-fetched attachment file list was dropped rather than moved inline, since showing it unconditionally on every card would fire one file-lookup API call per visible order.
- Extracted a shared `OrderKanbanCard` component used by both the "no status" column and the grouped status columns, which previously duplicated the same ~65 lines of card markup — a second copy that could (and previously did, elsewhere in this app) silently drift out of sync with the first.
- Kanban columns widened (`w-72` → `w-80`) and card padding/text sizes increased to comfortably fit the newly-inlined fields.

#### Orders Kanban — Smooth Scroll & Scrollbar Fix
- Fixed a gray padding "pillar" artifact on the left edge of the board: the page layout wraps every page in a container with its own horizontal scroll *and* 64px side padding, so the kanban board's own horizontal scroll was nested inside another scrollable region, exposing that padding strip. Same fix already applied to the Leads board — the board now bleeds to the container's full width instead of sitting nested inside it.
- Dragging a card near the left/right edge of the board (or a group's status row) now auto-scrolls smoothly, matching the existing Leads kanban behavior.

#### Global Paste Sanitizer
- Pasting "styled" Unicode text (e.g. 𝐁𝐨𝐥𝐝, 𝑖𝑡𝑎𝑙𝑖𝑐, 𝓼𝓬𝓻𝓲𝓹𝓽, or fullwidth text from fancy-text generators / social bios) into any input or textarea anywhere in the app now normalizes it back to plain characters, so it always renders in the app's own font. These aren't real font formatting — they're distinct Unicode look-alike characters that render stylized in every font, so no CSS rule could fix this; only text normalization can. Genuine accented text (café, Müller, naïve) is left untouched. Implemented as a single global paste listener, so no individual field/page needed changes.

#### Quotations Page — Filters Panel Fixes
- Fixed the Filters popover rendering one corner (bottom-right) as a sharp edge instead of rounded — caused by the popover's position being calculated from fractional (sub-pixel) coordinates, which some browsers render inconsistently when combined with `overflow-hidden` and rounded corners. Positions are now rounded to whole pixels.
- Enlarged the panel (300px → 420px, larger inputs) and nudged it further right relative to the Filters button.

#### Top Navigation Bar — Search Bar Spacing Fix
- The top nav bar was missing the same 64px left padding the page content area below it already has, so the search box sat flush against the sidebar with no gap while the page content had generous breathing room. Added matching padding so both line up.

#### Profile Pictures — Fixed Not Loading From HRMS
- Profile pictures from HRMS (navbar, sidebar, Who's Online panel, Live Activity page) weren't displaying anywhere. HRMS returns `profile_picture` as a path relative to its own server (Django `ImageField.url`), not a full URL — so this app, running on a different origin, was trying (and silently failing) to load the image from its own origin instead of HRMS's. Added `resolveHrmsMediaUrl()` to resolve relative paths against HRMS's origin before rendering; already-absolute URLs pass through unchanged.

---

## [2026-08-04] — Who's Online, Leads Kanban Redesign, Quotations Pagination & RBAC Filters, Top Performer Fix (v1.2.1)

### 🖥️ Frontend

#### Who's Online — Reconnecting WebSocket
- The presence panel's WebSocket now reconnects automatically with exponential backoff (1s → 2s → 4s → up to a 15s cap, plus jitter) if the connection drops — previously a dropped connection just went silently stale until the panel was closed and reopened.
- Added a 15s REST polling fallback that keeps the panel updating while a reconnect is pending, and stops automatically once the socket is back.

#### Who's Online / Live Activity — Shows What Record Someone's On
- The presence panel and Live Activity page now show which specific record someone's viewing (e.g. "Editing Lead — Acme Corp") instead of just a generic page category (e.g. "Editing Lead"), so you can tell at a glance who's on the same record as you.
- New `lib/presence-label-store.ts` lets any page announce a short label for what it's showing; only `LeadFormPage.tsx` uses it so far — extending to Orders/Events would take the same small change.

#### Leads Kanban — Card Redesign
- Cards now show phone, email, domain/region/lead-type badges, source, contact designation, contact location, and plant name directly on the card face — previously only visible by hovering a tooltip.
- Every field always renders, with a muted placeholder ("Not entered", "No region", "Not scheduled", etc.) instead of silently disappearing when empty, so the card gives a complete at-a-glance overview without needing to open Edit Lead.
- Quote number now shown as its own badge with an adjacent "view latest attachment" icon that fetches the file on click (not pre-loaded per card, to avoid a request-per-card on every board load).
- Owner (assignee) is shown only to users with `marketing.admin`.
- Removed the old hover tooltip (`LeadTooltipContent`) entirely, along with the now-dead `getFileTypeIcon` helper and its unused icon imports. Note: the tooltip's itemized list of *every* uploaded quotation file (each with its own "Open" link) is gone — the card's icon only opens the single latest attachment.
- Kanban columns widened (`w-72` → `w-80`) and the board now bleeds to the page edge instead of sitting inside the standard page gutter, to fit the extra card content comfortably.
- Dragging a card near the left/right edge of a scroll container (the board row, or a group's status row) now auto-scrolls smoothly instead of requiring a separate manual scroll step first.

#### Quotations Page — Pagination & Admin-Gated Filters
- Added pagination (page/page-size controls) to the quotations table — previously loaded every matching row at once with no paging UI.
- The Domain/Region filters (previously gated only by a raw `is_superuser` check, bypassing the permission system) now require `marketing.admin` on both frontend and backend.
- The Series filter dropdown now lists every active numbering series system-wide instead of only series that happen to appear on quotations already visible in the user's scope.
- Fixed the Series dropdown's opened list being clipped to the narrow filter panel width, truncating series names.

#### Bug Fixes
- `DataTable` now defaults its `data` prop to an empty array instead of crashing when passed `undefined`/`null` (e.g. from a stale or mismatched API response) — protects every page using the shared table component, not just Quotations.
- `EnquiryQuotationsPage` guards the paginated response shape before writing it to state, so a backend that hasn't yet picked up the new response format degrades gracefully instead of crashing the page.

### ⚙️ Backend

#### Presence Ping — Optional Record Label
- `POST /api/presence/ping` now accepts an optional `label` field (trimmed, capped at 80 characters) alongside the existing `page`, and returns it in the active-users list. Fully backward-compatible — omitting `label` behaves exactly as before.

#### Quotations — Pagination & Admin Gate
- `GET /api/quotations/` now accepts `page`/`page_size` and returns the standard paginated envelope instead of a bare list.
- Domain/region filtering now requires `marketing.admin` (checked inline via `HRMSRBACClient`) in addition to the existing super-admin bypass.

#### Top Performer — Explicit Month-to-Date Window
- `performer-of-month`'s date filter now runs through the current moment (`end = now`) instead of the start of next month — same practical result, but now explicitly correct rather than incidentally correct.

### 🛠️ Tooling
- `scripts/populate_changelog.py` now prints exactly which versions were newly added vs. already-existed-and-refreshed, instead of just counts.

### 📄 Documentation
- `CLAUDE.md`: added a role-scoping model summary (RBAC permissions vs. the separate per-role data-visibility layer) pointing to `ROLE_SCOPING_RULES.md`, a note flagging the AI-dashboard feature as intentionally-disabled-not-dead code (see `ai_dashboard_restoration.md`), a note on why `<StrictMode>` is disabled in `index.tsx`, and a new "Working with this user" section covering check-before-building, naming what's modified, and explaining fixes in plain language.

### 📁 Files Changed
| File | Change |
|------|--------|
| `components/ui/PresencePanel.tsx` | WebSocket reconnect with backoff; REST polling fallback while disconnected; renders combined page + record label |
| `pages/LiveActivityPage.tsx` | Renders combined page + record label |
| `hooks/usePresence.ts` | Sends optional label with heartbeat; immediate heartbeat on label change |
| `lib/presence-label-store.ts` | New — pub/sub store for a page to announce its current record's label |
| `lib/presence-utils.ts` | New `presenceDetailLabel()` helper |
| `lib/marketing-api.ts` | `pingPresence()` accepts `label`; `getMyQuotations()` returns paginated envelope, accepts `page`/`page_size` |
| `pages/LeadFormPage.tsx` | Announces the open lead's company/name as the presence label; clears on unmount |
| `pages/LeadsPage.tsx` | Kanban card redesign (new fields, placeholders, admin-gated owner); removed hover tooltip + dead helper/imports; wider edge-to-edge board; drag auto-scroll |
| `pages/EnquiryQuotationsPage.tsx` | Pagination UI; admin-gated domain/region filters; full series list; wider series dropdown; response-shape guard |
| `components/ui/DataTable.tsx` | Defaults `data` prop to `[]` instead of crashing on `undefined`/`null` |
| `au-marketing-api/app/presence.py` | `mark_presence()`/`get_active_users()` store and return optional `label` (trimmed, capped at 80 chars) |
| `au-marketing-api/app/routers/presence.py` | `PresencePing` accepts `label`; ping endpoint passes it through |
| `au-marketing-api/app/routers/quotations.py` | Pagination; `marketing.admin`-gated domain/region filters |
| `au-marketing-api/app/routers/dashboard.py` | `performer-of-month` date window now explicitly month-to-date |
| `au-marketing-api/scripts/populate_changelog.py` | Prints newly-added vs. updated version list |
| `CLAUDE.md` | Role scoping model section, disabled-AI-dashboard note, StrictMode note, "Working with this user" section |
| `package.json` | Version 1.2.0 → 1.2.1 |

---

## [2026-08-03] — Backend Fixes: Region Assignment NameError & Top Performer Ranking (v1.2.0)

### ⚙️ Backend

#### Region → Employee Assignment — Fixed NameError
- Fixed `NameError: name 'user' is not defined` on employee/region endpoints (assign employee, update assignment, remove from region, delete region) — `log_action(current_user=user, ...)` referenced a stale variable; now passes `current_user=user_info`.

#### Top Performer — Correct Ranking & Zero-Won Guard
- Fixed Top Performer selection breaking ties arbitrarily (ranked only by achievement %); now sorts by achievement % → won count → achieved value → name.
- Added a guard so a "performer" with zero won deals is no longer shown.

---

## [2026-07-31] — Won-Date Backdating, Orders Kanban Tooltips & Domain Achievement Indicators (v1.1.9)

### 🖥️ Frontend

#### Leads Kanban — Card Cleanup & Tooltip Fixes
- Removed the redundant email line from Kanban cards (still shown on hover via the tooltip).
- Fixed the attachment **Open** link — it was pointing at a raw server storage path on the wrong origin with no auth and always failed; now fetches an authenticated blob URL (`getLeadActivityAttachmentUrl`) and opens it in a new tab.
- Added file-type-specific icons for attachments (`FileText` for PDF/Doc, `FileSpreadsheet` for Excel/CSV, `FileImage` for images, `FileArchive` for zips) via a new `getFileTypeIcon` helper.
- Reorganized the tooltip into two tiers: a bordered "actionable" card (next follow-up, target closing, last inquiry) and a "Details" reference section (domain/region/lead-type badges, source).
- Attachments missing on the server now show a red "Missing" badge instead of a dead Open button; a genuine open failure now shows a toast instead of failing silently.

#### Won Flow — Backdated Won Date
- Added an optional "Won date" field to the Won modal (`WonClosedValueModal`), visible only to users with `marketing.create_lead`; defaults to today and blocks future dates.
- The backdated date is sent as both `closed_at` (on the lead) and `activity_date` (on the Won status-change activity) so downstream reporting stays consistent.
- Added the same backdated "Won date" field to the Edit Lead page's "Mark as Won" modal (`LeadFormPage.tsx`), which previously had no way to backdate at all — it only sent closed value + PO with no date.
- Both Won-date fields now render via the shared `DatePicker` component (see below) instead of a raw `<input type="date">`, with future dates disabled directly in the calendar.

#### DatePicker — Unified, Compacted & Range-Aware
- `UI/DatePicker.tsx` was a dead, unused native-input implementation completely diverged from `components/ui/DatePicker.tsx` (the one actually used across all 11 pages that render a date picker). Consolidated into a single implementation — `UI/DatePicker.tsx` now just re-exports `components/ui/DatePicker.tsx`.
- Made the calendar more compact: the day grid now pads to only as many rows as the month needs (5 rows most months, not a fixed 6), and dropdown padding/margins were tightened throughout.
- Added `minDate`/`maxDate` props — out-of-range days are greyed out and unclickable in the calendar, instead of only being caught by validation after the fact.

#### Orders — Backdated Won Date Visibility
- New Order form shows the selected lead's Won date next to the lead picker.
- Order detail page shows both "Won date" (from the lead, reflects any backdating) and "Order created" (always today) as separate fields.
- Order detail page and Orders Kanban now surface the lead's uploaded files (incl. the PO uploaded at Won) via a new hover tooltip (`OrderTooltipContent`) matching the Leads Kanban tooltip — same file-type icons, Open button, and "Missing"/error handling.

#### My Team — Fixed Stuck Skeleton & Redesigned Shimmer
- Fixed `SummaryContent` treating "no data for this filter" the same as "still loading" — it showed the loading skeleton forever whenever a domain/region filter matched zero employees. Now shows a proper empty state.
- Retuned `.shimmer-block`'s gradient from a bluish tint to a neutral slate gradient, and rebuilt the Performance Summary skeleton cards so icon, value, and label all shimmer together instead of a static icon beside an animated bar.

#### Domains — Achieved / Overachieved Quarter Indicators
- Split the binary "Completed" quarter badge into two tiers: **Achieved** (emerald, exactly at target) and **Overachieved** (teal, shows the real surplus e.g. "+₹2.4L over target", with a continuous glint sweep).
- Applied the same per-quarter status badges to the Quotation Submitted bar (previously had no achievement indicator at all).
- Bar segments now render with a per-quarter gradient reflecting that quarter's own achievement, instead of every segment sharing the whole-bar gradient.

### ⚙️ Backend

#### Lead Backdating — Permission Gated
- `update_lead` now honors a client-supplied `closed_at` when moving a lead to a Won status, instead of always forcing `datetime.now()`.
- Rejects future dates.
- Requires `marketing.create_lead` to backdate at all.
- Backdated Won transitions are recorded in the audit log with the chosen date.
- **Fix (same day):** an initial version of this change additionally required the requester to be on that fiscal quarter's `past_quarter_access` list (Settings → Visibility) before allowing a backdate into an already-ended quarter. That list only controls whether historical numbers are *displayed* on the Domains page — it's not an authorization mechanism — so requiring it on a write path incorrectly blocked users who had the right permission but weren't on that display allow-list. Removed; backdating is now gated on `marketing.create_lead` alone.

---

## [2026-07-30] — Kanban Column Sorting, Live Quotation Tooltips & Domain Target Fixes (v1.1.8)

### 🖥️ Frontend

#### Lead Kanban — Latest Leads at Top & Empty Column Toggle
- Sorted each Kanban column descending by timestamp (`updated_at`, `last_activity_date`, `created_at`) so the most recent leads appear at the top.
- Added **Hide Empty Boards** toolbar toggle to collapse empty Kanban status columns.

#### Lead Tooltip — Live Uploaded Quotations & Rich Details
- Live fetching of lead activities & uploaded quotation files (`getLeadActivities`) on hover.
- Lists uploaded quotation files with quote reference number (`#QUO-...`), quote amount (`₹X,XX,XXX`), and a direct **`Open ↗`** download/view link button.
- Added rich metadata: Contact Designation & Location, Phone, Email, Owner, Plant Name, Domain/Region badges, Source, Target Closing Date, Next Follow-Up, Last Inquiry, and Lead Notes snippet.
- Refined tooltip container per `@design.md` with a clean, 1px non-distracting Slate border (`border border-slate-200 shadow-xl shadow-slate-200/80 rounded-xl p-3`).

#### Sidebar & Modal Fixes
- Fixed version log modal auto-open bug in `Sidebar.tsx`: initialized state to current app version (`v1.1.8`) and deferred `localStorage` check until version is loaded.
- Release modal now auto-opens strictly once on new releases and remains accessible on demand via the sidebar version badge.

#### Settings & Domains — Visibility & Quotation Target Fixes
- Added `checkManagementRoleOrQuarterAccess` helper to extract user roles across Redux user shapes (`user.roles`, `is_superuser`, `primary_role`, `role_name`, `employee.role`, `scope.role`).
- Saved `user_details` (`id`, `first_name`, `last_name`, `role`) alongside `user_ids` in `past_quarter_access` so assigned users persist on page refresh.
- Management role bypass (`domain_head`, `domain_coordinator`, `region_head`, `admin`, `super_admin`) for Domain past-quarter target & quotation progress bars.

### ⚙️ Backend

#### Dashboard & Quotation Stats
- Expanded `getScopeTargetStats` in `dashboard.py` to count quotations from all quotation-related statuses (`set_when_quotation_added`, `set_when_quote_number_generated`, `code == "quotation_submitted"`).
- Wrapped all timestamp columns (`Lead.closed_at`, `Lead.updated_at`, `Activity.activity_date`, `Lead.created_at`) with `func.date(...)` to fix PostgreSQL type mismatch errors and prevent HTTP 500 crashes.
- Added fallback calculation to `Lead.potential_value` for leads in quotation statuses.

---

## [2026-07-30] — Past Quarter Progress Visibility Controls (v1.1.8)

### 🖥️ Frontend

#### Settings — Visibility Tab
- Added new `Visibility` tab in SettingsPage for managing who sees past quarter data
- Quarter selector (past quarters only) + employee search with multi-select checkboxes
- Assignments list with quarter badge, employee name, and remove button
- Save/clear buttons to persist to `past_quarter_access` settings

#### Domains Page — Conditional Past Quarter Bars
- Fetches `past_quarter_access` from settings on page load
- Each quarter's target and quotation bar fills respect per-quarter, per-user access
- Removed active quarter highlight rings from bar columns (cleaner design)

#### Bug Fixes
- Fixed `visibilityQuarter` not being declared in state — added missing `useState('Q1')`
- Fixed Select import — was using HTML `<select>` wrapper instead of custom dropdown component
- Fixed duplicate `filteredVisibilityUsers` declaration
- Fixed `page_size: 200` (was 1000 causing API validation error) in employee search
- Fixed TypeScript type errors on `DomainsPage.tsx` and `SettingsPage.tsx` during build

### 🐍 Backend

#### Production Dashboard Seeding
- Added `scripts/seed_production_dashboards.py` and `.server-operator/seed_dashboards.serop` task to seed role-based dashboards (Super Admin, Domain Head, Domain Coordinator, Region Head, Sales Rep) in production without seeding demo leads or contacts.

---

## [2026-07-29] — PQ Platform Support Tickets Integration (v1.1.7)

### 🖥️ Frontend

#### Support Tickets Page — Replace FAQ with Ticket Dashboard
- Replaced old `SupportPage.tsx` (FAQ/help center) with new `SupportTicketsPage.tsx`
- Inline ticket creation form with `<Select>` for type (Bug / Feature), title input, description textarea, and submit button
- Tickets history table showing ID, title, type, and date — links to CRM for external tracking
- Empty state when no tickets exist
- Nav link renamed from "Support" → "Support & Tickets"
- Ticket icon button in Navbar with custom `Tooltip` component

#### API Client
- Added `getTickets()`, `createTicket()`, `sendFeedback()` and `SupportTicket` interface to `marketing-api.ts`

### 🐍 Backend

#### PQ Platform Integration
- Added `pq-befu==0.1.0` to requirements and installed in virtual environment
- Added PQ config env vars (`PQ_API_KEY`, `PQ_BASE_URL`, `PQ_CRM_TICKETS_URL`, `PQ_PRODUCT_ID`) to `app/config.py`
- Initialized `PQClient` in lifespan and `FastAPIMiddleware` at module level in `app/main.py`
- Added `SupportTicket` model to `app/models.py` with fields: `id`, `user_employee_id`, `user_username`, `ticket_id`, `title`, `description`, `ticket_type`, `rating`, `created_at`, `updated_at`

#### Tickets Router
- Created `app/routers/tickets.py` with endpoints: `GET /api/tickets/`, `POST /api/tickets/`, `POST /api/tickets/feedback`
- Fixed `user_info` field extraction to use nested structure (`employee.id`, `user.username`) matching other routers

---

## [2026-07-05] — Bug Fixes: Quote Numbers, Series Update & Value Validation (v1.1.6)

### 🖥️ Frontend

#### Lead Form — Quote Number Preservation on Add to List
- Fixed quote number being reset to null when using "Add to list" — `generatedQuoteNumber` is now carried forward into each quotation entry
- Removed `setGeneratedQuoteSeriesCode(null)` call that was incorrectly clearing the series after selection

#### Lead Form — Quote Value Validation on Submit
- Added validation to block submission when "Create Quotation" is enabled but quote value is empty
- Added per-quotation validation for empty values in multi-quotation mode

#### Numbering Series — Reset Period Now Saved on Edit
- Fixed `reset_period` (e.g. Monthly/Yearly) not being loaded when editing a series
- Fixed `reset_period` not being sent in the update payload

### 🐍 Backend

#### Series Update — Fix NameError Crash
- Fixed `NameError: name 'user' is not defined` when updating a numbering series — `user` → `user_info` (line 334)

---

## [2026-07-05] — Contact Domain/Region Auto-Derived from Plant & UI Cleanup (v1.1.5)

### 🖥️ Frontend

#### Contact Form — Domain/Region Auto-Derivation
- Removed Domain & Region collapsible panel from ContactFormPage — domain/region no longer manually editable on contacts
- Removed domain_id/region_id from form state and initial data
- Removed loadUserAssignments and associated region loading based on formData.domain_id
- Contact form now loads regions based on userDomainId only
- Plant creation flow uses userDomainId instead of formData.domain_id

#### Contact Form — Selected Plant Display
- "Selected plant" section now always shows domain and region labels (with fallbacks: "No domain" / "No region" or Domain #ID / Region #ID when names are unavailable)
- Added "Edit plant" action button that navigates to `/organizations/{orgId}/edit?tab=plants` for quick access to plant details

#### Contacts List — Filter & Badge Cleanup
- Removed domain/region filter dropdowns and FilterPopover from ContactsPage
- Removed "Region / Domain" badge column from table
- Removed domain_id/region_id from getContacts API call params

### ⚙️ Backend

#### Contact Domain/Region Auto-Derivation
- ContactBase.domain_id changed from required `int` to `Optional[int] = None` in schemas
- Contact.domain_id column changed from `nullable=False` to `nullable=True` in models
- Create contact endpoint: domain/region now auto-derived from linked plant instead of validated from request
- Update contact endpoint: domain/region re-derived from plant on change
- List contacts endpoint: removed domain_id/region_id from query parameters

#### Bug Fix — regions.py log_action Crash
- Fixed `NameError` in region create (line 228) and update (line 284) — `log_action(current_user=user, ...)` changed to `current_user=user_info` (variable did not exist in scope)

### 📁 Files Changed
| File | Change |
|------|--------|
| `pages/ContactFormPage.tsx` | Removed domain/region panel, form state, loadUserAssignments; simplified region loading; added always-show domain/region labels + Edit plant button |
| `pages/ContactsPage.tsx` | Removed domain/region filters, FilterPopover, badge column |
| `lib/marketing-api.ts` | Contact.domain_id made optional; getContacts params cleaned |
| `au-marketing-api/app/schemas.py` | ContactBase.domain_id: int → Optional[int] |
| `au-marketing-api/app/models.py` | Contact.domain_id: nullable=False → nullable=True |
| `au-marketing-api/app/routers/contacts.py` | Create/update auto-derive domain/region from plant; list no longer accepts domain_id/region_id params |
| `au-marketing-api/app/routers/regions.py` | Fixed `user` → `user_info` NameError in log_action calls |

---

## [2026-07-01] — Plant Required on Org Creation & Region Search Fix (v1.1.4)

### 🖥️ Frontend

#### Plant Now Required on Organization Creation
- Organization creation now requires at least one plant — validation added across OrganizationFormPage, LeadFormPage, ContactFormPage, CustomerFormPage
- Added plant name validation guards before `createOrganization` API calls in all 4 pages
- Updated label from "Plant (optional — created with organization)" to "Plant (required — created with organization)" in LeadFormPage
- Removed free-text Country input from all plant forms in LeadFormPage, OrganizationFormPage, ContactFormPage, CustomerFormPage — region/country selection now done exclusively via the Region/Region (Country) dropdown

### ⚙️ Backend

#### Regions Search
- Added `search` query parameter to `GET /api/regions/` endpoint with `name` ILIKE filter — region dropdowns now properly filter results when typing

### 📁 Files Changed
| File | Change |
|------|--------|
| `pages/OrganizationFormPage.tsx` | Added plant required validation; removed Country input |
| `pages/LeadFormPage.tsx` | Added plant validation in 3 flows; removed Country inputs; updated label |
| `pages/ContactFormPage.tsx` | Added plant validation; removed Country input |
| `pages/CustomerFormPage.tsx` | Added plant validation; removed Country input |
| `au-marketing-api/app/routers/regions.py` | Added `search` parameter + ILIKE filter |

---

## [2026-06-29] — Plant-Based Contact Region & Audit Log Coverage (v1.1.3)

### 🖥️ Frontend

#### Plant Domain/Region
- Added `domain_id`/`region_id` to Plant type; plant forms now have region pickers (country picker for Export domains with auto-create), plant detail cards, and auto-fill of contact region from selected plant
- Lead Form: Decoupled lead region from contact region — lead's "Domain & Region" section stays independent; contact gets region from plant (editable)
- Plant Cards: Show full plant details (name, address, domain, region) when a plant is selected across LeadFormPage, ContactFormPage, CustomerFormPage, and LeadsPage Kanban modal
- Export Domain Auto-Create: Selecting a country in a plant form auto-creates the region if it doesn't exist

#### Kanban "Last Inquiry"
- Now filters to only inquiry-type activities (`call`, `email`, `meeting`, `note`) — excludes system entries like status changes, lead edits, quotation uploads

#### ContactFormPage Fixes
- Removed phone required validation — phone is now optional on both create and edit
- Changed email field from `type="email"` to `type="text"` to stop browser @ validation
- Plant dropdown now auto-fills contact's domain/region from selected plant (same as LeadFormPage)
- After creating a new plant inline, contact's domain/region auto-fills from the new plant

#### Label Updates
- "Plant" → "Plant / Location" across LeadFormPage, ContactFormPage, CustomerFormPage, LeadsPage
- "Plants (address, pin code, city, country)" → "Plants / Locations" in OrganizationFormPage

### ⚙️ Backend

#### Lead Region Validation
- Removed "Lead region must match linked contact region" and "Lead region must match linked customer region" checks in `leads.py`

#### Plant Model & CRUD
- Added `domain_id` and `region_id` columns to Plant model and all Pydantic schemas (`PlantBase`, `PlantInlineCreate`, `PlantCreate`, `PlantUpdate`, `PlantResponse`)
- Updated organization plant create/update endpoints to pass `domain_id`/`region_id`

#### Last Activity Date
- Kanban "Last inquiry" now only considers inquiry-type activities (`call`, `email`, `meeting`, `note`)

#### Audit Logs — Added to missing routers
- `domains.py`: create / edit / delete domain
- `regions.py`: create / edit / delete region + employee assignments
- `employees.py`: edit / sync from HRMS
- `events.py`: create / edit / delete / end event + upload / delete files
- `organizations.py`: create / edit / delete org + create / edit / delete plant
- `series.py`: create / edit / delete numbering series
- `tasks.py`: create / complete task
- `leads.py` (new): activity update / activity delete / quotation upload

### 📁 Files Changed
| File | Change |
|------|--------|
| `au-marketing-api/app/models.py` | Added `domain_id`/`region_id` to Plant model |
| `au-marketing-api/app/schemas.py` | Added `domain_id`/`region_id` to Plant schemas |
| `au-marketing-api/app/routers/leads.py` | Removed region-match validation; filtered last_activity_date; added audit logs for activity update/delete + quotation upload |
| `au-marketing-api/app/routers/organizations.py` | Pass `domain_id`/`region_id` in plant CRUD + audit logs |
| `au-marketing-api/app/routers/domains.py` | Added audit logs |
| `au-marketing-api/app/routers/regions.py` | Added audit logs |
| `au-marketing-api/app/routers/employees.py` | Added audit logs |
| `au-marketing-api/app/routers/events.py` | Added audit logs |
| `au-marketing-api/app/routers/series.py` | Added audit logs |
| `au-marketing-api/app/routers/tasks.py` | Added audit logs |
| `au-marketing-api/migrations/env.py` | Added Plant import |
| `lib/marketing-api.ts` | Added `domain_id`/`region_id` to Plant type & API |
| `pages/LeadFormPage.tsx` | Plant region pickers, plant cards, auto-fill contact from plant, decoupled lead region, export auto-create |
| `pages/ContactFormPage.tsx` | Plant region pickers, plant cards |
| `pages/CustomerFormPage.tsx` | Plant region pickers, plant cards |
| `pages/LeadsPage.tsx` | Kanban "Last inquiry" filter, plant cards, auto-fill from plant |
| `pages/OrganizationFormPage.tsx` | Domain/Region fields on plant forms |

---

## [2026-06-28] — Typography Cleanup & Design System Overhaul (v1.1.2)

### 🖥️ Frontend

#### Typography Overhaul
- **Font**: Added Inter (weights 400–700) as secondary font family alongside Outfit.
- **Removed `font-black` (900)** across the entire app — replaced with `font-semibold` (labels, table headers, breadcrumbs, badges, nav) or `font-bold` (titles, section headers, KPI values).
- **Removed `uppercase`** from all labels, badges, breadcrumbs, buttons, card titles, and nav items — text is now sentence-case everywhere.
- **Removed custom pixel sizes** (`text-[9px]`, `text-[10px]`, `text-[11px]`) — all text uses standard Tailwind scale (`text-xs`, `text-sm`, `text-base`).
- **Removed `tracking-widest`** — only `tracking-tight` (page title) and `tracking-wider` (table headers) remain.

#### Component Updates
- **Card**: Title → `text-base font-semibold text-slate-900`, Description → `text-sm text-slate-500 font-medium`.
- **Form labels** (Select, DatePicker, Input, Label): `text-sm font-medium text-slate-500` (was `text-[11px] font-black uppercase tracking-widest`).
- **Table headers**: `text-xs font-semibold text-slate-500 uppercase tracking-wider` (was `text-[11px] font-black uppercase tracking-widest`).
- **Breadcrumbs**: `text-xs font-semibold text-slate-500` (was `font-black uppercase tracking-widest`).
- **Page title**: `text-4xl font-bold text-slate-900 tracking-tight leading-none whitespace-nowrap` (was `text-2xl font-semibold`).
- **Page description**: `text-sm text-slate-500 font-medium` with `gap-1` spacing from title.
- **KPI card labels**: `text-xs font-semibold text-slate-500` (no uppercase/tracking).
- **DatePicker**: Cleaned up button typography, primary color changed from CSS vars to `blue-600`.
- **Badges**: Stripped custom typography — use variant-based color only.

#### Layout
- **DashboardLayout**: Replaced dynamic CSS variable padding with static `pt-[1.5625rem] pb-[0.625rem]`, added subtle grid background pattern.
- **Removed ThemeProvider**: Stripped `ThemeContext.tsx` and all density CSS variables (`--ui-padding`, `--ui-gap`, `--ui-radius`).

#### Page Descriptions
- **EventsListPage**: Added `description="Manage marketing events and roadshows."`.
- **EventDetailPage**: Added `description="Event details and attendee management."`.

#### Documentation
- **design.md**: Full rewrite to reflect all typography, component, and layout changes.

#### Lead Creation — Multi-Quotation Support
- **Multiple Quotations Per Lead**: Replaced the single quotation row in lead creation with a draft + list pattern. User picks a file, enters a value, and clicks "+ Add to list" to add it; the form resets for the next entry. All added quotations appear in a list below with file name, quote number, value, and remove button.
- **Full Quote Number Flow**: Added the same series dropdown + "Generate quote number" + manual number input that the lead creation form has, so every new quotation can have its own number (generated, manual, or auto-assigned on upload).
- **File Remove Button**: Added an "X" button next to the file chooser so users can clear a wrong file selection before adding to the list.
- **Duplicate Number Prevention**: "+ Add to list" now blocks adding a quotation with a quote number that already exists in the list, with a toast error.
- **DeleteButton Standardisation**: All new remove actions (file chooser, added quotations) use the shared `DeleteButton` component (Radix Tooltip + `Trash2` icon, no hover color changes).
- **Stacked Layout**: Moved the "Add Quotation" section below the "Enquiry / inquiry received at" date picker in the lead creation form (no longer side-by-side).

#### Enquiry Log — Attach Files Refactor
- **Draft + List Pattern**: Refactored the single-row "Attach files" panel in the enquiry log to the same draft + list pattern as lead creation. User composes one entry at a time, adds it to the list, then composes the next.
- **3-Mode Support Maintained**: New Quotation / Revise Quotation / Attachment modes are still per-entry, with the revise target dropdown and amber "won't be reflected in kanban" warning preserved.
- **Full New-Quotation Flow**: New Quotation mode now shows the same series + Generate + manual number section as the lead creation form. Every entry in the list can have its own number.
- **Per-Entry Revision Tracking**: Added `isRevised: boolean` field to `AttachmentEntry` to track whether each entry is a true revision, not just whether it has a number.
- **Revision Bug Fix**: Fixed a bug where any new quotation with a generated number was being marked as a revision on upload. Only entries explicitly added in "Revise Quotation" mode are now marked as revisions.

#### Kanban Status-Change Modal — Enhancements
- **3-Option Kind Dropdown**: Replaced the old 2-option "Quotation / Attachment" dropdown with 3 options: New Quotation / Revise Quotation / Attachment.
- **Revise Target Picker**: When "Revise Quotation" is selected, a dropdown appears to pick which existing quotation to revise. Populated by fetching the lead's activities when the modal opens.
- **Amber Warning**: "Revise Quotation" rows show an amber "This value won't be reflected in the kanban quotation bar" hint.
- **Per-Row Quote Value Input**: Replaced the old static "Auto from lead" text with a real `Quote Value (₹)` input for quotation rows. Same input shape for "New Quotation" and "Revise Quotation" (with "Revised Quote Value (₹)" label).
- **All-At-Once Upload**: All added rows (files, kinds, numbers, values, titles) are uploaded in a single backend call when the lead is moved to the new status.
- **Revision Flag Correctness**: Uses `kind === 'revise-quotation'` to compute the `is_revised` flag (per-row, not "has any number").

#### Kanban Card Display
- **Quotation Count**: Kanban cards now show "1 quote · ₹X" / "N quotes · ₹X" using the new `quotation_count` field from the API. Previously the field was computed by the backend but stripped by the Pydantic schema; now declared in `LeadResponse`.

#### UX Consistency
- **Custom Tooltip**: All new remove buttons (file chooser, added quotations, etc.) use the project's `Tooltip` component (Radix UI) instead of native `title=` attributes.

### 📁 Files Changed
| File | Change |
|------|--------|
| `App.tsx` | Removed ThemeProvider wrapper |
| `context/ThemeContext.tsx` | Deleted entire file |
| `index.html` | Added Inter font |
| `components/layout/DashboardLayout.tsx` | Static padding, grid background |
| `components/layout/PageLayout.tsx` | Title/description typography, gap fix |
| `UI/Badge.tsx` | Stripped font-black/uppercase |
| `UI/Breadcrumb.tsx` | font-black → font-semibold, removed uppercase/tracking |
| `UI/Card.tsx`, `components/ui/Card.tsx` | Title: text-base font-semibold, description: text-sm font-medium |
| `UI/DatePicker.tsx`, `components/ui/DatePicker.tsx` | Button typography cleanup, css vars → blue-600 |
| `UI/Input.tsx`, `components/ui/Input.tsx` | Label typography, focus colors |
| `UI/Label.tsx`, `components/ui/Label.tsx` | text-sm font-medium |
| `UI/Modal.tsx`, `components/ui/ConfirmModal.tsx` | Title font-bold, removed uppercase |
| `UI/Select.tsx` | Label typography, focus ring colors |
| `UI/Table.tsx` | Header font-semibold, removed tracking-widest |
| `components/ProtectedRoute.tsx` | Cleaned up leftover typography |
| `components/VersionsModal.tsx`, `components/ui/VersionsSettings.tsx` | font-black → font-semibold/bold, removed uppercase |
| `components/ui/AsyncSelect.tsx` | font-black → font-semibold |
| `components/ui/ChartsSection.tsx` | font-black → font-bold, removed uppercase |
| `components/ui/Navbar.tsx` | Button labels: text-sm font-semibold, removed uppercase/tracking |
| `components/ui/SearchInput.tsx` | Input text-[13px], focus colors |
| `components/ui/calendar.tsx` | font-black → font-semibold |
| `pages/DashboardPage.tsx` | KPI card gradient labels, chart cleanups |
| `pages/DomainsPage.tsx` | Removed uppercase/tracking-widest |
| `pages/EventDetailPage.tsx` | Added description |
| `pages/EventsListPage.tsx` | Added description |
| `pages/FinancialsPage.tsx` | Label/header typography cleanup |
| `pages/InventoryPage.tsx` | Label/header typography cleanup |
| `pages/LoginPage.tsx` | Label/header typography cleanup |
| `pages/NumberingSeriesPage.tsx` | Label/header typography cleanup |
| `pages/QuotationsPage.tsx` | Label/header typography cleanup |
| `pages/RolesPage.tsx` | Label/header typography cleanup |
| `pages/SettingsPage.tsx` | Label/header typography cleanup |
| `pages/SupportPage.tsx` | Label/header typography cleanup |
| `design.md` | Full rewrite |
| `pages/LeadFormPage.tsx` | Multi-quotation support in lead creation; draft+list refactor for enquiry log attach files; per-entry isRevised tracking; revision bug fix; new-quotation series+generate+manual number flow |
| `pages/LeadsPage.tsx` | 3-option kind dropdown in kanban status-change modal; revise target picker; per-row quote value input; activities fetch on modal open; quotation count display on kanban cards |
| `lib/marketing-api.ts` | Added `quotation_count?: number` to `Lead` interface |
| `au-marketing-api/app/schemas.py` | Added `quotation_count: Optional[int] = None` to `LeadResponse` (was computed but stripped by Pydantic) |

---

## [2026-06-27] — Events Visitors, Domain Scoping, CRM Allocation Sync, Permissions Cleanup & Docs Overhaul (v1.1.1)

### 🎪 Events Module — Visitors & Domain Scoping
- **Visitors Tab**: Added to both Exhibition and Roadshow event detail pages with inline form editing, Async Contact Search (auto-fills name/email/phone/company/job), Employee Allocation selector, Checked-in tracking, and status badges.
- **Domain Selection**: Added Domain dropdown to Event form (defaults to user's primary domain, read-only when editing).
- **Permission Migration**: Renamed all permission checks from `exhibition.*` → `events.*` across frontend (sidebar, pages, constants) and backend.

### 🔐 CRM Access Scoping & Allocation Sync
- **Contact Visibility**: Updated query logic so employees see contacts they created OR are explicitly assigned/allocated to.
- **Visitor-to-Contact Linking**: Update route auto-links visitors to CRM contacts, synchronizes allocation, and triggers in-app + Web Push notification to the assigned employee.
- **Unallocation Handling**: Clears DB assignment fields instantly when visitor is unallocated.
- **Scoping Rules**: Updated `ROLE_SCOPING_RULES.md` with new contact visibility rules.

### 💳 Space Booking & Table Booking
- **Space Booking Overhaul**: Renamed "Amount Paid (₹)" → "Total Amount (₹)". Replaced installments section with Payment Entries (date, amount, paid checkbox, delete). Added summary bar (Total, Paid, Remaining). Auto-calculated payment status badge. PI Sent checkbox disabled with "Work in progress" note.
- **Backend**: Added `space_booking_paid_amount` column. Payment status auto-computed from entries.
- **Table Booking Total Cost Fix**: Backend now recalculates `table_booking_total_cost = count × cost_per_table` on update.

### 🔧 Backend Improvements
- **Database Migrations**: Fixed startup migrations to run in isolated transaction blocks (one failure no longer aborts others). Added `space_booking_paid_amount` migration.
- **Error Handler**: Cleaned up global exception to parse column-missing errors into short messages instead of raw SQL.
- **Models**: Added `domain_id` (FK) and `visitors` (JSONB) columns to events table.

### 🖥️ Frontend Polish
- **PdfPreviewModal**: Extracted into shared `components/ui/PdfPreviewModal.tsx`. Added preview buttons to `EnquiryQuotationsPage` and `LeadFormPage` with `getLeadActivityAttachmentUrl()` API method.
- **Download Buttons**: Added to all event file rows (stall design, banner design, travel tickets, local travel proofs).
- **DatePicker**: Reduced calendar popup from 340px → 280px, tighter padding and smaller typography.
- **Domain dropdown**: Pre-fetches all active domains on mount for instant open (no API call on every click).
- **Form layout**: Event Type toggle moved above Domain dropdown; Name + Location in 2-col grid.

### 📄 Documentation
- **HRMS RBAC Docs**: Consolidated API endpoint references into `HRMS_RBAC_AND_PERMISSIONS.md`. Deleted stale `HRMS_RBAC_API_DOC.md` and `HRMS_RBAC_API_SUMMARY.md`.
- **Scoping Rules**: Updated `ROLE_SCOPING_RULES.md` with new visibility and allocation rules.

### 🧹 Chores
- Version bumped to 1.1.0 (FE `package.json`, BE `main.py`)

---

## [2026-06-19] — Action Icon Consistency, Visual Upload Progress Bars, Kanban Card Quote Values & Seed Script (v1.0.10)

### 🖥️ Frontend

#### Features
- **Visual File Upload Progress Bars**: Implemented clean, non-distracting 4px horizontal progress bars in the modal footers and form actions for a high-fidelity visual indication of uploading files (initial quotation uploads, logs, attachments, status changes, and Won PO files).
- **Live Upload Percentages**: Upload buttons now render dynamic percentages (e.g. `Uploading (45%)...`) based on standard progress events.
- **Kanban Card Quote Values**: Upgraded the Kanban board to dynamically fetch and prioritize a lead's quotation-derived `quote_value` (stamped with a blue `Quote` badge), falling back to the Estimated potential value with an `Est` badge when no quotations exist.

#### Improvements
- **Unified Action Icon Design (All Table Pages)**: Standardised all table action icon buttons across every page to match the Organizations page reference design — `variant="ghost"` + `size="xs"`, `w-8 h-8 p-0`, `hover:bg-transparent`, `transition-colors`, and every icon wrapped in `<Tooltip>`. Replaced raw HTML `title=` attributes on `OrdersPage` icon buttons with proper `<Tooltip>` wrappers.
- **Streamlined Date Presets & Skeleton Loaders (Leads Page)**: Refactored the bulky inline date pickers into a clean dropdown preset selector ("Today", "Yesterday", "This Month", etc.), revealing custom date fields only when selected. Initialized the reports scope state synchronously from the cached marketing scope to prevent initial load blinks and render fast CSS skeletons.
- **Client-Side Kanban Search Fallback**: Implemented robust client-side search filtering on the Kanban board to bypass backend limitations with joined customer/contact fields, allowing immediate searching by name, email, company, and notes.
- **Context-Aware Empty Search States**: Redesigned the Kanban board empty state to show a friendly "No results for..." message with a clear button when searching, instead of the default database empty state.
- **Unified Page Descriptions**: Added a description prop to the Contacts page layout so that it matches the other database pages (Organizations, Customers) and looks unified.
- **Premium Settings Audit Logs Table**: Refactored the Settings page Audit Logs table to utilize the core `<DataTable>` and `<Pagination>` components, matching the premium table styling of the Organizations and Customers pages. Defined standard column renderers for formatted timestamps, user initial avatars, action status pills, and inline entity badges with word-wrapping details.
- **Server-Side Audit Logs Search**: Implemented a debounced search handler in `SettingsPage` that triggers server-side queries to filter logs by user, action, entity type, or description details.

### ⚙️ Backend (API)

#### Features
- **Computed Lead Quote Value**: Updated the backend Pydantic schemas and endpoints (`get_leads`, `get_lead`, and `update_lead`) to query the total sum of `ActivityAttachment.quote_value` for each lead and populate the new `quote_value` field dynamically.
- **Detailed DB Constraint Errors**: Enhanced the global exception handler to extract and append specific PostgreSQL constraint `DETAIL` blocks to client-facing error messages for unique and foreign key violations.
- **Contacts API Search Support**: Added the missing `search` parameter and query logic to `GET /api/contacts/` on the backend so that the Contacts table search bar filters results by name, email, phone, company, notes, and series code.
- **Audit Logs API Search Support**: Added the missing `search` parameter and query logic to `GET /api/audit-logs/` on the backend so that the audit logs table search bar filters results by details, employee name, action, or entity type.

### 📁 Files Changed
| File | Change |
|------|--------|
| `lib/api.ts` | Added `postFormDataWithProgress` using `XMLHttpRequest` |
| `lib/marketing-api.ts` | Added `onProgress` callback to `uploadLeadActivityAttachments`, `quote_value` to `Lead` type, and `search` to `getAuditLogs` |
| `pages/LeadFormPage.tsx` | Integrated progress bars for initial quotes, logs, and attachments |
| `pages/LeadsPage.tsx` | Added progress bars to Kanban changes & Won PO modals; updated Kanban card value rendering |
| `pages/OrdersPage.tsx` | Replaced `title=` attr on Eye/Trash2 action icons with `<Tooltip>` wrappers; normalised `gap-1` |
| `pages/ContactsPage.tsx` | Added descriptive subtitle/description parameter to PageLayout |
| `pages/SettingsPage.tsx` | Refactored Audit Logs tab to use DataTable, Pagination, and SearchInput with debounce search |
| `au-marketing-api/app/config.py` | Bumped API version to `1.0.10` |
| `au-marketing-api/app/main.py` | Parsed PostgreSQL constraint detail blocks for clearer client errors |
| `au-marketing-api/app/schemas.py` | Added `quote_value` to `LeadResponse` schema |
| `au-marketing-api/app/routers/leads.py` | Query and populate `quote_value` in lead responses |
| `au-marketing-api/app/routers/contacts.py` | Implemented query-based contact search filtering |
| `au-marketing-api/app/routers/audit_logs.py` | Implemented query-based audit logs search filtering |
| `au-marketing-api/.server-operator/seed_dashboards.serop` | Added dashboard seed command script |

---

## [2026-06-15] — Dynamic Version Changelog System, Unified Loaders & Auth Session Fix (v1.0.9)

### 🖥️ Frontend

#### Features
- **Dynamic Versions Modal**: Replaced the static hardcoded modal with a dynamic overlay that fetches releases from the database. Shows the latest version by default with an inline button to expand historical releases.
- **Markdown Text Parsing**: Compiles standard inline markdown syntax like `**bold text**` and `` `code blocks` `` into high-fidelity React DOM strong/code tags.
- **Admin CRUD Interface**: Added a "Versions" tab under Settings (restricted to admins) to manage releases: adding, editing, and deleting versions, sections, and bullet points directly from the UI.
- **Audit Logs Tab in Settings**: Added a new "Audit Logs" tab displaying a timeline of all user actions across the app. Redesigned with custom table-row skeletons (`animate-pulse`), a Lucide-history empty state, font-black uppercase headers, and active click scaling.
- **Versions Modal Shimmer**: Replaced the versions modal spinning loader with a premium, brand-colored shimmer sweep animation (`#eff6ff` and `#dbeafe`).
- **My Team Localized Shimmer Loader**: Replaced page-wide loaders and card spinners with localized, inline brand shimmers on target metrics, summary items, list blocks, and dropdown selectors to keep the layout visible during loading.
- **Dashboard Widget Improvements**: Restructured the Add Widget dropdown to group and separate Ready-Made widgets from custom Builders. Exposed the new **Recent Audit Logs (Timeline)** and **What's New (Release Notes)** directly as dashboard widgets with custom skeleton loaders.
- **Component Cleanup**: Deleted all deprecated static duplicates (`ChangelogContent.tsx`, `ChangelogModal.tsx`, `changelog.ts`).

#### Improvements
- **Unified Spinner Design**: Replaced all inconsistent loading indicators (Lucide `Loader2`, `RefreshCw` spinners, `border-t-transparent` CSS) with a single blue arc spinner (`border-b-2 border-blue-600`) across all 15 pages and `Button.tsx`.
- **Button Loader**: `Button.tsx` spinner now uses `border-current` to auto-inherit button text color (white for primary/danger, slate for outline/ghost).
- **Domains Page — No Loader**: Removed all loading spinners and skeleton from the Domains page entirely — renders instantly.

#### Bug Fixes
- **Auth Session Reload Flash**: Fixed a race condition in `authSlice.ts` where refreshing with an expired token would briefly flash the dashboard, fire multiple API calls, and show error toasts before redirecting to login.
- **Invalid Tailwind Class**: Fixed `h-4.5 w-4.5` (non-existent class) on the Gmail connection spinner in `SettingsPage.tsx` → `h-4 w-4`.

### ⚙️ Backend (API)

#### Features
- **Whats New Router**: Implemented endpoints `POST /`, `PUT /{id}`, and `DELETE /{id}` to enable versions CRUD operations. Guarded endpoints to admin role check.
- **Model Unique Constraint**: Removed `unique=True` from `version` column and added a composite `UniqueConstraint` on `(version, release_date)` to support identical version codes released on different dates.
- **Audit Logs API Router**: Created the `AuditLog` model, Pydantic schemas, and endpoints `GET /api/audit-logs/` with pagination and filters (entity type, actor, action, date range). Guarded behind permissions.
- **Isolated Thread-Safe Logging Utility**: Implemented `log_action` helper working with isolated database connections (`SessionLocal`) to log events without affecting primary transactions.
- **System-Wide Logging Triggers**: Integrated audit triggers in settings, leads, orders, campaigns, customers, and contacts write operations (CRUD and conversions).

### 📁 Files Changed
| File | Change |
|------|--------|
| `components/VersionsModal.tsx` | New — dynamic scrollable modal, parses markdown, paginates history, shimmer sweep loading |
| `components/ui/VersionsSettings.tsx` | New — admin versions management panel |
| `components/ui/Button.tsx` | Unified `border-current` arc spinner |
| `au-marketing-api/app/routers/whats_new.py` | Added CRUD REST API endpoints (POST, PUT, DELETE) |
| `au-marketing-api/app/schemas.py` | Added Pydantic body validation schemas |
| `au-marketing-api/app/models.py` | Updated constraints, added `AuditLog` model |
| `au-marketing-api/app/audit_utils.py` | New — isolated db helper for log_action event tracking |
| `au-marketing-api/app/routers/audit_logs.py` | New — audit log paginated filtering endpoints |
| `au-marketing-api/app/routers/customers.py` | Hooked CRUD trigger audits |
| `au-marketing-api/app/routers/contacts.py` | Hooked CRUD + conversion trigger audits |
| `lib/marketing-api.ts` | Added REST CRUD methods and return interfaces for changelog and audit logs |
| `pages/SettingsPage.tsx` | Versions management tab, Audit Logs tab, replaced `Loader2` spinner, fixed `h-4.5` |
| `pages/DashboardPage.tsx` | Bumped version, widget dropdown, Audit Logs & What's New widgets, replaced 6× spinners |
| `pages/DomainsPage.tsx` | Removed all loading states — renders instantly |
| `pages/MyTeamPage.tsx` | Replaced page-wide loaders with localized brand shimmers |
| `pages/SchemaPage.tsx`, `ReportsPage.tsx` | Replaced `Loader2` / `border-t-transparent` spinners |
| `pages/EnquiryQuotationsPage.tsx`, `RolesPage.tsx`, `ODPlanPage.tsx`, `ReportTemplatesPage.tsx` | Replaced spinners |
| `pages/CustomersPage.tsx`, `OrganizationsPage.tsx`, `ExpectedOrderNewPage.tsx`, `DSRPage.tsx` | Replaced spinners |
| `store/slices/authSlice.ts` | Token validity guard after scope fetch — prevents auth flash on reload |
| `components/ui/Sidebar.tsx` | Bumped version tag |
| `.server-operator/populate_changelog.serop` | New — server operator instruction script |

---


## [2026-06-14] — My Team Pills, Performance Summary, Date Filters, Sync Button (v1.0.8)

### 🖥️ Frontend

#### Bug Fixes
- **Double-Submit Guard**: Added `useRef` submission lock to Organization, Contact, Customer, and Lead form pages — prevents duplicate records from rapid double-clicks.
- **Superuser Contact Delete**: `selectHasPermission` now returns `true` for superusers — fixes 403 on contact deletion for admin accounts.
- **DSR Crash Fix**: Null guard on cached DSR tasks, Expected Orders, and OD Plan reports — fixes crash when switching date presets on My Team page.
- **Employee Data Cache**: Cache key now includes date range — fixes stale per-employee data when switching date presets.
- **Loading Flash Fix**: Employee breakdown no longer shows ₹0 briefly on initial load.

#### Features
- **Submission Deadline Enforcement**: Expected Order and OD Plan pages now show an amber/red countdown banner when past the monthly deadline (2 days before month-end, 8:30 PM). Submit buttons are disabled and handlers blocked when overdue.
- **Scope Filter Pills**: My Team page now has All / Domain / Region scope pills with aggregate KPI cards — shows combined Expected Orders, OD Plans, Performance Summary, and employee breakdown table per scope.
- **Performance Summary in Aggregate View**: Merges per-employee report summaries into a single aggregate Performance Summary card when a scope pill is active.
- **Team Breakdown Table**: New table in aggregate mode showing Employee, Target, Achieved, %, Won, Lost for each team member.
- **"This Quarter" / "This Year" Date Filters**: Added quarterly and yearly date range presets across the dashboard.
- **"My Data" Dropdown Option**: Top option in My Team employee selector shows the logged-in user's own performance stats.
- **Dynamic Target Label**: KPI target label changes based on selected date range (Today's Target / Weekly Target / Monthly Target / Quarterly Target / Yearly Target).
- **Sync Button**: New Sync button next to scope pills clears scope cache and refreshes employee list.

## [2026-06-13] — Marketing Employee Cache, HRMS Sync, Role Fixes (v1.0.7)

### 🖥️ Frontend

#### Features
- **HRMS Sync Button**: Added "Sync Employees" button in Settings > Integrations (admin only) — syncs marketing-relevant employees into the local cache; shows collapsible results table with employee name, role badge, and domain/region.
- **Local Employees API Methods**: Added `getLocalEmployees`, `getLocalEmployee`, `updateLocalEmployee`, `syncEmployeesFromHRMS` to the marketing API client.
- **Region Head Dashboard — Unified 4-Card KPI Row**: Replaced grouped number-cards with standalone inline KPI widgets. Top 4 cards (Team Size, Team Achieved, Conversion Rate, Top Performer) are now `span: 1`, render without the `<Card>` wrapper for independent dragging/resizing, and include hover-revealed edit-mode toolbar (drag, resize, edit, delete). Gradient vibrancy boosted. Performer card layout swapped to show employee name as the big value.

#### Performance
- **Marketing Employee Cache**: New `marketing_employees` table caches employee metadata locally, reducing HRMS API calls for employee lookups.

### ⚙️ Backend (API)

#### Features
- **MarketingEmployee Model**: New `marketing_employees` table caching employee metadata (name, email, department, designation, role, domain/region scope) with auto-population on region assignment and domain head/coordinator set.
- **HRMS Sync Endpoint**: `POST /api/employees/sync` — admin-only endpoint; fetches only employees referenced in marketing tables, resolves their role (`domain_head`, `domain_coordinator`, `region_head`, `region_coordinator`, `employee`), and upserts into the local cache.
- **Local Employee CRUD**: `GET /api/employees/local/`, `GET /api/employees/local/{id}`, `PUT /api/employees/local/{id}` for querying and managing cached records.

#### Bug Fixes
- **Employee Names in My Team Page**: `GET /api/reports/scope` now falls back to `MarketingEmployee` first_name + last_name before resorting to the generic "Employee {id}" fallback, fixing incorrect name display for domain/region heads.

### 📁 Files Changed
| File | Change |
|------|--------|
| `au-marketing-api/app/models.py` | Added `MarketingEmployee` model |
| `au-marketing-api/app/schemas.py` | Added `MarketingEmployeeResponse`, `MarketingEmployeeUpdate`, `MarketingEmployeeSyncResponse` |
| `au-marketing-api/app/routers/employees.py` | Added local employee CRUD, sync endpoint, `_get_marketing_employee_ids`, `_resolve_employee_marketing_info` |
| `au-marketing-api/app/routers/regions.py` | Auto-populate MarketingEmployee on region assignment |
| `au-marketing-api/app/routers/domains.py` | Auto-populate MarketingEmployee on domain head/coordinator set |
| `au-marketing-api/app/routers/reports.py` | Fallback to MarketingEmployee for scope name resolution |
| `migrations/versions/2a3b4c5d6e7f_add_marketing_employees_table.py` | New migration for `marketing_employees` table |
| `migrations/env.py` | Import MarketingEmployee for autogenerate |
| `lib/marketing-api.ts` | Added `MarketingEmployee` interface, local employee + sync API methods |
| `pages/SettingsPage.tsx` | Added HRMS sync button with collapsible results table |
| `pages/DashboardPage.tsx` | Unified 4-card KPI row, standalone number-cards, hover toolbar, performer card relayout, dynamic conversion rate detail |

---

## [2026-06-12] — DSR & My Team Pages, Reports Caching, Remove Today's Tasks (v1.0.6)

### 🖥️ Frontend

#### New Pages
- **Daily Status Report (DSR) Page**: Added a dedicated DSR page (`/dsr`) displaying pending and completed daily tasks. Includes a Navbar dropdown quick-access button with pending count badge, grouped pending/completed sections, refresh capability, and "View All DSR" link.
- **My Team Page**: Added a new page (`/my-team`) for employee oversight, controlled by the `marketing.view_myteam` permission. Added `UserCheck` nav icon and route registration.
- **Sidebar Link**: "My Team" added to the sidebar navigation behind the `marketing.view_myteam` permission check.

#### Performance
- **ReportsPage Data Caching**: Added in-memory `Map` cache for expected order reports and OD plan reports per employee filter — prevents re-fetching on component re-mount.
- **ReportsPage Scope Caching**: Added `api-cache.ts` utility with TTL-based expiry for caching `getReportsScope()` response.
- **Dashboard Persistence**: Last selected dashboard ID is now persisted to `localStorage` and restored on page load.

#### Removed
- **Today's Tasks Feature Removed**: Stripped the `tasksSlice` (Redux store, actions, reducers), the `fetchTodayTasks` and `completeTaskById` thunks, and all Today's Tasks UI from the DashboardPage — including the tasks card with auto/follow-up task list, add-task modal with manual task creation, task completion/enquiry workflow, and associated lead status/numbering series loading logic.

#### UI Polish
- **ReportsPage Skeletons**: Replaced plain "Loading..." text with skeleton pulse placeholders for both expected order and OD plan loading states.
- **design.md Rewrite**: Complete rewrite of the design system reference document with accurate component patterns extracted from live code.

#### Code Quality
- **HRMS RBAC Client**: Added TypeScript interfaces (`DSRTask`, `DSRResponse`) and `getDSR()` method for fetching daily status reports from the HRMS API.
- **ChangelogModal**: New in-app changelog display component and `lib/changelog.ts` data module.
- **Auth Utils**: New shared `lib/auth-utils.ts` module.
- **Select Component**: Enhanced with `creatable` prop supporting free-text combobox entry.
- **ReportableEmployee**: Added `username` field to the interface.

### 📁 Files Changed
| File | Change |
|------|--------|
| `pages/DSRPage.tsx` | New — DSR page with pending/completed task lists |
| `store/slices/dsrSlice.ts` | New — DSR Redux slice with tasks state, stale flag |
| `pages/MyTeamPage.tsx` | New — My Team page |
| `components/ChangelogModal.tsx` | New — in-app changelog display modal |
| `lib/changelog.ts` | New — changelog data module |
| `lib/api-cache.ts` | New — TTL-based cache utility |
| `lib/auth-utils.ts` | New — shared auth utilities |
| `components/ui/Navbar.tsx` | Added DSR dropdown with badge, pending/completed groups, refresh |
| `components/ui/Sidebar.tsx` | Added My Team link; version v1.0.5 → v1.0.6 |
| `constants.tsx` | Added My Team sidebar nav entry |
| `App.tsx` | Added DSR and My Team route registrations |
| `pages/DashboardPage.tsx` | Removed Today's Tasks feature (tasks card, add-task modal, task enquiry flow); added persisted dashboard ID; shows v1.0.6 |
| `lib/hrms-rbac.ts` | Added DSR types and `getDSR()` method |
| `lib/marketing-api.ts` | Added `username` to `ReportableEmployee` |
| `store/index.ts` | Registered `dsrReducer` |
| `pages/ReportsPage.tsx` | Added scope/data caching, skeleton loaders |
| `design.md` | Complete rewrite |
| `components/ui/Select.tsx` | Added `creatable` prop |
| `package.json` | Version 1.0.5 → 1.0.6 |

---

## [2026-06-11] — Release: State/Industry Dropdowns, Domain Coordinator Dashboard 404 Fix (v1.0.5)

### 🖥️ Frontend
- **Enquiry Log Type Dropdown Trimmed**: Reduced the activity type options in the lead edit page and dashboard task modal from 20 to 5: `Note`, `Contacted`, `Call`, `Email`, `Meeting`. Removed unused follow-up status options (QTN submitted, order loss, etc.).
- **Lead Edit Page Layout Reorder**: Moved "Lead details" card to the top. Tab pills (Enquiry log / Lead status logs) and Follow-up bar are now side-by-side on the same row, vertically centered with reduced gap.
- **Follow-up Pill Simplified**: Stripped the follow-up bar down to just a label, date-time picker, and save button. Removed quick-date buttons, repeat type dropdown, and scheduled text. Replaced native `<input type="datetime-local">` with the app's custom `DatePicker` component (with calendar popup and time selection).
- **Attach Files Highlighted**: Made "Attach files" and "Add attachments" buttons more prominent with dashed blue border pill styling in the lead edit page.
- **Favicon Updated**: Changed favicon from `/mkt_logo.png` to `/favicon.ico` for proper cross-size rendering.
- **State Field → Indian States Autocomplete**: Changed all address state fields across LeadFormPage, OrganizationFormPage, CustomerFormPage, and ContactFormPage from free-text inputs to a searchable combobox listing all 28 Indian states + 8 union territories, while allowing custom text entry for international addresses.
- **Industry Field → Dropdown**: Changed all organization industry fields across 6 form pages from free-text inputs to a dropdown with 3 options: End User, Distributor / Dealer, Consultant.
- **Version Bump**: Updated app version from v1.0.4 to v1.0.5.
- **Changelog Added**: This changelog entry.

### 🔧 Backend
- **Domain Coordinator Dashboard 404 Fix**: Fixed `_can_view` and `_can_edit` in `saved_dashboards.py` to apply the domain coordinator role override (`domain_head` → `domain_coordinator`) that `_list_visible_dashboard_ids` already used, so domain coordinators can view dashboards assigned to the `domain_coordinator` role (they were getting 404 on individual dashboard GET).

### 📁 Files Changed
| File | Change |
|------|--------|
| `pages/LeadFormPage.tsx` | Trimmed activity type options, reordered layout, simplified follow-up bar, replaced native datetime input with DatePicker; state field → Indian states combobox; industry field → dropdown |
| `pages/DashboardPage.tsx` | Trimmed activity type options in task modal |
| `pages/OrganizationFormPage.tsx` | State field → Indian states combobox; industry field → dropdown |
| `pages/CustomerFormPage.tsx` | State field → Indian states combobox; industry field → dropdown |
| `pages/ContactFormPage.tsx` | State field → Indian states combobox; industry field → dropdown |
| `pages/ODPlanPage.tsx` | Industry field → dropdown |
| `components/ui/Select.tsx` | Added `creatable` prop for free-text combobox support |
| `constants.tsx` | Added `INDIAN_STATES` and `INDUSTRY_OPTIONS` constants |
| `index.html` | Switched favicon to `/favicon.ico` |
| `package.json` | Version 1.0.4 → 1.0.5 |
| `components/ui/Sidebar.tsx` | Version v1.0.4 → v1.0.5 |
| `CHANGELOG.md` | Added v1.0.5 entry |
| `components/ui/ChangelogContent.tsx` | Added v1.0.5 entry |
| `au-marketing-api/app/routers/saved_dashboards.py` | Fixed domain coordinator dashboard 404 in `_can_view` and `_can_edit` |

---

## [2026-06-09] — Release: Quotation Submitted Progress Bar & Quote Value Field (v1.0.4)

### 📊 Dashboard & Target Tracking
- **Quotation Submitted (4x) Progress Bar**: Added a new "Quotation Target" progress bar below the existing target bar on the Domains page. Target = yearly target × 4 (stretch goal). Achieved = sum of `quote_value` for `quotation_submitted` leads. Includes quarterly breakdown with gradient fills and quarter milestone markers.
- **Role-Based Visibility**: The quotation bar respects the same scope rules as the target bar — visible to super_admin, domain_head, region_head, employee, domain_coordinator, and region_coordinator.

### 🗃️ Database & Backend
- **`quote_value` Column**: Added `quote_value numeric(12,2)` to `ActivityAttachment` model to store the monetary value of each quotation attachment.
- **Alembic Migration**: Generated and applied migration for the new column.
- **Scope Stats Enhancement**: Added `quotation_submitted_value` to `ScopeTargetStatsResponse`, queried by joining ActivityAttachment → Activity → Lead with `quotation_submitted` status filter.
- **Upload Validation**: `quote_value` is now mandatory when uploading quotation attachments.

### 🖥️ Frontend
- **Quote Value Inputs**: Added mandatory quote value fields in LeadFormPage (add-log, quick add, inline attachment, initial quotation create) and DashboardPage (task modal).
- **Quotation Bar UI**: New card in DomainsPage with 4× yearly target, quarterly segments, gradient bar, and quarter position markers.
- **TypeScript Interfaces**: Updated `LeadActivityAttachment` and `ScopeTargetStats` with `quote_value` / `quotation_submitted_value` fields.

### 📁 Files Changed
| File | Change |
|------|--------|
| `au-marketing-api/app/models.py` | Added `quote_value` column to `ActivityAttachment` |
| `au-marketing-api/app/schemas.py` | Added `quote_value` to `ActivityAttachmentResponse` |
| `au-marketing-api/app/routers/leads.py` | `quote_values` param, validation, storage in upload endpoint |
| `au-marketing-api/app/routers/dashboard.py` | `quotation_submitted_value` query in scope stats |
| `pages/DomainsPage.tsx` | New quotation progress bar, combined quote value in scopeStats |
| `pages/LeadFormPage.tsx` | Quote value UI inputs and upload calls |
| `pages/DashboardPage.tsx` | Quote value UI inputs and upload calls |
| `lib/marketing-api.ts` | Updated types and upload method |
| `au-marketing-api/migrations/` | Alembic migration for `quote_value` column |

---

## [2026-06-08] — Release: Domain Target Visibility Fix & Descriptive Error Messaging (v1.0.3)

### 📊 Dashboard & Target Tracking
- **Quotation Revision System**: 
    - **Smart Numbering**: Fixed revision suffix to start at `(rev1)` instead of `(rev2)`. The base quotation remains suffix-less.
    - **Auto-Detection**: System now automatically detects existing quotations and marks new ones as "Revised" without manual input.
    - **UI Cleanup**: Hidden the numbering series and revised checkbox in the Enquiry Log when a quotation already exists to simplify the workflow.
- **Domain Target Visibility Fix**: Fixed an issue where the "All Domains Target" progress bar on the Dashboard and Domains page was not correctly counting leads that were assigned to a domain but lacked a specific region assignment.
- **Role-Based Lead Scoping**: Refined lead visibility logic for Domain Heads and Super Admins to ensure all leads within their respective domains (including those with `region_id = null`) are aggregated into target statistics.

### 🛡️ Error Handling & UI Feedback
- **Descriptive Error Messaging**: Improved backend error handling for common technical failures (e.g., numeric field overflows, unique constraint violations).
- **Numeric Overflow Clarity**: When a value is too large for the potential or closed value fields (exceeding 8 digits before the decimal), the system now provides a specific descriptive error instead of a generic "An error occurred" toast.
- **Lead Creation Cleanup**: Removed the "Mark as revised" checkbox during lead creation, as the first quotation is always the base quotation.

### 🔧 Backend
- **Enhanced `get_scope_target_stats`**: Updated the dashboard statistics endpoint to use `get_user_scope` for more accurate and comprehensive lead filtering.
- **Global Exception Handler**: Updated the main app exception handler to map low-level database errors (SQLAlchemy/Postgres) into user-friendly messages for the frontend.
- **Coordinator Logic Consistency**: Ensured Domain Coordinators are treated identically to Domain Heads when identifying visible domains for target calculations.

### 📁 Files Changed
| File | Change |
|------|--------|
| `au-marketing-api/app/main.py` | Added descriptive mapping for common database errors in global exception handler |
| `au-marketing-api/app/routers/dashboard.py` | Updated target stats to include region-less leads for domain heads; included coordinators in hierarchical targets |
| `au-marketing-api/app/routers/leads.py` | Added specific SQLAlchemy DataError handling for lead creation |

---

## [2026-06-07] — Release: Quotation Trend Widget, Domain Coordinator Dashboard & Kanban Chart Fix (v1.0.2)

### 📊 New Dashboard Widgets
- **Created Quotation by Month**: Added a new line-chart widget showing quotation creation over time. Supports toggling between Day/Week/Month grouping via a dropdown in the widget edit modal, powered by a `{{time_group}}` SQL placeholder.
- **Avg Quotation Revisions**: Added a bar-chart widget showing revision count distribution across quotations (replaced initial number-card).

### 🧑‍💼 Domain Coordinator Dashboard
- Created a dedicated **Domain Coordinator Dashboard** — identical to the Domain Head Dashboard but without the "Leads by Kanban Stage" and "Recent Domain Leads Requiring Action" widgets.
- Added `domain_coordinator` as a valid assignment role in the backend.
- Coordinators now automatically see the coordinator dashboard in place of the domain head dashboard.

### 🐛 Bug Fixes
- **Kanban bar chart — invisible zero-value series**: Fixed bar, line, and pie charts to filter out value series where all data points are 0. Previously, the "Leads by Kanban Stage" widget showed a purple legend circle for `total_amount` with no visible bars when all `potential_value` values were zero.
- **Single number-card widgets missing resize/delete/move**: Fixed `getGroupedLayout()` to not wrap single `number-card` widgets into a group — they now render as standalone `custom_sql` widgets with full edit-mode capabilities.

### 🔧 Backend
- Added `time_group` to template SQL keys; per-widget `time_group` config is merged into the SQL compilation context so `DATE_TRUNC('{{time_group}}', ...)` works at runtime.
- `ReportScopeResponse` now returns `is_domain_coordinator` flag.
- Dashboard visibility logic checks coordinator status to show the correct dashboard.

### 📁 Files Changed
| File | Change |
|------|--------|
| `pages/DashboardPage.tsx` | Added time-group toggle in widget edit modal, coordinator role detection, zero-series filter for charts, single number-card grouping fix |
| `lib/marketing-api.ts` | Added `is_domain_coordinator` to `ReportScopeResponse` |
| `app/routers/saved_dashboards.py` | Valid roles extended; `time_group` template support; coordinator dashboard visibility |
| `app/routers/reports.py` | `is_domain_coordinator` in response model and endpoint |
| `scripts/seed_demo_data.py` | Quotation trend + avg revision widgets; domain coordinator layout + dashboard entry |

---

## [2026-06-06] — Release: Sales Rep Dashboard Seeding, Gradient KPI Cards, SVG Chart Gradients & Role-Based Dashboard Assignments (v1.0.2)

### 📊 Dashboard & KPI Card Upgrades
- **Sales Rep Dashboard Seeding**: Updated seeding scripts to fully populate data for Sales Reps, splitting single KPI summaries into separate number cards.
- **Redesigned KPI Number Cards**: Redesigned to match the target-card mini-card pattern. Replaced the old vertical border-l-4 and icon wrappers with a clean linear gradient background (`from-{color}-50/40 to-{color}-100/10`), rounded-xl corners, direct flex icons at size `18`, `text-[9px]` uppercase labels, and bold `text-xl font-black text-{color}-800` values.
- **Top Representatives Leaderboard**: Rewrote the top performing sales representatives leaderboard widget to support rank-specific styles and high-density typography.
- **Chart Fills Upgrade**: Upgraded all chart elements (`TargetAchievedBarChart`, `WonLostPieChart`, `LeadStatusPieChart`, etc.) from solid fills to premium SVG linear gradients (added `<defs>` with 10+ custom gradients).
- **Y-Axis Value Formatting**: Added `formatYAxisValue` helper for compact currency formatting (₹ Cr / L / K).
- **Multi-Record Hints**: Added a visual feedback hint showing "First of N records" when table rows exceed 1.
- **Layout and Typography Tweaks**: Changed standard Card titles to `text-[11px] font-black uppercase tracking-widest` and refined global transition durations to focus specifically on `box-shadow`, `border-color`, and `background-color` over a snappy 200ms window.

### 🛡️ Role-Based Access Control (RBAC) & Dashboard Configuration
- **Saved Dashboard Model Changes**: Added a nullable `role` column to the dashboard assignments schema (`SavedDashboardAssignment`) along with a database constraint to ensure assignments target either a specific `assignee_employee_id` or a generic role.
- **Refactored Backend Routing Permissions**: Refactored visibility & permissions checking helpers (`_can_edit`, `_can_view`, `_list_visible_dashboard_ids`) to accept user dict objects directly instead of querying via raw `user_id`.
- **Role-Based Assignments**: Enabled dashboard configurations to be assigned programmatically to roles (e.g., `super_admin`, `domain_head`, `region_head`, `supervisor`, `employee`) instead of just individual users.
- **Frontend Integration**: Updated `assignSavedDashboard` calls and response interfaces to make employee IDs optional/nullable and support role assignment.

### 🧹 Deprecated Features & Code Cleanup
- **Disabled AI Widget Generation**: Commented out the backend `/ai-generate-widget` routing endpoints, frontend helper methods, and report-generation UI states across `DashboardPage` and `ReportTemplatesPage`.
- **Restoration Documentation**: Created a detailed `ai_dashboard_restoration.md` checklist detailing the exact code blocks and files required to restore natural language generation in the future.

### 📁 Files Changed
| File | Change |
|------|--------|
| `pages/DashboardPage.tsx` | Upgraded KPI grid, custom colors/gradients, row hints, leaderboard refactor |
| `components/ui/Card.tsx` | Title typography & transition refinements |
| `components/ui/ChartsSection.tsx` | SVG linear gradient defs, axis formatting, layout margins |
| `pages/ReportTemplatesPage.tsx` | Commented out AI widget generation modal & handlers |
| `lib/marketing-api.ts` | Updated dashboard assignment parameters, commented out AI helper |
| `app/models.py` | Added role column, nullable assignment constraints to SavedDashboardAssignment |
| `app/routers/saved_dashboards.py` | Refactored permission checks, added role-based visibility, disabled AI routes |
| `design.md` | Documented gradient patterns, typography rules, toolbar layouts, and top rep designs |
| `ai_dashboard_restoration.md` | Created restoration checklist for disabled AI components |

---

## [2026-06-04] — Release: Visibility Settings, Region Coordinator Support, Sorting Stability & Custom Tooltips (v1.0.1)

### Dynamic Visibility & Data Isolation

- Added Visibility Settings control card on the Domains page with live override presets.
- Introduced "Preview As" mode to inspect the domains tree from different roles' perspectives.
- Created database tables for visibility rules and audit logging with thread-safe caching.
- Enforced strict scoping rules to isolate regular users to their assigned domains and regions.

### Region Coordinator Support

- Added coordinator fields to the Region database model and API schemas.
- Integrated Coordinator select dropdown in the Region Form.
- Fixed dropdown display issue where reopened selects would show as blank.
- Displayed region coordinator name and actions in the Domains Review Tree.

### Tree View Sorting & UX Polish

- Added stable database sorting for regions and domains to prevent position shifting on update.
- Replaced text action buttons with elegant Crown (Head) and UserCheck (Coordinator) icon buttons.

### Premium Tooltips Integration

- Upgraded custom Tooltip component to support multi-line content.
- Replaced native browser tooltips with custom snappy tooltips across Lead Form, Outdoor Plan, Employees, Roles, Order Form, and Leads Dashboard.

### Target Tracking & Progress Bar

- Added dynamic target progress bar on the Domains page with color-shifting brackets.
- Implemented role-based name visibility rules on the Domains tree nodes.
- Locked the target tracker strictly to the Indian Fiscal Year (April-March), removing month/period selectors.
- Implemented parallel backend queries in `loadScopeStats` to load stats for Q1, Q2, Q3, and Q4 independently.
- Segmented the progress bar visually into four 25% blocks representing each quarter with independent, non-spillover fills.
- Added reactive milestone status badges (`Completed`, `Active`, `Missed`, `Pending`) based on the current calendar month.
- Completely removed the interactive progress simulator controls, keeping the target tracker strictly driven by live database statistics.

---

## [2026-03-20] — Release: Settings Overhaul, Support Page & Branding

### ⚙️ Settings Page — Profile Section Refactor
- **Horizontal Tab Navigation**  
  Replaced the vertical sidebar layout with a horizontal tab bar (`Profile` | `Audit Logs`). The content area now expands to full width with an animated underline indicator using `framer-motion` `layoutId`.

- **Removed Notifications Tab**  
  The Notifications tab and all related state (`notifPrefs`, `notifPrefsLoading`, `notifPrefsSaving`) have been removed from the Settings page in response to user feedback.

- **Profile section — High-density flat list layout**  
  Refactored the Profile card from a nested, padded layout to a compact 2-column grid using the design guidelines:
  - Labels: `font-black uppercase tracking-widest text-[11px]`
  - Status: `font-black uppercase tracking-widest text-[9px]` with emerald dot
  - Integrations: icon + title (`font-black uppercase tracking-tight`) + full-width `border-t` dividers using negative margins (`-mx-4 md:-mx-6 lg:-mx-8`) to bleed through card padding

- **Removed "System Active" footer**  
  The `CardFooter` with the green "System Active" badge has been removed. Reset and Save Changes buttons are now inline within the profile content area.

- **User-friendly language**  
  Replaced all technical jargon:
  - `Verified Actor` → `Active`
  - `Identity Handshake` → `Integrations`
  - `Apply Protocol` → `Save Changes`
  - `Active Connection` → `Authenticated`

- **Card restored to design-guideline spec**  
  Reverted the card back to `rounded-2xl shadow-sm border-slate-200 overflow-hidden` per `DESIGN_GUIDELINES.md`. Earlier attempts to flatten the card borders were incorrect.

---

### 🆘 Support Page — Full Rewrite
- **Replaced dummy placeholder content** with real, workflow-specific help content sourced from the official marketing guide at `https://docy-lake.vercel.app/marketing-guide`.

- **Module FAQ Accordion**  
  7 collapsible module sections with real step-by-step answers:
  - Leads (5 articles), Quotations (2), Orders (2), Database (3), Reports (3), Domains & Regions (2), Settings (2)

- **Framer Motion accordion animation**  
  Each FAQ section uses `AnimatePresence` + `motion.div` with `height: 0 → auto` and `opacity` for smooth expand/collapse. The chevron icon rotates 180° on open using `motion.div animate={{ rotate }}`.

- **Quick Launch cards**  
  3 cards linking directly to Full User Guide, Getting Started, and Schema Reference sections of the live docs.

- **Live search**  
  `SearchInput` component filters across all FAQ questions and answers in real time.

- **Correct imports**  
  Page now uses `../components/ui/Card`, `../components/ui/Button`, `../components/ui/SearchInput` — matching the import path used by all other pages in the project.

- **Permission note footer**  
  Informational banner: *"If a menu item or action is missing, contact your administrator."*

---

### 🏷️ Sidebar — Branding Update
- **App title changed** from `BeForth` → `S&M Hub`
- **Logo updated** from remote `https://www.beforth.in/images/befu.png` → local `aureole-logo.png` (served from project root)
- **"Powered by BeForth"** credit preserved unchanged below the logo

---

### 📁 Files Changed
| File | Change |
|------|--------|
| `pages/SettingsPage.tsx` | Profile section refactor, tab layout, text cleanup, divider fix |
| `pages/SupportPage.tsx` | Full rewrite with real FAQ content, Framer Motion accordion |
| `components/ui/Sidebar.tsx` | Logo → aureole-logo.png, title → S&M Hub |
| `aureole-logo.png` | Added to project root |
| `UI_COMPONENTS_LIBRARY.md` | Added SupportPage FAQ Accordion pattern |

---

## [2026-03-19] — Release: UI Polish & Database Layout Overhaul

### 🏗️ Layout & Navigation
- **Database Module — Consolidated Command Bar**  
  Removed the standalone "Database" header card and merged section navigation (Organizations / Customers / Contacts), search capsule, and filter controls into a single compact horizontal bar at the top of each page. This recovers ~200px of vertical space and provides a unified, context-aware workspace across all database sub-pages.
  
- **Breadcrumbs elevated to primary hierarchy**  
  Breadcrumb trails (`Home > Database > Contacts`) are now rendered at the very top of each page, before the page title, providing clear navigational context without cluttering the action area.

- **`DatabaseLayout.tsx` simplified**  
  The shared database layout no longer renders its own header card. Each page (`OrganizationsPage`, `CustomersPage`, `ContactsPage`) now owns its own navigation bar, allowing per-page customisation.

---

### 📋 DataTable — Intelligent Loading UX
- **Eliminated full-table flicker on sort / filter**  
  Previously, every sort or filter action would clear the table and show a large spinner. The `DataTable` component now differentiates between **initial load** (full centre spinner) and **subsequent fetches** (subtle glass overlay on existing rows). This creates a smooth, app-like experience.

- **Glassmorphism loading overlay**  
  During a refetch, a `bg-white/40 backdrop-blur-[1px]` overlay is applied over existing rows with a small spinner, preserving visual context while data loads.

---

### 🔍 Search & Filter
- **`SearchInput` integrated into Command Bars**  
  The capsule search input is now embedded directly in the database module's command bar, removing the need for a separate search row below the title.

- **Filter popover preserved**  
  The `FilterPopover` (Domain / Region filters) continues to function on the Contacts page, now attached to the Filter button within the consolidated bar.

- **Active filter indicator badge**  
  A small `Active Filter` badge is shown alongside the Filter button when domain or region filters are applied, giving the user immediate visual feedback.

---

### 🔃 Column Sorting
- **Leads table — sorting restored**  
  Column header click-to-sort is fully implemented with server-side `order_by` / `order_dir` parameters passed to the `getLeads` API call.

- **Numbering Series table — sorting added**  
  Column sorting has been wired up for the Numbering Series page with `sortConfig` state and `onSort` handler, passing parameters to the `getSeries` API call.

- **Sort indicators**  
  Active sort column highlights its chevron icon in `blue-600`; inactive columns show neutral `slate-300` chevrons.

---

### 🔔 Toast Notifications
- **Generate Next hash icon — toast fixed**  
  Clicking the hash icon in the Numbering Series table now reliably shows a toast notification. Click handler was moved to a wrapper `<div>` to bypass `Tooltip` overlay event conflicts.

- **Toast system centralised**  
  Removed redundant `<Toast />` rendering from `DashboardLayout`. All notifications are now handled by the global `AppMain` provider for consistent, app-wide delivery.

---

### 🎨 Design System Updates
- **`UI_COMPONENTS_LIBRARY.md` updated**  
  Added the `DataTable` component with the new intelligent loading pattern as the canonical reference. Documented `PageLayout` wrapper and the `ConsolidatedCommandBar` layout pattern for use by AI assistants replicating this system.

- **Typography — Outfit font**  
  `font-black uppercase tracking-widest text-[11px]` confirmed as the standard for all structural labels, headers, and navigation tabs.

---

### 🐛 Bug Fixes
- Fixed duplicate import `Building2` in `ContactsPage.tsx` after layout restructuring.
- Fixed missing `useApp`, `useAppSelector`, `selectHasPermission` imports in `ContactsPage.tsx`, `CustomersPage.tsx`, and `OrganizationsPage.tsx` after import consolidation.
- Fixed variable name mismatch in `LeadsPage.tsx` `useEffect` dependency array: `include_won_lost` → `includeWonLost` (resolves lint error and ensures correct data refresh).

---

### 📁 Files Changed
| File | Change |
|------|--------|
| `components/ui/DataTable.tsx` | Intelligent loading overlay |
| `components/layout/DatabaseLayout.tsx` | Removed header card |
| `pages/ContactsPage.tsx` | Consolidated command bar + nav tabs |
| `pages/OrganizationsPage.tsx` | Consolidated command bar + nav tabs |
| `pages/CustomersPage.tsx` | Consolidated command bar + nav tabs |
| `pages/LeadsPage.tsx` | Column sorting, dependency array fix |
| `pages/NumberingSeriesPage.tsx` | Column sorting, toast fix |
| `lib/marketing-api.ts` | `getLeads` + `getSeries` sorting params |
| `UI_COMPONENTS_LIBRARY.md` | DataTable, PageLayout, CommandBar docs |

---

_Built with ❤️ — AP | S&M Module_
