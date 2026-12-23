---
title: "YardPilot"
order: 12
featured: true
category: "Fullstack"
icon: "building"
description: "A full-stack yard management system inspired by AutoNation: a Flutter app for porters, an Angular panel for the office, five Kotlin services over PostgreSQL and PostGIS, an OpenAPI contract and a designed landing page."
year: 2026
type: "Personal project"
stack: ["Flutter","Dart","Bloc","Drift","Angular","TypeScript","Kotlin","Spring Boot","PostgreSQL","PostGIS","OpenAPI","Docker","GitHub Actions","FigCraft"]
previewScreens: ["/images/projects/yardpilot/screens/app-yard-map.webp","/images/projects/yardpilot/screens/app-my-tasks.webp","/images/projects/yardpilot/screens/app-check-in-home.webp"]
cover: "/images/covers/project-yardpilot.webp"
banner: "/images/banners/yardpilot.webp"
linkGithub: "https://github.com/Anderson-Andre-P/YardPilot"
---

## Overview

YardPilot manages **the vehicles of a yard**. A phone app helps the porters who check cars in and move them, and a web panel lets the office hand out tasks and watch the yard live. Every car is always findable and every move is recorded.

It is a whole product, not a single screen: a Flutter app, an Angular panel, five Kotlin services over PostgreSQL with PostGIS, one OpenAPI contract that all of them share, a landing page and the design behind everything. It was inspired by the company AutoNation. It is an independent portfolio project, with no connection to that company.

**I was also responsible for the UI and UX design.** I drew every screen of the app, the panel and the landing page, in light and dark, before the API contract and the code. The screens say what the product must do, the contract is written from them, and the three implementations are built against that contract.

### What it does

- **Check-in:** the porter scans the VIN, confirms the vehicle and takes the condition photos. The car goes to the triage area.
- **Tasks:** the office creates Move tasks and assigns them to porters, who see them on their phones and finish them step by step.
- **Live yard:** a satellite map with zones, rows, spots and occupancy, and the porters on it.
- **Offline first:** the app keeps working with no signal, and nothing is lost.
- **Alerts:** a car not found, a spot taken, a VIN already in the yard, and more, for the office to decide.

### Where it stands

Every part exists and is tested on its own, but the parts are **not wired together end to end yet**. The app runs on sample data, the panel runs on sample data by default and can be pointed at the real backend, and the backend implements all 124 operations of the contract with some seeded answers. I say this up front because this case study is about how the system is designed and built, and I want it to be exact about what runs today.

### How to read this case study

- [Product](#product): the problem, the people, the life of a vehicle and what the product deliberately does not do.
- [UI and UX design](#ui-and-ux-design): the UI and UX design, the Design System and the landing page.
- [The porter app](#the-porter-app): what the porter does, and how it works without signal.
- [The office panel](#the-office-panel): how the office sees the yard and decides, at three screen widths.
- [Behind the scenes: backend, data and status](#behind-the-scenes-backend-data-and-status): the backend, the API contract, the data, what is real today, and what comes next.

## Product

This section shows what YardPilot is for, who uses it and how a car moves through the yard. By the end you can follow one vehicle from the gate to the exit. Status claims follow the code and the root README of 2026-12-22: every part exists, but the parts are not wired together end to end yet.

### The problem and the people it is for

A vehicle yard receives hundreds or thousands of cars, parks them in zones, rows and spots, moves them around and sends each one out through an exit area. The usual failure is simple: nobody knows exactly where a car is, who is moving it, or why it has not moved.

The goal is that **every car is always findable and every move is recorded**. A porter can walk straight to any car, the office always knows where each car is and who is working on it, and the work gets done on time.

YardPilot is a full-stack portfolio project, **inspired by** the vehicle retailer AutoNation. It has no relation with the company and copies nothing from it. The inspiration is only the kind of operation: a large lot of cars with people driving them around.

Three kinds of people use two products that share one set of data.

| Person | Uses | What they can do |
|---|---|---|
| **Porter** | The phone app (Android and iOS) | Check vehicles in, run Move tasks, update a status, report problems, find any car, work with no signal. Each permission can be turned on or off per porter |
| **Dispatcher or office user** | The office panel (desktop browser first) | See the yard live, create and assign tasks, handle alerts, manage vehicles, edit the yard map. A **yard manager** also manages the team and is the only role that invites people. A **viewer** sees everything and changes nothing |
| **Admin** | The office panel | Creates and edits users and porters, resets passwords, opens every yard. Everyone else belongs to one yard |

I decided that **the phone app is only for porters**. The other roles plan and watch, and the panel already holds every piece of data the app shows. That leaves one user to design the app for. The cost is that a manager standing on the lot cannot even look in the app.

Porters sign in with an employee ID and office users with a work email. There is no self-service password reset: the admin resets passwords from the panel.

### The idea in one picture

The product in one sentence: **a live, shared record of where every vehicle is, kept by the people who move them, with a phone that never stops working.**

```mermaid
flowchart LR
  P["Porter app (Flutter)"] -->|"uploads changes"| GW["One address for the API"]
  O["Office panel (Angular)"] -->|"requests and live updates"| GW
  GW --> ID["Sign-in and roles"]
  GW --> YD["Yard map and settings"]
  GW --> OP["Vehicles, tasks, alerts, sync"]
  GW --> NT["Notifications"]
  GW --> IN["Insights"]
  OP --> DB[("PostgreSQL + PostGIS")]
  OP -.-> MQ[("Message broker (planned)")]
  C["API contract"] -. "defines" .-> P
  C -. "defines" .-> O
  C -. "defines" .-> GW
```

Notice that the app and the panel talk to one address, and the work behind it is split into five services (identity, yard, operations, notify, insights), each with its own database. The diagram draws one database for readability. The dotted lines are the API contract that the app, the panel and the backend all follow, and the message broker that is planned and not used yet.

### How a vehicle moves through the yard

A vehicle has one status at a time. People set six of them: Expected, In yard, In exit area, Ready to leave, Not found and Removed. The server alone sets the others, which belong to the triage, workshop and auction areas a yard can define. A fresh check-in ends in the **triage area**, not straight in a spot.

```mermaid
stateDiagram-v2
  [*] --> Expected: office adds it
  Expected --> InTriage: check-in at the gate
  InTriage --> ReadyToPark: triage ends
  ReadyToPark --> InYard: Move to a spot
  InYard --> InExitArea: moved to an exit area
  InExitArea --> ReadyToLeave: cleared to leave
  InYard --> ReadyToLeave: cleared to leave
  InYard --> NotFound: porter does not find it
  NotFound --> InYard: office marks it found
  ReadyToLeave --> Removed: office removes it
  Removed --> [*]
```

Notice the two ways out: through an exit area or straight from a spot, and that Not found always returns to In yard. The path out of triage is a designed simulation: the server is meant to finish triage after a timer. Nothing runs that timer today, so a car stays in triage until the office moves it. Badges such as "open task" or "over 21 days" are derived, not stored.

### A day in the yard

There is one task type, **Move**: from a spot or an area to a spot or an area, with a **reason** from a fixed list (rotation, to the workshop, to an exit area and so on). A task is pending, assigned, in progress, done or cancelled.

```mermaid
sequenceDiagram
  participant D as Dispatcher (panel)
  participant S as Yard server
  participant P as Porter (app)
  D->>S: Create a Move task (vehicle, destination, due time)
  S-->>D: Task assigned to a porter
  S-)P: New task arrives (push, planned)
  P->>P: Start, drive, park (saved on the phone first)
  P->>S: Upload the changes when there is signal
  S-->>D: Task done, vehicle location updated
```

Notice that the phone saves first and uploads later, so the porter never waits for signal. The rules a user can see:

- A vehicle can have only **one open task**, and a porter at most **5 open tasks**.
- The "nearest porter" suggestion is in fact the **least loaded** online porter. Offline porters and porters at the limit are refused.
- If a porter cannot find the car, it becomes Not found, which is a serious alert. The task stays in progress, blocked, and resumes for the same porter when the office marks the car as found.
- The same VIN cannot be in the yard twice. A conflict like that becomes an alert for the office. The porter never sees a conflict screen, only "not synced yet" or "sync failed".

Today the real parts of this day are the task board in the panel, the Move screens and the saved changes on the phone, and the server handling of started and parked steps. The links between them are missing: there is no push and the phone's network sender is a stub, so a task created in the panel does not reach a phone yet.

### What YardPilot deliberately does not do

- **It is not an auction system.** There are no sale days, run lists, lanes, buyers or sale results, no buyer app and no access for outside visitors. A car leaves when the office removes it or a porter takes it to an exit area. Why it leaves is outside the product (decision of 2026-12-12).
- **No outside inventory feed.** Vehicles are created in YardPilot, each with a real 17-character VIN. The design adds a VIN tag with a QR code and a barcode to stick on the windshield, but the backend keeps only the VIN as text, so scanning is designed, not built.
- **Triage, workshop and auction areas exist, the work in them does not.** YardPilot only knows a car is in such an area. The server is meant to simulate the work there, which is only an idea on paper for now.
- **Designed, not built:** the landing page, push notifications, photo storage, and alerts for overdue tasks, offline phones and full zones. Those alerts exist only as seeded rows.

### What I would revisit

- **Wire the parts together.** The first thing to prove is a task created in the panel appearing on a phone, and a phone change appearing in the panel.
- **Apply a batch of changes together,** and implement the "phone wins" rule on the server.
- **Make the alerts real.** Overdue tasks, offline phones and full zones need a timer and a rule, not seeded rows.
- **Run the simulated work** in triage, workshop and auction, or drop those statuses.
- **Decide how to move to the cloud,** and whether a monthly cost limit applies. It runs locally today.
- **Settle one small rule:** does a blocked task, waiting for a missing car, count toward a porter's limit of open tasks? It is still open.

That is the product. Next, the UI and UX design shows how I drew it before building it.

## UI and UX design

I drew every screen of YardPilot before the contract and before the code. This section shows how the design works, what the Design System holds, and how its values reach the code, and it ends with the landing page, which is designed and not built.

### Why I drew first

Drawing first means a change costs minutes on a screen, not days in code. The contract and the code start from screens that already agree with each other, and a designed product can be judged even by someone who never runs it.

The design file is the source of truth for the interface, and every UI change is made in it first. It has 13 pages: a style guide, a component library, the porter app and the office panel (the panel at desktop, tablet and phone width), both in light and dark, the landing pages, and one page of concepts and discarded drafts. Each screen has one identifier that stays the same in the design, in the documents and in the check that the app and the panel show the same things, so the designer, the developer and the reviewer always mean the same screen when they say its name.

### Designing for how each person works

The principles come from how people work, not from a style preference.

| Who | How they work | What the design does |
|---|---|---|
| **Porter** | Outdoors, one hand free, often without signal | Four tabs, short full-screen steps ("step 2 of 3"), one main action per screen, every state drawn |
| **Dispatcher and yard manager** | At a desk, wanting the whole yard and the late work first | A live map and a dispatch board first, counts on every chip, dense tables |
| **Viewer** | Reads, does not change | The same screens without editing actions, and a "No permission" page that names the role |

Five decisions follow from this.

- **One palette and one type family for the app and the web**, so the porter and the office read the same product and a change is made once.
- **Short copy in the voice of the yard.** "Tilt the phone, turn on the flashlight, or type the VIN" appears when glare stops a scan, and every scan has a typing fallback.
- **Every list and flow has its empty, loading, error and offline state drawn**, not only the happy path. Offline is a design state, not an error: the porter is always told whether the work is synced or saved on the phone, as the app section explains.
- **Where a car goes always looks the same.** Every task map shows the porter's dot, the car pin and a green destination flag.
- **A status is never only a colour.** Chips carry a word and a count, and tap targets are 44 by 44 at tablet and phone width. That is the one accessibility number the design documents.

The vocabulary is fixed too: "exit area" is the destination, and auction is only a vehicle status. A decisions log records each design question with its options and the answer. For example, a porter may set only three statuses, because triage, workshop and auction come from the check-in and from the office.

### The Design System

This is the part I would most want a programmer to read. The design system makes the app and the panel look like one product, and it lets a change be made once. It lives in the same file as the screens, on the Style Guide and Components pages, and the code reads its values.

#### Foundations

Colours are styles named by role, not by hue, and the app and the web share one palette. The pink is the one saturated colour and marks the action to take. The navy carries text and the panel sidebar.

| Role | Value | Used for |
|---|---|---|
| Accent | `#E41665` (pink) | Buttons, links, selected states |
| Ink | `#093352` (navy) | Titles, main text, sidebar |
| Secondary text | `#4E4E56` | Subtitles and metadata |
| Surface | `#FFFFFF` | Cards, sheets, panels |
| Background | `#F5F5F5` | The page behind the cards |
| Border | `#CECECF` | Hairlines |

Success, warning and danger each have a strong colour, a text colour and a tint, and chips and maps add a blue, a purple and an orange. Type is Inter everywhere, in two scales: 14 styles in the app, from an 11 px overline to a 26 px display, and a smaller, denser scale on the web for tables. Spacing is multiples of 4. Radii go from 6 to 16 plus full, and elevation has three levels: flat, card and pop. The app is designed at 390 by 844 and the panel at 1440 by 900. Icons are one filled, rounded set on a 24 px grid, and the launcher icon is a white pin with a car on a blue gradient, drawn for every store and platform size.

#### Components

Every repeated piece of interface is a component, drawn once and used as an instance everywhere else. States and sizes are variants of one component, so a button is not forty separate drawings. The families are actions (buttons, icon buttons), inputs (text, search, filters), selection (checkbox, radio, toggle, tabs, chips), status (pills, the 15 vehicle statuses, live and sync states, area tags), feedback (toasts, banners, skeletons, empty states, permission sheets), navigation (the panel sidebar, the app's bottom bar, app bars, rails) and content (vehicle and task cards, location blocks, list rows, avatars).

The yard plan has its own components, because the product is about parking spots: a spot cell with five states (free, taken, blocked, reserved, selected), a car seen from above in four sizes, and the plan editor kit, with a 12-tool toolbar, layers, angle presets, validation items and a scale with a north arrow.

![Colour palette for app and panel: brand, text, surfaces and status, with hex values](/images/projects/yardpilot/design/design-system-colors.webp)
![Inter type styles for the app and the panel, each with size and use](/images/projects/yardpilot/design/design-system-typography.webp)
![Yard plan pieces: stalls by state and angle, aisles, gate markers, row labels](/images/projects/yardpilot/design/design-system-plan-components.webp)
![Plan editor drawing a block of angled stalls, with layers and stall settings](/images/projects/yardpilot/design/concept-plan-editor.webp)
![Foundations: Colour palette, type scale, spacing and radii](/images/projects/yardpilot/design/ds-foundations.webp)
![Foundations: Icon rules: one set, four sizes, colour follows text](/images/projects/yardpilot/design/ds-iconography.webp)
![Foundations: Shared icon set used by the app and the panel](/images/projects/yardpilot/design/ds-icon-set.webp)
![Foundations: App icon and brand mark for iOS, Android and web](/images/projects/yardpilot/design/ds-launcher-icons.webp)
![Components: Buttons and their states](/images/projects/yardpilot/design/ds-buttons.webp)
![Components: Text fields with icons, error and disabled states](/images/projects/yardpilot/design/ds-inputs.webp)
![Components: Status chips](/images/projects/yardpilot/design/ds-status-chips.webp)
![Components: Live connection indicator and its four states](/images/projects/yardpilot/design/ds-live-status.webp)
![Components: Area tags with vehicle counts](/images/projects/yardpilot/design/ds-area-tags.webp)
![Components: Office panel sidebar with each section selected](/images/projects/yardpilot/design/ds-web-sidebar.webp)
![Components: Switches, segmented controls, app bars and list rows](/images/projects/yardpilot/design/ds-controls-navigation.webp)
![Components: Sync and vehicle status chips, snackbars, bottom navigation](/images/projects/yardpilot/design/ds-auction-yard-status-snackbars-nav.webp)
![Components: Vehicle row, spot block, yard map, location prompt, move cards](/images/projects/yardpilot/design/ds-auction-yard-vehicle-map-permission.webp)
![Components: VIN lookup messages, status icons and spot maps](/images/projects/yardpilot/design/ds-auction-yard-feedback-icons-maps.webp)
![Yard plan: App map views, from yard overview to a single spot](/images/projects/yardpilot/design/ds-app-maps.webp)
![Yard plan: Plan editor tool palette, one tool selected at a time](/images/projects/yardpilot/design/ds-plan-toolbar.webp)
![Yard plan: Editor header, toolbar, layers list and validation messages](/images/projects/yardpilot/design/ds-plan-editor-panels.webp)
![Yard plan: Editor navigation rail and ruled drawing canvas](/images/projects/yardpilot/design/ds-plan-nav-canvas.webp)
![Yard plan: Zones coloured by occupancy and the map view switch](/images/projects/yardpilot/design/ds-plan-yard-map.webp)

#### Naming and organisation

A design with thousands of screens is only useful if two people find the same screen from its name. Every screen is named by its area, its name and its state, for example the dispatch board with a task open, a check-in that is done, or the live yard map page of the landing, and a corrected copy takes the place of the screen it replaces. Colours, type and spacing are styles and variables, never literal values. Colour styles are named by role, for example the accent colour or the secondary text colour, icons are components named by icon, and instances keep the link to their main component. Beside the file sit written notes: a decisions log, a naming guide, a responsive guide, a landing guide and the audit documents.

#### Light and dark: one set of roles, two sets of values

I did not draw the dark theme as a second design. A dark screen is the light screen with the colour collection switched to its Dark mode, so layout, components and spacing are identical and only the values change. A component never holds a literal colour, so it cannot be right in one theme and wrong in the other. Every app screen and every desktop panel screen has a dark twin, drawn from the start. The system boards themselves show the light theme only.

Some roles change in meaning, not only in value. Pink used as text turns white on dark surfaces so it passes contrast, and solid action fills are crimson in dark mode where they are navy in light.

#### From the design to the code

The same values reach two implementations, and a review against the design sends mistakes back to the file first.

```mermaid
flowchart LR
  F["Design file (source of truth)"] --> V["Variables: colour, type, space, radius"]
  V --> T["Design tokens (Light and Dark)"]
  T --> A["Flutter theme (porter app)"]
  T --> P["CSS variables (Angular panel)"]
  F --> C["Components and screens"]
  C --> A
  C --> P
  A --> R["Review against the design"]
  P --> R
  R -->|"design wrong: fix the file first"| F
```

Notice that the loop closes at the file: when the design is wrong, the file changes, not the code alone.

In the porter app the tokens become the Flutter theme: colour roles with a light and a dark set, text styles, and spacing and radius scales. Widgets read a role, never a literal number or colour. In the panel the same colour collection becomes CSS variables, and the theme switch swaps their values. The panel's charts read the same variables.

| Design role | Porter app | Office panel |
|---|---|---|
| Colour variables, Light and Dark | Colour roles of the app theme | CSS variables under a light and a dark theme |
| Success, warning, danger | One look per vehicle status | Success, warning, error and info families |
| Type scale | Text styles in the theme | Base font and a smaller size per component |
| Radius scale | 4 to 24 and full | Three radii (6, 10, 14) and a pill |
| Elevation | No shadows: borders and tints | One soft shadow for floating panels and menus |
| Minimum touch target 44 px | Not scaled with the screen | Applied at tablet and phone width |

The mapping has limits. The scales in the file and in the code are close but not identical, and some code values, such as the success green, differ slightly from the Style Guide swatches. When the code and the design disagreed, the decision was written down and one of them changed.

### One design, three panel widths

The panel has three layouts instead of one shrunk page. I drew desktop at 1440, tablet at 768 and phone at 390.

| | Desktop (1280 and up) | Tablet (768 to 1279) | Phone (up to 767) |
|---|---|---|---|
| Navigation | Sidebar, always open | Icon rail | Top bar with a menu sheet |
| Detail panels | Side panels | Over the content with a scrim | Full-screen pages |
| Tables | Full table | Fewer columns | Cards with a status chip |
| Dispatch board | Four columns plus the porters | Two columns | Tabs with a count each |
| Map editor | Full editor | Landscape only | Read-only map and a notice |

The map editor is the one screen that is not responsive on purpose: drawing rows needs a large screen. The tablet and phone layouts of the list screens are short drafts with three sample rows, drawn to fix the layout rules, and their dark theme is complete only for the account, settings and system pages. A full pass over every list screen at both widths is the next design task.

### How I checked the design

I did not trust my own eye, so the design went through written reviews.

- **Same things on the app and the panel.** Every screen of the phone app maps to a panel equivalent, or to a written reason it has none (a phone camera has no web twin).
- **Screen-by-screen audits** of the panel (128 light screens), the app, the design system and the dark theme. They found real problems: sample data that disagreed between app and web, missing component states, a dialog drawn outside its screen, a green "Live" chip on an error screen. The high findings were fixed in the file, and most medium and low ones were reported, not fixed.
- **Light and dark comparison.** The two themes have the same screens, checked by name after two small gaps were closed. This proves both versions exist, not that their contents are identical.
- **Contrast.** Pink text on dark surfaces was too weak (2.9 to 4.3 to 1, where 4.5 is the AA threshold), so its dark value became a lighter pink.
- **When design and implementation disagree**, the mock won; a design flaw found in code review was fixed in the file first.

### The landing page

**The landing page is designed and documented, not built.** The two landing pages (light and dark) and the written notes exist. There is no marketing site, route or component in the repository, and the demo form's endpoint is described but does not exist. What follows describes a design.

Its purpose is to explain in one screen what YardPilot is and to push the visitor to **Book a demo**. The audience is the person who runs a vehicle yard (dealer groups, reconditioning lots, rental and fleet yards, impound and salvage lots), who judges a tool by whether it replaces radios, clipboards and spreadsheets. I started from the structure of two real fleet products. The first version copied only that structure and was plain, so the second gave it a point of view.

The order of the home page is its argument. A header with the one pink **Book a demo** button leads to a hero ("Know where every car is. Before anyone asks."), then to the three questions every yard asks (where is the car, who is moving what, did the phone sync). A tour of the app, the board and the map follows, then a day in the yard from the 7:00 AM check-in to the evening summary, and the offline promise, the strongest one. It continues with a comparison against radios, clipboards and spreadsheets, a block per role, the objections answered, and a last "See your yard live in 30 minutes".

The copy is short and concrete, in the voice of the yard ("Three taps from the gate to the spot"). It is careful about what it does not claim: the three plans say "Talk to us" because no price was given, no customer count is claimed, and grey blocks mark the images and the customer story still to come. The site uses the pink as its primary colour, to set it apart from the navy product, with Inter and real product screens as imagery. Every desktop page has a dark twin, and below 1024 px the pages are one column. The tablet version is a draft, the mobile page widened. There are 23 landing page layouts in all.

Known gaps: some pink pill labels on navy are weak in contrast, segment images, team photos and logos are not drawn, and a few detail cards use emoji as icons.

![Whole home page: pitch, tour, day in the yard, comparison](/images/projects/yardpilot/landing/desktop-home.webp)
![Whole home page: pitch, tour, day in the yard, comparison (tablet)](/images/projects/yardpilot/landing/tablet-home.webp)
![Whole home page: pitch, tour, day in the yard, comparison (phone width)](/images/projects/yardpilot/landing/mobile-home.webp)
![Pricing plans for a yard, with comparison and billing FAQ](/images/projects/yardpilot/landing/desktop-pricing.webp)
![Pricing plans for a yard, with comparison and billing FAQ (phone width)](/images/projects/yardpilot/landing/mobile-pricing.webp)
![Solutions for dealers, reconditioning, fleets and impound lots](/images/projects/yardpilot/landing/desktop-solutions.webp)
![Solutions for dealers, reconditioning, fleets and impound lots (phone width)](/images/projects/yardpilot/landing/mobile-solutions.webp)
![Contact form and other ways to reach the team](/images/projects/yardpilot/landing/desktop-contact.webp)
![Contact form and other ways to reach the team (phone width)](/images/projects/yardpilot/landing/mobile-contact.webp)
![Book a demo form for yard managers](/images/projects/yardpilot/landing/desktop-book-a-demo.webp)
![Book a demo form for yard managers (phone width)](/images/projects/yardpilot/landing/mobile-book-a-demo.webp)
![Book a demo: Confirmation after a demo request, with what to expect](/images/projects/yardpilot/landing/desktop-demo-requested.webp)
![Confirmation after a demo request, with what to expect (phone width)](/images/projects/yardpilot/landing/mobile-demo-requested.webp)
![Product pages: Live yard map and the editor that draws it](/images/projects/yardpilot/landing/desktop-live-yard-map.webp)
![Live yard map and the editor that draws it (phone width)](/images/projects/yardpilot/landing/mobile-live-yard-map.webp)
![Product pages: Porter app, from scanning the VIN to confirming the spot](/images/projects/yardpilot/landing/desktop-porter-app.webp)
![Porter app, from scanning the VIN to confirming the spot (phone width)](/images/projects/yardpilot/landing/mobile-porter-app.webp)
![Product pages: Dispatch board as cards and as a table, in three steps](/images/projects/yardpilot/landing/desktop-dispatch-board.webp)
![Dispatch board as cards and as a table, in three steps (phone width)](/images/projects/yardpilot/landing/mobile-dispatch-board.webp)
![Company: About the team: design principles and the people behind it](/images/projects/yardpilot/landing/desktop-about.webp)
![About the team: design principles and the people behind it (phone width)](/images/projects/yardpilot/landing/mobile-about.webp)
![Company: Guides, how-tos and release notes in a resource hub](/images/projects/yardpilot/landing/desktop-resources.webp)
![Guides, how-tos and release notes in a resource hub (phone width)](/images/projects/yardpilot/landing/mobile-resources.webp)

![Headline, offer and live map preview](/images/projects/yardpilot/landing/section-hero.webp)
![Tabs touring the porter app, board, map and alerts](/images/projects/yardpilot/landing/section-tour.webp)
![Six steps from check-in at 7 AM to the evening review](/images/projects/yardpilot/landing/section-day-in-the-yard.webp)
![How the app keeps working in a lot with no signal](/images/projects/yardpilot/landing/section-offline.webp)
![Radios and spreadsheets compared with YardPilot](/images/projects/yardpilot/landing/section-comparison.webp)

The design is only half the story: the porter app is where it meets the yard, with a phone in one hand and often no signal.

## The porter app

This is the part of YardPilot that lives in a porter's pocket, on Android and iOS.

You will see what a porter does in a shift, how the app keeps working when the signal drops, how it is built and what is real today.

It is a phone app because the work happens outdoors, on foot or behind the wheel, with one hand free, in a yard of metal and concrete where the signal comes and goes. Managers, dispatchers and admins use the office panel instead.

### What a porter does in a shift

The signed-in area has five tabs: **Map**, **Tasks**, **Check-in**, **Vehicles** and **Sync**.

Everything else (a step of a check-in, a step of a move, the profile, settings and help) opens as a full screen above the tabs.

Every screen exists in light and dark, and the app follows the phone's setting.

#### Sign in and the yard map

A porter signs in with the Employee ID the office gave them and a password, with a "keep me signed in" option and a way to ask for a new password.

Signing in needs a connection; after that the app opens straight on the map.

The help pages open without a session, so a porter who is locked out can still reach the help desk.

The map is the first thing the porter sees: the yard on satellite imagery, with each zone coloured by how full it is (for example `A 82%` or `C 97%`), a search for a VIN or stock number, and a row that says "5 tasks assigned to you".

Searching a VIN finds the car and centres the map on it, with its zone, row and spot.

The map shows more as the porter zooms in: first the yard outline, then zones, streets, each spot, the cars and finally every spot number.

The office draws the yard plan in the panel, and the phone keeps a copy of the latest version, so the map still opens without signal.

![Employee ID and password form](/images/projects/yardpilot/screens/app-sign-in.webp)
![Yard map with zones and tasks below](/images/projects/yardpilot/screens/app-yard-map.webp)
![Vehicle found, with its zone, row and spot](/images/projects/yardpilot/screens/app-vehicle-found.webp)

#### Checking a car in at the gate

The Check-in tab lists today's check-ins and starts a new one in four steps, with a progress bar on every screen:

1. **Scan the VIN.** The camera reads the barcode on the windshield or the driver door jamb. If it cannot (glare, a bad angle), the app says so after a few seconds and the porter types the 17 characters instead.
2. **Confirm the vehicle.** Year, make, model, colour, stock number and where the keys were left.
3. **Condition photos.** Four angles are required (front, rear, driver side, passenger side), plus any number of damages, each with its own photos.
4. **Take it to triage.** The car goes to the triage area, and gets its spot later.

A **VIN cannot be in the yard twice**, so a VIN that is already there stops the check-in and asks what to do instead of creating a second record.

The phone decodes the VIN itself, so the first steps work with no signal.

The check against the rest of the yard happens when the check-in uploads. A duplicate found then goes to the office as an alert, never to the porter as a conflict screen.

Without signal, the last screen says the check-in is **saved on the phone** and will sync when the signal returns.

![Check-in start screen](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Scanning the VIN barcode with the camera](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Confirming the vehicle that was found](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Photographing damage on the vehicle](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Choosing where to take the car for triage](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Check-in saved on the phone to sync later](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

#### Moving a car on a task

The office sends the porter tasks. In this version every task is a **Move**: take vehicle V from place A to place B, for a reason picked from a fixed list. A place is a spot (such as `C · R4 · S17`) or an area (triage, workshop, an exit area).

The Tasks tab sorts by due time, flags what is overdue, and filters by To do, Moves, To exit area and Done.

A porter has **at most 5 open tasks** at a time (the design lets the office change that number, but the backend uses a fixed 5 today). Tasks are not sent to a porter whose phone is offline unless the office allows it.

Tapping Start walks the porter through the move:

1. **A new spot, if the task has none.** The spot picker opens on the best match with the office's reason, and the porter can choose another spot on the plan.
2. **Go to the car.** On foot the app shows distance and direction, with no line on the map, because the shortest way on foot is often between parked cars.
3. **"I have the car."** The porter can scan the car nearby to confirm it is the right one.
4. **Drive to the spot.** The route follows the yard's streets and respects one-way streets.
5. **"I parked here."** The task is done and the car's spot is updated for everyone.

Three things can go differently, and each has a rule.

If the car is **not at its spot**, the porter scans nearby: when the VIN matches, the car's spot is corrected and the move goes on from there.

If the car **cannot be found**, "Can't find it" asks for confirmation first, because the report reaches the office and the whole team. Once confirmed, the car is marked **Not found**, its task is blocked and the porter goes back to the task list for the next one.

If the **destination spot is already taken**, "Spot taken" moves the porter to the next free spot.

```mermaid
flowchart TD
  D["Task detail"] -->|"Start"| Q{"Does the task name a spot?"}
  Q -->|"no"| N["Pick a new spot on the plan"]
  Q -->|"yes"| G["Go to the car"]
  N --> G
  G -->|"Can't find it"| NF["Report not found"]
  G -->|"Scan nearby: VIN matches"| G2["Car found, maybe in another spot"]
  G -->|"I have the car"| Dr["Drive to the spot"]
  G2 --> Dr
  Dr -->|"Spot taken"| Dr
  Dr -->|"I parked here"| Done["Done"]
```

Notice the loop on the drive step: a taken spot sends the porter to the next free one without leaving the move, and the only exits are Done and Not found.

Each step is saved on the phone when it happens, so the office learns what happened even when the porter has no signal.

![List of tasks assigned to the porter](/images/projects/yardpilot/screens/app-my-tasks.webp)
![Task detail with pickup and destination](/images/projects/yardpilot/screens/app-task-detail.webp)
![Walking to the car before the move](/images/projects/yardpilot/screens/app-move-go-to-vehicle.webp)
![Driving the car to its new spot](/images/projects/yardpilot/screens/app-move-drive.webp)

#### Finding any car in the yard

The Vehicles tab lists the cars in the yard with filters (all, in yard, in exit area, ready).

A car opens to its zone, row and spot, where its keys are (in the key box on a hook, or with the vehicle), its movement history, **Update status** and **Find on map**.

A porter can set only the statuses that describe what the porter did, such as parked. The server sets the later ones (in triage, in workshop, at auction, sold) at the end of triage, a repair or an auction.

Update status works with no signal too.

![List of all vehicles in the yard](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Vehicle detail with status and location](/images/projects/yardpilot/screens/app-vehicle-detail.webp)

#### Sync, profile and help

The Sync tab is where the offline design becomes visible: a status card (all synced, changes waiting, failed, or a newer map downloading), the version of the yard map kept on the phone, and the list of what is waiting or was sent today. A change the server refused shows as failed, with a Try again button.

The profile has the porter's data and sign out, which warns when changes are still waiting to upload. Settings cover notifications, language, distance units, the default map view and the theme. The help area has a help center with articles, contact support, feedback, report a problem, about and the legal documents.

![Sync screen with no connection](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Sync screen with changes already sent](/images/projects/yardpilot/screens/app-sync.webp)
![Porter profile with account and links](/images/projects/yardpilot/screens/app-profile.webp)
![Settings list](/images/projects/yardpilot/screens/app-settings.webp)
![Help center with common questions](/images/projects/yardpilot/screens/app-help-center.webp)

Every one of those actions can happen with no signal, and the next part shows how.

### How the app keeps working without signal

A porter should be able to tap "I parked here" and move on, whatever the signal. So the app is built **offline first**: the change is written on the phone first, stamped with the time the porter did it, and the screen confirms "Saved on this phone, it syncs when signal returns".

A **status chip** next to the avatar on every tab says where things stand: green **Synced**, yellow **Waiting** (with the number of changes), red when a change was refused, violet while something is going out. When the signal returns, the phone uploads the waiting changes by itself.

Here is a check-in made with no signal and uploaded later.

```mermaid
sequenceDiagram
  participant P as Porter
  participant App as The app
  participant Ph as Phone storage
  participant S as Server
  P->>App: Finish check-in (no signal)
  App->>Ph: Save the check-in and its photos, with the time
  Ph-->>App: Saved
  App-->>P: "Saved on this phone"
  Note over P: Sync tab: 2 changes waiting
  Note over App: Signal returns
  App->>Ph: Read what is waiting, oldest first
  App->>S: Send the changes
  S-->>App: Accepted
  App->>Ph: Remove what was accepted
  Note over P: Sync tab: moved to "sent today"
```

The porter gets the answer as soon as the phone has the change; the server is only involved afterwards.

The phone keeps two things, with different jobs.

```mermaid
flowchart LR
  A["A porter action<br/>(check-in, parked, status)"] --> B["Waiting list<br/>what still has to be sent"]
  A --> C["Local record<br/>what the phone made and shows again"]
  B -->|"server confirms"| D["Removed from the list"]
  C --> E["Lists show the change<br/>before the server knows it"]
```

The waiting list empties as the server confirms. The local records stay, so a task the porter just parked already looks parked in every list.

The status chip moves between these states.

```mermaid
stateDiagram-v2
  [*] --> Synced
  Synced --> Waiting: a change is saved on the phone
  Waiting --> Waiting: no signal, nothing to send yet
  Waiting --> Synced: the server confirms the changes
  Waiting --> Retrying: the send fails (server error, timeout)
  Retrying --> Waiting: the app waits, then tries again
  Retrying --> Failed: the server refuses, with a reason
  Failed --> Synced: the porter taps Try again and it goes through
```

A failed send is retried by itself, with growing pauses. Only a refusal with a reason ends up as Failed and waits for the porter.

Two promises come with it.

**Nothing is lost**: a change stays on the phone until the server confirms it, however long that takes, and it keeps its original time.

**Nothing is asked twice**: if an answer is lost on the way, sending the same change again does no harm, and the porter is never shown a conflict.

The app sends only while it is open; a closed app uploads the next time it starts.

That is the behaviour. Here is how the code is organised to deliver it.

### How the app is built

The app is split by feature (map, check-in, tasks, vehicles, sync and so on), and each feature has the same layers. Screens never reach the data directly, and the business rules do not depend on the phone's plugins, so a fake data source can be swapped for the real server in one place. Automated checks fail the build if a feature breaks that rule.

```mermaid
flowchart LR
  P["Screens"] --> A["Screen logic<br/>(one Bloc per screen)"]
  A --> D["Rules and use cases<br/>(no phone plugins)"]
  DA["Data sources<br/>(sample data today, server later)"] --> D
  W["Wiring at startup"] -.->|"plugs in"| DA
  W -.->|"plugs in"| A
```

When something goes wrong, the app turns the technical error into a plain message for the porter, such as "No connection. Try again in a moment." or "Your session expired. Sign in again.".

```mermaid
flowchart LR
  R["Network or phone storage<br/>fails"] --> U["Use case catches it"]
  U --> RES["Result: success or failure<br/>with a message"]
  RES --> B["Screen shows the state<br/>or the message"]
```

Other messages cover a wrong Employee ID or password ("Employee ID or password is incorrect.") and a locked account ("Too many tries. The account is locked."). With the app told, the last question is how much of it is real.

### What is real today and what is not

The app is built and runs, but **it does not talk to the backend yet**.

Every screen reads sample data bundled inside the app (a single happy-path day, fixed at 10 December 2026, 10:52 AM), and the part that sends changes is a stand-in that accepts everything. No task arrives from a server, and no photo, position or change reaches one.

**Real**:

- The screens and flows described above.
- Saving changes on the phone, with their time, and the waiting-or-synced chip.
- The upload queue, retries and the Sync tab, tested against the stand-in sender.
- Map, scanning and camera, on the phone.

**Not built**:

- Sending to the server, receiving tasks and push alerts.
- Photo upload and GPS positions (photos are not kept on disk yet, only their count).
- Sign in against real accounts; development runs open straight on the map.

Offline is proven for **writing**, not for **reading**. Reading with no signal works only because the sample data is bundled; the app does not keep a copy of server data.

The part that decodes a VIN accepts any valid-looking VIN but only the few in the sample data come back with make and model. The new-task notification is a local one, started by a debug switch.

Moving from the sample data to the real server is planned as a short path:

```mermaid
flowchart LR
  A["Connect each screen's data<br/>to the real server"] --> B["Use the real clock<br/>instead of the fixed sample day"]
  B --> C["Send changes to the server<br/>in the order they happened"]
  C --> D["Handle server errors<br/>and refresh the session"]
  D --> E["Turn sign-in on"]
```

The first steps swap one piece behind each screen and change no screen. The sending and the error handling are where the real work is, and the first thing to fix is sending changes in the order they happened across all types.

On quality, the app has about 1,600 automated tests and a pipeline that checks format, analysis and tests on every pull request (I counted the tests; I did not run the suite for this page).

Putting the app on the real backend is the next milestone, and the office panel is the other half of that story.

<details>
<summary>All app screens (132)</summary>

**Sign in**

![App icon on the phone home screen](/images/projects/yardpilot/screens/app-launcher.webp)
![Opening screen with the YardPilot logo](/images/projects/yardpilot/screens/app-splash.webp)
![Employee ID and password form](/images/projects/yardpilot/screens/app-sign-in.webp)
![Sign in after a wrong password](/images/projects/yardpilot/screens/app-sign-in-error.webp)
![Sign in when the account is locked](/images/projects/yardpilot/screens/app-sign-in-locked.webp)
![Sign in with no connection](/images/projects/yardpilot/screens/app-sign-in-offline.webp)
![Forgot password, with a button to call the yard office](/images/projects/yardpilot/screens/app-sign-in-forgot-password-sheet.webp)
![Forgot password, told to ask at the yard office](/images/projects/yardpilot/screens/app-sign-in-forgot-password-no-number-sheet.webp)
![Session expired, asking to sign in again](/images/projects/yardpilot/screens/app-session-expired.webp)

**Yard map**

![Yard map with zones and tasks below](/images/projects/yardpilot/screens/app-yard-map.webp)
![Yard map while it loads](/images/projects/yardpilot/screens/app-yard-map-overview-loading.webp)
![Asking permission to use the location](/images/projects/yardpilot/screens/app-yard-map-permission-location.webp)
![Location permission refused](/images/projects/yardpilot/screens/app-yard-map-permission-location-denied.webp)
![Asking permission to send notifications](/images/projects/yardpilot/screens/app-yard-map-permission-notifications.webp)
![Yard map with the bottom sheet pulled down](/images/projects/yardpilot/screens/app-yard-map-overview-sheet-minimized.webp)
![Whole parking area on the map](/images/projects/yardpilot/screens/app-yard-map-overview-whole-parking-area.webp)
![Map zoomed out to show the zones](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-18.webp)
![Map zoomed in to show the rows](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-19.webp)
![Map zoomed in to single spots and cars](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-21.webp)
![Map drawn as a plan of rows and spots](/images/projects/yardpilot/screens/app-yard-map-overview-plan.webp)
![Map showing satellite imagery only](/images/projects/yardpilot/screens/app-yard-map-overview-satellite-only.webp)
![Yard map with no connection](/images/projects/yardpilot/screens/app-yard-map-overview-offline.webp)
![Saved map, zoomed in, with no connection](/images/projects/yardpilot/screens/app-yard-map-overview-offline-zoom-19.webp)
![Search box selected, before typing](/images/projects/yardpilot/screens/app-yard-map-search-focused.webp)
![Typing a VIN or stock number](/images/projects/yardpilot/screens/app-yard-map-search-typing.webp)
![Search results with a pin for each match](/images/projects/yardpilot/screens/app-yard-map-search-results.webp)
![Search results while they load](/images/projects/yardpilot/screens/app-yard-map-search-results-loading.webp)
![Search with no matching vehicle](/images/projects/yardpilot/screens/app-yard-map-search-results-no-results.webp)
![Vehicle found, with its zone, row and spot](/images/projects/yardpilot/screens/app-vehicle-found.webp)
![Found vehicle that is still in triage](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-in-triage.webp)
![Found vehicle that is in the workshop](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-in-workshop.webp)
![Found vehicle with the sheet pulled down](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-sheet-minimized.webp)
![Found vehicle with no known position](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-no-position.webp)
![Found vehicle while the porter is away from the yard](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-far-from-the-yard.webp)
![Choosing which yard to work in](/images/projects/yardpilot/screens/app-yard-map-switch-yard-sheet.webp)
![Choosing which map layers to show](/images/projects/yardpilot/screens/app-yard-map-layers-sheet.webp)
![Zone sheet listing free spots by row](/images/projects/yardpilot/screens/app-yard-map-zone-detail-sheet.webp)

**Check-in**

![Check-in start screen](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Check-in start screen while it loads](/images/projects/yardpilot/screens/app-check-in-home-loading.webp)
![Check-in start screen with no connection](/images/projects/yardpilot/screens/app-check-in-home-offline.webp)
![Scanning the VIN barcode with the camera](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Asking permission to use the camera](/images/projects/yardpilot/screens/app-check-in-scan-vin-permission-camera.webp)
![Scan screen when camera access is off](/images/projects/yardpilot/screens/app-check-in-scan-vin-camera-off.webp)
![Scan screen when the barcode has glare](/images/projects/yardpilot/screens/app-check-in-scan-vin-cant-read.webp)
![Confirming the vehicle that was found](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Confirming a VIN that could not be looked up](/images/projects/yardpilot/screens/app-check-in-confirm-not-looked-up.webp)
![Confirming a vehicle that is already in the yard](/images/projects/yardpilot/screens/app-check-in-confirm-already-in-yard.webp)
![Photographing damage on the vehicle](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Adding a new damage note](/images/projects/yardpilot/screens/app-check-in-add-damage-sheet.webp)
![Editing a damage note](/images/projects/yardpilot/screens/app-check-in-edit-damage-sheet.webp)
![Choosing where to take the car for triage](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Picking the triage spot on the map](/images/projects/yardpilot/screens/app-check-in-choose-spot-on-map.webp)
![Driving the car to triage](/images/projects/yardpilot/screens/app-check-in-drive-to-triage.webp)
![Arrived at triage](/images/projects/yardpilot/screens/app-check-in-drive-to-triage-arrived.webp)
![Driving to the spot, but it is taken](/images/projects/yardpilot/screens/app-check-in-drive-to-spot-spot-taken.webp)
![Check-in finished](/images/projects/yardpilot/screens/app-check-in-done.webp)
![Check-in saved on the phone to sync later](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

**Tasks**

![List of tasks assigned to the porter](/images/projects/yardpilot/screens/app-my-tasks.webp)
![Task list while it loads](/images/projects/yardpilot/screens/app-tasks-my-tasks-loading.webp)
![Task list when there is nothing to do](/images/projects/yardpilot/screens/app-tasks-my-tasks-empty.webp)
![Task list with no connection](/images/projects/yardpilot/screens/app-tasks-my-tasks-offline.webp)
![New task appearing inside the app](/images/projects/yardpilot/screens/app-tasks-new-task-arrives-in-app.webp)
![New task as a lock screen notification](/images/projects/yardpilot/screens/app-tasks-new-task-lock-screen.webp)
![Task detail with pickup and destination](/images/projects/yardpilot/screens/app-task-detail.webp)
![Task of moving a car to another area](/images/projects/yardpilot/screens/app-tasks-task-detail-move-to-an-area.webp)
![Task created automatically after the car left the workshop](/images/projects/yardpilot/screens/app-tasks-task-detail-created-by-yardpilot.webp)

**Move**

![Move step 1, showing the new spot](/images/projects/yardpilot/screens/app-move-new-spot.webp)
![Move step 1, choosing another spot on the map](/images/projects/yardpilot/screens/app-move-choose-spot-on-map.webp)
![Choosing a row for the new spot](/images/projects/yardpilot/screens/app-move-choose-spot-on-map-pick-a-row.webp)
![Walking to the car before the move](/images/projects/yardpilot/screens/app-move-go-to-vehicle.webp)
![Walking to a car that is in an area, not a spot](/images/projects/yardpilot/screens/app-move-go-to-vehicle-in-an-area.webp)
![Car is not at its spot, with options to scan or report](/images/projects/yardpilot/screens/app-move-go-to-vehicle-not-at-spot.webp)
![Scanning a VIN to find the car nearby](/images/projects/yardpilot/screens/app-move-scan-nearby.webp)
![Scanned VIN belongs to a different car](/images/projects/yardpilot/screens/app-move-go-to-vehicle-not-this-car.webp)
![Driving the car to its new spot](/images/projects/yardpilot/screens/app-move-drive.webp)
![Arrived at the new spot](/images/projects/yardpilot/screens/app-move-drive-arrived.webp)
![New spot is taken, so the car cannot park](/images/projects/yardpilot/screens/app-move-drive-spot-taken.webp)
![Driving with no street to follow on the map](/images/projects/yardpilot/screens/app-move-drive-to-new-spot-no-street-to-follow.webp)
![Driving while the GPS signal is weak](/images/projects/yardpilot/screens/app-move-drive-weak-gps.webp)
![Driving with no connection](/images/projects/yardpilot/screens/app-move-drive-offline.webp)
![Driving the car to an area](/images/projects/yardpilot/screens/app-move-drive-to-an-area.webp)
![Arrived at the area](/images/projects/yardpilot/screens/app-move-drive-to-an-area-arrived.webp)
![Move finished](/images/projects/yardpilot/screens/app-move-done.webp)
![Move saved on the phone to sync later](/images/projects/yardpilot/screens/app-move-done-saved-offline.webp)

**Exit**

![Walking to the car that is leaving](/images/projects/yardpilot/screens/app-exit-go-to-vehicle.webp)
![Car that is leaving is not at its spot](/images/projects/yardpilot/screens/app-exit-not-at-spot.webp)
![Scan nearby found the car that is leaving](/images/projects/yardpilot/screens/app-exit-scan-nearby-found.webp)
![Confirming that the car is reported as not found](/images/projects/yardpilot/screens/app-exit-report-not-found-confirm.webp)
![Driving the car to the exit area](/images/projects/yardpilot/screens/app-exit-drive-to-exit-area.webp)
![Arrived at the exit area](/images/projects/yardpilot/screens/app-exit-drive-to-exit-area-arrived.webp)
![Exit finished](/images/projects/yardpilot/screens/app-exit-done.webp)
![Exit saved on the phone to sync later](/images/projects/yardpilot/screens/app-exit-done-saved-offline.webp)

**Vehicles**

![List of all vehicles in the yard](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Vehicle list while it loads](/images/projects/yardpilot/screens/app-vehicles-list-loading.webp)
![Vehicle list when no vehicle matches the filter](/images/projects/yardpilot/screens/app-vehicles-list-no-results.webp)
![Vehicle list with no connection](/images/projects/yardpilot/screens/app-vehicles-list-offline.webp)
![Vehicle detail with status and location](/images/projects/yardpilot/screens/app-vehicle-detail.webp)
![Vehicle detail while it loads](/images/projects/yardpilot/screens/app-vehicles-detail-loading.webp)
![Vehicle detail with no connection](/images/projects/yardpilot/screens/app-vehicles-detail-offline.webp)
![Changing the status of a vehicle](/images/projects/yardpilot/screens/app-vehicles-update-status.webp)

**Sync**

![Sync screen with changes already sent](/images/projects/yardpilot/screens/app-sync.webp)
![Sync screen while it loads](/images/projects/yardpilot/screens/app-sync-loading.webp)
![Sync screen downloading a new yard map](/images/projects/yardpilot/screens/app-sync-updating-map.webp)
![Sync screen with no connection](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Sync screen when sending changes fails](/images/projects/yardpilot/screens/app-sync-failed.webp)

**Profile and settings**

![Porter profile with account and links](/images/projects/yardpilot/screens/app-profile.webp)
![Profile while it loads](/images/projects/yardpilot/screens/app-profile-loading.webp)
![Asking to confirm signing out](/images/projects/yardpilot/screens/app-profile-sign-out-confirm.webp)
![Sign out warning about changes not yet synced](/images/projects/yardpilot/screens/app-profile-sign-out-pending-changes.webp)
![Asking whether the porter has the car, as the phone says they are far](/images/projects/yardpilot/screens/app-profile-dialog-far-from-the-car.webp)
![Settings list](/images/projects/yardpilot/screens/app-settings.webp)
![Notification settings](/images/projects/yardpilot/screens/app-settings-notifications.webp)
![Notification settings when they are off on the phone](/images/projects/yardpilot/screens/app-settings-notifications-off-on-the-phone.webp)
![Choosing the app language](/images/projects/yardpilot/screens/app-settings-language-sheet.webp)
![Choosing how to save the yard map offline](/images/projects/yardpilot/screens/app-settings-offline-yard-map-sheet.webp)
![Choosing when the map updates](/images/projects/yardpilot/screens/app-settings-map-updates-sheet.webp)
![Choosing feet or meters for distances](/images/projects/yardpilot/screens/app-settings-distance-units-sheet.webp)
![Choosing the map view the app opens with](/images/projects/yardpilot/screens/app-settings-default-map-view-sheet.webp)

**Help**

![Help center with common questions](/images/projects/yardpilot/screens/app-help-center.webp)
![Help center with one answer expanded](/images/projects/yardpilot/screens/app-help-center-answer-open.webp)
![Ways to contact support](/images/projects/yardpilot/screens/app-contact-support.webp)
![Form to send feedback](/images/projects/yardpilot/screens/app-send-feedback.webp)
![Feedback form when the porter is signed out](/images/projects/yardpilot/screens/app-send-feedback-signed-out.webp)
![Confirmation that feedback was sent](/images/projects/yardpilot/screens/app-feedback-sent.webp)
![Form to report a problem](/images/projects/yardpilot/screens/app-report-a-problem.webp)
![Problem report that could not be sent](/images/projects/yardpilot/screens/app-report-a-problem-error.webp)
![Problem report when the porter is signed out](/images/projects/yardpilot/screens/app-report-a-problem-signed-out.webp)
![Confirmation that the report was sent](/images/projects/yardpilot/screens/app-report-sent.webp)
![About YardPilot, with version and links](/images/projects/yardpilot/screens/app-about.webp)
![Terms of use text](/images/projects/yardpilot/screens/app-terms-of-use.webp)
![Privacy policy text](/images/projects/yardpilot/screens/app-privacy-policy.webp)
![Open source licenses, one package expanded](/images/projects/yardpilot/screens/app-open-source-licenses.webp)

</details>

## The office panel

The porters work one task at a time on a phone. The office needs the opposite view: the whole yard at once, and a place to turn what it sees into tasks. This section walks through that panel the way an office day goes.

### Who uses it

The panel is a **web app in Angular**, built for a desktop browser first, with tablet and phone layouts and a light and a dark theme. Porters do not sign in here, they use the phone app. Four office roles do:

| Role | What they can do |
|---|---|
| **Viewer** | Sees everything, changes nothing. |
| **Dispatcher** | Runs tasks, vehicles, alerts, the yard map and the porters. Security settings are read-only. |
| **Yard manager** | Everything the dispatcher does, plus the team and the security and sign-in settings. |
| **Admin** | Everything the manager does, across any yard through a yard switcher. Also creates office users and resets passwords. |

Everyone but the admin belongs to one yard. The panel hides what a role cannot use, and the server enforces the same rules.

### One day in the office, screen by screen

The sidebar has seven areas, plus Settings and Account, and each has one job. The day below follows them in order. In the carousel, use the **Desktop**, **Tablet** and **Phone** tabs to see the same screens at the three widths.

![Sign in: The sign-in page for yard managers and dispatchers](/images/projects/yardpilot/web/sign-in.webp)
![Office login with email, password or SSO (tablet)](/images/projects/yardpilot/web/tablet-sign-in.webp)
![Office login with email, password or SSO (phone width)](/images/projects/yardpilot/web/mobile-sign-in.webp)
![Sign in: Wrong password, with the error shown under the form](/images/projects/yardpilot/web/sign-in-error.webp)
![Sign in: No internet connection, so signing in is blocked](/images/projects/yardpilot/web/sign-in-offline.webp)
![Sign in: Account locked after too many attempts](/images/projects/yardpilot/web/sign-in-locked.webp)
![Sign in: Company SSO account not yet linked to YardPilot](/images/projects/yardpilot/web/sign-in-sso-not-linked.webp)
![Sign in: Handing over to the company SSO page](/images/projects/yardpilot/web/sign-in-sso-redirect.webp)
![Sign in: Password help request form](/images/projects/yardpilot/web/sign-in-forgot-password.webp)
![Sign in: Password help form opened over the offline sign-in](/images/projects/yardpilot/web/sign-in-forgot-password-fixed.webp)
![Sign in: Contact support form](/images/projects/yardpilot/web/sign-in-contact-support.webp)
![Sign in: Privacy policy shown over the sign-in page](/images/projects/yardpilot/web/sign-in-privacy-policy.webp)
![Session expired, sign in again to continue](/images/projects/yardpilot/web/session-expired.webp)
![Live yard map: Satellite map of the yard with zones, porters and tasks](/images/projects/yardpilot/web/overview.webp)
![Live yard map with occupancy totals (tablet)](/images/projects/yardpilot/web/tablet-overview.webp)
![Live yard map with occupancy totals (phone width)](/images/projects/yardpilot/web/mobile-overview.webp)
![Live yard map: Zoomed in on rows, plan drawing only](/images/projects/yardpilot/web/overview-zoomed-in-plan-view.webp)
![Live yard map: Zoomed in on rows over the satellite image](/images/projects/yardpilot/web/overview-zoomed-in.webp)
![Live yard map: A full zone opened with its rows, vehicles and tasks](/images/projects/yardpilot/web/zone-detail.webp)
![East Rows zone panel, row by row (tablet)](/images/projects/yardpilot/web/tablet-zone-detail.webp)
![East Rows zone panel, row by row (phone width)](/images/projects/yardpilot/web/mobile-zone-detail.webp)
![Live yard map: A spot with a parked car selected](/images/projects/yardpilot/web/overview-spot-detail-car-parked.webp)
![Live yard map: A free spot selected](/images/projects/yardpilot/web/overview-spot-detail-free-spot.webp)
![Live yard map: A blocked spot selected](/images/projects/yardpilot/web/overview-spot-detail-blocked.webp)
![Live yard map: The map fails to load, with a Try again button](/images/projects/yardpilot/web/overview-map-error.webp)
![Live yard map: Satellite imagery refused by the map key, with a notice](/images/projects/yardpilot/web/overview-map-notice.webp)
![Live yard map: Live updates paused while reconnecting to the server](/images/projects/yardpilot/web/overview-live-paused.webp)
![Live yard map: A brand new yard with nothing on the map yet](/images/projects/yardpilot/web/overview-empty-new-yard.webp)
![Live yard map: The map while it loads](/images/projects/yardpilot/web/overview-loading.webp)
![Dispatch board: Tasks in columns from pending to done, with porters on shift](/images/projects/yardpilot/web/dispatch-board.webp)
![Tasks laid out by status (tablet)](/images/projects/yardpilot/web/tablet-dispatch-board.webp)
![Tasks laid out by status (phone width)](/images/projects/yardpilot/web/mobile-dispatch-board.webp)
![Dispatch board: The same tasks as a table](/images/projects/yardpilot/web/dispatch-table.webp)
![Tasks listed by due time (tablet)](/images/projects/yardpilot/web/tablet-dispatch-table.webp)
![Tasks listed by due time (phone width)](/images/projects/yardpilot/web/mobile-dispatch-table.webp)
![Dispatch board: Vehicles in columns by stage, from expected to exit area](/images/projects/yardpilot/web/dispatch-board-vehicles-by-stage.webp)
![Dispatch board: Assigning three selected tasks to one porter](/images/projects/yardpilot/web/dispatch-board-bulk-assign.webp)
![Dispatch board: Assigning a task by dragging it onto a porter](/images/projects/yardpilot/web/dispatch-board-drag-to-assign.webp)
![Dispatch board: Creating a task from the board](/images/projects/yardpilot/web/new-task.webp)
![Form to create a task for a porter (tablet)](/images/projects/yardpilot/web/tablet-new-task.webp)
![Form to create a task for a porter (phone width)](/images/projects/yardpilot/web/mobile-new-task.webp)
![Dispatch board: Creating a task that sends a car to a specific spot](/images/projects/yardpilot/web/desktop-new-task-to-a-spot.webp)
![Dispatch board: Creating a task that sends a car to the workshop](/images/projects/yardpilot/web/desktop-new-task-to-workshop.webp)
![Dispatch board: Workshop task with the return spot picked on a map](/images/projects/yardpilot/web/desktop-new-task-to-workshop-map-shape.webp)
![Dispatch board: New task form with missing fields flagged](/images/projects/yardpilot/web/desktop-new-task-form-error.webp)
![Dispatch board: A task opened with its vehicle, route and history](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail.webp)
![Dispatch board: A task whose destination is a service area](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail-to-an-area.webp)
![Dispatch board: A task that YardPilot created by itself](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail-created-by-yardpilot.webp)
![Dispatch board: The board when there are no tasks](/images/projects/yardpilot/web/desktop-dispatch-board-empty.webp)
![Dispatch board: The board while it loads](/images/projects/yardpilot/web/desktop-dispatch-board-loading.webp)
![Dispatch board: The board when the server cannot be reached](/images/projects/yardpilot/web/desktop-dispatch-board-error.webp)
![Vehicle inventory: Every vehicle in the yard in one table](/images/projects/yardpilot/web/inventory.webp)
![Vehicles with status filters and search (tablet)](/images/projects/yardpilot/web/tablet-inventory.webp)
![Vehicles with status filters and search (phone width)](/images/projects/yardpilot/web/mobile-inventory.webp)
![Vehicle inventory: The table narrowed with filters](/images/projects/yardpilot/web/desktop-inventory-filtered.webp)
![Vehicle inventory: Three vehicles selected and the column picker open](/images/projects/yardpilot/web/desktop-inventory-bulk-and-columns.webp)
![Vehicle inventory: When no vehicle matches the filters](/images/projects/yardpilot/web/desktop-inventory-no-results.webp)
![Vehicle inventory: A new yard with no vehicles yet](/images/projects/yardpilot/web/desktop-inventory-empty-new-yard.webp)
![Vehicle inventory: The table while it loads](/images/projects/yardpilot/web/desktop-inventory-loading.webp)
![Vehicle inventory: The table when the server cannot be reached](/images/projects/yardpilot/web/desktop-inventory-error.webp)
![Vehicle inventory: A vehicle opened in a side panel](/images/projects/yardpilot/web/vehicle-panel.webp)
![Vehicle details: location, keys, photos, history (tablet)](/images/projects/yardpilot/web/tablet-vehicle-panel.webp)
![Vehicle details: location, keys, photos, history (phone width)](/images/projects/yardpilot/web/mobile-vehicle-panel.webp)
![Vehicle inventory: The vehicle side panel while it loads](/images/projects/yardpilot/web/desktop-vehicle-panel-loading.webp)
![Vehicle inventory: A vehicle with its check-in photos](/images/projects/yardpilot/web/desktop-vehicle-panel-photos.webp)
![Vehicle inventory: A photo opened full size](/images/projects/yardpilot/web/desktop-inventory-photo-viewer.webp)
![Vehicle inventory: A vehicle currently in the workshop](/images/projects/yardpilot/web/desktop-vehicle-panel-in-workshop.webp)
![Vehicle inventory: A vehicle already sold](/images/projects/yardpilot/web/desktop-vehicle-panel-sold.webp)
![Vehicle inventory: Form to add a vehicle](/images/projects/yardpilot/web/desktop-inventory-add-vehicle.webp)
![Vehicle inventory: Add form before the VIN is looked up](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-vin-not-looked-up.webp)
![Vehicle inventory: Add form warning that the VIN is already in the yard](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-vin-in-yard.webp)
![Vehicle inventory: Add form with missing fields flagged](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-form-error.webp)
![Vehicle inventory: Confirmation that a vehicle was added](/images/projects/yardpilot/web/desktop-inventory-vehicle-added.webp)
![Vehicle inventory: The new vehicle counted in the list, with a toast to view it](/images/projects/yardpilot/web/desktop-inventory-vehicle-added-fixed.webp)
![Vehicle inventory: Form to edit a vehicle](/images/projects/yardpilot/web/desktop-inventory-edit-vehicle.webp)
![Vehicle inventory: Edit form with invalid fields flagged](/images/projects/yardpilot/web/desktop-inventory-edit-vehicle-form-error.webp)
![Vehicle inventory: Asking to confirm before removing a vehicle](/images/projects/yardpilot/web/desktop-inventory-remove-vehicle.webp)
![Open alerts grouped by field reports, overdue tasks, sync and yard](/images/projects/yardpilot/web/alerts.webp)
![Overdue task with porter, route and timeline (tablet)](/images/projects/yardpilot/web/tablet-alerts.webp)
![Overdue task with porter, route and timeline (phone width)](/images/projects/yardpilot/web/mobile-alerts.webp)
![Alerts: A phone with changes waiting to sync](/images/projects/yardpilot/web/desktop-alerts-sync.webp)
![Alerts: A phone whose sync failed](/images/projects/yardpilot/web/desktop-alerts-sync-failed.webp)
![Alerts: An overdue task and who has it](/images/projects/yardpilot/web/desktop-alerts-overdue-task.webp)
![Alerts: A scan of a VIN that is already in the yard](/images/projects/yardpilot/web/desktop-alerts-vin-already-in-yard.webp)
![Alerts: Recording where a missing car was found](/images/projects/yardpilot/web/desktop-alerts-mark-as-found.webp)
![Alerts: When there is nothing to decide](/images/projects/yardpilot/web/desktop-alerts-empty.webp)
![Alerts: The list while it loads](/images/projects/yardpilot/web/desktop-alerts-loading.webp)
![Alerts: The list when the server cannot be reached](/images/projects/yardpilot/web/desktop-alerts-error.webp)
![Insights: How the yard is doing today](/images/projects/yardpilot/web/insights.webp)
![Yard, task and porter figures for the day (tablet)](/images/projects/yardpilot/web/tablet-insights.webp)
![Yard, task and porter figures for the day (phone width)](/images/projects/yardpilot/web/mobile-insights.webp)
![Insights: Each porter's tasks, on-time rate and offline time](/images/projects/yardpilot/web/desktop-insights-porters.webp)
![Insights: How tasks are going and how long they take](/images/projects/yardpilot/web/desktop-insights-tasks.webp)
![Insights: When there is no data yet](/images/projects/yardpilot/web/desktop-insights-empty.webp)
![Insights: The numbers while they load](/images/projects/yardpilot/web/desktop-insights-loading.webp)
![Insights: The numbers when the server cannot be reached](/images/projects/yardpilot/web/desktop-insights-error.webp)
![Yard map editor: Drawing the yard from above on a satellite image](/images/projects/yardpilot/web/map-editor.webp)
![Layers, drawing tools and zone details (tablet)](/images/projects/yardpilot/web/tablet-map-editor.webp)
![Notice to open the editor on a larger screen (phone width)](/images/projects/yardpilot/web/mobile-map-editor.webp)
![Yard map editor: A yard with nothing drawn yet](/images/projects/yardpilot/web/desktop-map-editor-empty-yard.webp)
![Yard map editor: The editor while it loads](/images/projects/yardpilot/web/desktop-map-editor-loading.webp)
![Yard map editor: Zoomed far out, spots shown as outlines](/images/projects/yardpilot/web/desktop-map-editor-zoom-levels.webp)
![Yard map editor: Zones coloured by how full they are](/images/projects/yardpilot/web/desktop-map-editor-occupancy.webp)
![Yard map editor: Presets and the layers list on the left](/images/projects/yardpilot/web/desktop-map-editor-presets-and-layers.webp)
![Yard map editor: Searching the layers list](/images/projects/yardpilot/web/desktop-map-editor-layers-search.webp)
![Yard map editor: Plan drawing with the satellite image hidden](/images/projects/yardpilot/web/desktop-map-editor-plan-view.webp)
![Yard map editor: Explaining a parking zone versus a service area](/images/projects/yardpilot/web/desktop-map-editor-zone-or-area-popover.webp)
![Yard map editor: Outlining a new parking zone on the map](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-zone.webp)
![Yard map editor: A new zone with its rows typed in, spot by spot](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-zone-rows.webp)
![Yard map editor: Painting a zone's spots on a grid](/images/projects/yardpilot/web/desktop-map-editor-zone-grid.webp)
![Yard map editor: A zone just outlined, waiting for its first street](/images/projects/yardpilot/web/desktop-map-editor-zone-drawn.webp)
![Yard map editor: Zone spots set by rows and columns](/images/projects/yardpilot/web/desktop-map-editor-rows-and-columns.webp)
![Yard map editor: Choosing how to fill an empty zone](/images/projects/yardpilot/web/desktop-map-editor-fill-this-zone.webp)
![Yard map editor: Filling a zone with rows of spots in one go](/images/projects/yardpilot/web/desktop-map-editor-block-fill.webp)
![Yard map editor: Picking a ready-made spot layout](/images/projects/yardpilot/web/desktop-map-editor-block-fill-use-preset.webp)
![Yard map editor: Fill preview that removes spots in the way](/images/projects/yardpilot/web/desktop-map-editor-block-fill-spots-in-the-way.webp)
![Yard map editor: Turning the filled rows with the round handle](/images/projects/yardpilot/web/desktop-map-editor-block-fill-rotate-handle.webp)
![Yard map editor: A new zone's rows listed with spot counts](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-rows-tab.webp)
![Yard map editor: Typing exact lengths and picking units](/images/projects/yardpilot/web/desktop-map-editor-precision.webp)
![Yard map editor: Changing the angle of the parked cars](/images/projects/yardpilot/web/desktop-map-editor-change-the-angle.webp)
![Yard map editor: A row following a curved street](/images/projects/yardpilot/web/desktop-map-editor-curved-street.webp)
![Yard map editor: A row copied to the other side of the street](/images/projects/yardpilot/web/desktop-map-editor-row-mirrored.webp)
![Yard map editor: Dragging out a row along a street](/images/projects/yardpilot/web/desktop-map-editor-dragging-a-row.webp)
![Yard map editor: Drawing a street across the yard](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-street.webp)
![Yard map editor: A street placed on the map](/images/projects/yardpilot/web/desktop-map-editor-street-placed.webp)
![Yard map editor: Outlining a new service area](/images/projects/yardpilot/web/desktop-map-editor-drawing-an-area.webp)
![Yard map editor: Picking the kind of a service area](/images/projects/yardpilot/web/desktop-map-editor-service-area-pick-a-kind.webp)
![Yard map editor: Creating a new kind of service area](/images/projects/yardpilot/web/desktop-map-editor-service-area-new-kind.webp)
![Yard map editor: Editing a kind of service area](/images/projects/yardpilot/web/desktop-map-editor-service-area-edit-kind.webp)
![Yard map editor: Confirming the removal of a service area kind](/images/projects/yardpilot/web/desktop-map-editor-service-area-delete-kind.webp)
![Yard map editor: Two car wash bays shown with their own icon](/images/projects/yardpilot/web/desktop-map-editor-service-area-custom-kind.webp)
![Yard map editor: Obstacle, gate and no-parking tools](/images/projects/yardpilot/web/desktop-map-editor-obstacles-and-no-parking.webp)
![Yard map editor: Choosing the type and shape of an obstacle](/images/projects/yardpilot/web/desktop-map-editor-add-obstacle.webp)
![Yard map editor: An obstacle placed on the map](/images/projects/yardpilot/web/desktop-map-editor-obstacle-placed.webp)
![Yard map editor: Adding a gate](/images/projects/yardpilot/web/desktop-map-editor-add-gate.webp)
![Yard map editor: Marking a no-parking strip](/images/projects/yardpilot/web/desktop-map-editor-add-no-parking.webp)
![Yard map editor: A zone's name and code in the side panel](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code.webp)
![Yard map editor: Zone code already used by another zone](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-in-use.webp)
![Yard map editor: Zone code taken, so another one is used](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-taken.webp)
![Yard map editor: Zone code already used by East Rows](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-rejected.webp)
![Yard map editor: Asking whether to rename the zone codes too](/images/projects/yardpilot/web/desktop-map-editor-rename-the-zone.webp)
![Yard map editor: Selecting several features with a drag box](/images/projects/yardpilot/web/desktop-map-editor-box-select.webp)
![Yard map editor: Several features selected at once](/images/projects/yardpilot/web/desktop-map-editor-several-selected.webp)
![Yard map editor: Choosing among overlapping features under the click](/images/projects/yardpilot/web/desktop-map-editor-overlap-chooser.webp)
![Yard map editor: A tool that waits for a street to exist first](/images/projects/yardpilot/web/desktop-map-editor-tool-blocked.webp)
![Yard map editor: The editor's keyboard shortcuts](/images/projects/yardpilot/web/desktop-map-editor-keyboard-shortcuts.webp)
![Yard map editor: A problem found before publishing](/images/projects/yardpilot/web/desktop-map-editor-validation-error.webp)
![Yard map editor: Duplicate spot numbers and zone codes block publishing](/images/projects/yardpilot/web/desktop-map-editor-validation-error-spot-numbers.webp)
![Yard map editor: Reviewing changes before publishing the map](/images/projects/yardpilot/web/desktop-map-editor-publish.webp)
![Yard map editor: The new map version published to porters](/images/projects/yardpilot/web/desktop-map-editor-published.webp)
![Yard map editor: Asking to confirm before throwing the draft away](/images/projects/yardpilot/web/desktop-map-editor-discard-the-draft.webp)
![The yard's porters in a list](/images/projects/yardpilot/web/porters.webp)
![Porter list with online status and last sync (tablet)](/images/projects/yardpilot/web/tablet-porters.webp)
![Porter list with online status and last sync (phone width)](/images/projects/yardpilot/web/mobile-porters.webp)
![Porters: One porter opened with their activity](/images/projects/yardpilot/web/desktop-porters-porter-detail.webp)
![Porters: Form to add a porter](/images/projects/yardpilot/web/desktop-porters-add-porter.webp)
![Porters: Add form with invalid fields flagged](/images/projects/yardpilot/web/desktop-porters-add-porter-error.webp)
![Porters: Confirmation that a porter was added](/images/projects/yardpilot/web/desktop-porters-porter-added.webp)
![Porters: Form to edit a porter](/images/projects/yardpilot/web/desktop-porters-edit-porter.webp)
![Porters: Asking to confirm before removing a porter](/images/projects/yardpilot/web/desktop-porters-remove-porter.webp)
![Porters: Confirmation that a porter was removed](/images/projects/yardpilot/web/desktop-porters-porter-removed.webp)
![The list when the yard has no porters](/images/projects/yardpilot/web/desktop-porters-empty.webp)
![Porters: The list while it loads](/images/projects/yardpilot/web/desktop-porters-loading.webp)
![Porters: The list when the server cannot be reached](/images/projects/yardpilot/web/desktop-porters-error.webp)
![Office settings: The yard's name, address and basic details](/images/projects/yardpilot/web/settings-yard.webp)
![Yard name, time zone, gates and units (tablet)](/images/projects/yardpilot/web/tablet-settings-yard.webp)
![Yard name, time zone, gates and units (phone width)](/images/projects/yardpilot/web/mobile-settings-yard.webp)
![Office settings: Yard details saved](/images/projects/yardpilot/web/desktop-settings-yard-saved.webp)
![Office settings: Yard form with invalid fields flagged](/images/projects/yardpilot/web/desktop-settings-yard-form-error.webp)
![Office settings: Due times, porter assignment and when alerts fire](/images/projects/yardpilot/web/desktop-settings-tasks-and-alerts.webp)
![Office settings: Choosing which notifications to receive](/images/projects/yardpilot/web/desktop-settings-notifications.webp)
![Office settings: Password, sign-in and security options](/images/projects/yardpilot/web/desktop-settings-security-and-sign-in.webp)
![Office settings: The office team and their roles](/images/projects/yardpilot/web/desktop-settings-team.webp)
![Office settings: Editing a team member's role](/images/projects/yardpilot/web/desktop-settings-team-edit-person.webp)
![Office settings: Asking to confirm before removing a team member](/images/projects/yardpilot/web/desktop-settings-team-remove-person.webp)
![Office settings: Confirmation that a team member was removed](/images/projects/yardpilot/web/desktop-settings-team-person-removed.webp)
![Office settings: Team tab closed to anyone but yard managers](/images/projects/yardpilot/web/desktop-settings-team-no-permission.webp)
![Office settings: Settings while they load](/images/projects/yardpilot/web/desktop-settings-loading.webp)
![Notifications and menus: Switching between the company's yards](/images/projects/yardpilot/web/desktop-yard-switcher.webp)
![Notifications and menus: The menu under the user's name](/images/projects/yardpilot/web/desktop-profile-menu.webp)
![Notifications and menus: The notifications panel opened from the bell](/images/projects/yardpilot/web/desktop-notifications-panel.webp)
![Notifications and menus: The notifications panel when it is empty](/images/projects/yardpilot/web/desktop-notifications-panel-empty.webp)
![Notifications and menus: The notifications panel while it loads](/images/projects/yardpilot/web/desktop-notifications-panel-loading.webp)
![Notifications and menus: The notifications panel when the server cannot be reached](/images/projects/yardpilot/web/desktop-notifications-panel-error.webp)
![Error and status pages: Page not found, with links to sign in or go back](/images/projects/yardpilot/web/desktop-system-404.webp)
![Error and status pages: Page not found, shown on its own without the menu](/images/projects/yardpilot/web/desktop-system-404-no-navigation.webp)
![Error and status pages: Page closed to the user's role](/images/projects/yardpilot/web/desktop-system-403.webp)
![Error and status pages: The server failed while loading a page](/images/projects/yardpilot/web/desktop-system-500.webp)
![Error and status pages: The panel down for scheduled maintenance](/images/projects/yardpilot/web/desktop-system-maintenance.webp)
![Error and status pages: The panel with no internet connection](/images/projects/yardpilot/web/desktop-system-offline.webp)
![Account and search: The user's own profile](/images/projects/yardpilot/web/desktop-account-my-profile.webp)
![Account and search: Help and support options](/images/projects/yardpilot/web/desktop-account-help-and-support.webp)
![Account and search: Asking to confirm before signing out](/images/projects/yardpilot/web/desktop-account-sign-out.webp)
![Account and search: The search box opened, ready to type](/images/projects/yardpilot/web/desktop-search.webp)
![Account and search: Search finding vehicles, tasks and places](/images/projects/yardpilot/web/desktop-search-several-results.webp)
![Account and search: Search while it looks](/images/projects/yardpilot/web/desktop-search-loading.webp)
![Account and search: Search when nothing matches](/images/projects/yardpilot/web/desktop-search-no-results.webp)
![Account and search: The panel's keyboard shortcuts](/images/projects/yardpilot/web/desktop-account-keyboard-shortcuts.webp)

**See the yard.** The day starts on the overview, a live map: satellite imagery with the yard plan drawn over it. Zones are coloured by how full they are, porters move as markers, and task destinations and exit areas are marked. Clicking a zone opens its rows, free spots and latest vehicles. The office decides nothing here, it reads the yard. Porter positions arrive in batches, so each marker shows a last known position with its time, and a "Live" chip says whether updates are flowing.

**Decide who does what.** The dispatch board is where work is handed out. Tasks show as a board (Pending, Assigned, In progress, Done), a table, or vehicles by stage. A "Porters on shift" column lets the office assign a task by dropping its card on a porter. Tasks can go to a spot, an exit area, the workshop or the auction, and can be assigned in bulk, reassigned or cancelled. Two rules show on screen: a porter holds at most five open tasks, and tasks are not sent to offline porters unless a setting allows it.

**Find a vehicle.** The inventory lists every vehicle with a status chip, filters, a column chooser, CSV export and bulk status change. A vehicle is added by typing its 17-character VIN, which pre-fills the form, and the same VIN cannot be in the yard twice. Opening a vehicle shows its location, keys, check-in photos, movement history and tasks, with the actions "Create move task" and "Send to exit area".

**Handle what went wrong.** Alerts hold the decisions: a car not found, a VIN already in the yard, an overdue task, an offline phone with changes waiting, a zone almost full. Each alert has a small map and a timeline, and the dispatcher can ask a porter to check, mark the car as found, or resolve it.

**Read the numbers.** Insights keeps the numbers apart from the map. Three tabs (Yard, Tasks, Porters), three ranges (today, 7 days, 30 days) and a zone filter show check-ins by hour, tasks finished on time versus late, occupancy by zone and days on the lot.

**Redraw the map.** When the yard changes, the editor draws it as **versions**. Zones, rows, spots, streets, gates, obstacles, no-parking areas, service areas and exit areas are edited on a draft, with snapping, block fill, undo and redo. The draft is saved automatically and compared with the published version. Publishing is blocked while the plan has errors, such as overlapping zones. A published version never changes, so a task started on one version can finish on it. The editor is for desktop and landscape tablet only.

```mermaid
flowchart LR
  E["Edit a draft"] --> A["Autosave"]
  A --> D["Compare with the published version"]
  D --> V{"Plan valid?"}
  V -->|"no: fix errors"| E
  V -->|"yes"| P["Publish a new version"]
  P --> F["Phones download it"]
```

Notice that phones keep the old version until the new one is published.

**Manage the team.** The porters page is the roster: status, current task, last sync and the changes still waiting on each phone. The office can add, edit and remove porters and reset a password. Settings has five pages (yard, tasks and alerts, notifications, team, security), and the last two are limited to the yard manager and the admin. Search, notifications and the profile menu open from the top bar.

### Three widths, two themes

| | Desktop (from 1280 px) | Tablet (768 to 1279) | Phone (up to 767) |
|---|---|---|---|
| Navigation | Sidebar, always open | Icon rail | Top bar with menu, search and bell |
| Detail panels | Side panel next to the content | Opens over the content | Full-screen page with a back button |
| Tables | Full grid | Fewer columns | Cards |
| Map editor | Full editor | Landscape only | Read-only map and a notice |

Everything is designed in a **light and a dark theme** with the same layout. The carousel shows the dark version when the blog is in dark mode.

### What runs today

The panel is **built**: every area has a page, in three widths and two themes. By default it runs on **sample data**, where any password signs in and changes are forgotten on reload. It can be pointed at the real backend, but it has **not been run against that backend as a whole**, and some services answer with seeded or simplified data (occupancy, insights, notifications). Only field reports create real alerts, and the other alert types are seeded. Photo upload and single sign-on are simulated, and the real backend has no live publisher yet, so live updates only play back recorded events in sample mode. The panel is covered by about 1,900 automated unit tests, plus browser tests that open every area at three widths and check that nothing overlaps or is cut off.

The panel is built against one written API contract, which also feeds the sample data.

```mermaid
flowchart LR
  C["API contract (one file)"] --> G["Generated client for the panel"]
  C --> M["Sample data"]
  C --> B["Backend interfaces"]
  G --> P["Office panel screens"]
  M -->|"default mode"| P
  P -->|"backend mode"| R["Real backend"]
  CI["Automated check"] -->|"fails if the client differs"| G
```

Notice that the same screens run on sample data or on the real backend, and that the build fails if the client drifts from the contract. That contract is where the next section starts.

## Behind the scenes: backend, data and status

This part opens the hood. It shows what the server does, what it stores and, most useful of all, how much of it is real today.

The short version: the server and its databases exist and answer every question the contract describes, but the phone app and the office panel are not yet wired to them end to end.

### The backend: five small services behind one door

The app and the panel talk to a single entry point, and it forwards each request to the service that owns the answer.

| Service | What it is responsible for |
|---|---|
| **Identity** | Who you are: accounts, sign-in (password, Employee ID, simulated company sign-in), sessions, profile and preferences, the office team, support and legal texts |
| **Yard** | The shape of the yard: published map versions, the map editor (draft, check, compare, publish) and the yard's settings |
| **Operations** | The daily work: vehicles, check-in, spots and occupancy, tasks, alerts, porters, devices, and the changes the phones send in |
| **Notify** | The office user's notifications and the live channel that pushes updates to an open panel |
| **Insights** | The three analytics tabs (yard, tasks, porters) and the CSV export |

```mermaid
flowchart LR
  App["Phone app"] --> N["Single entry point"]
  Web["Office panel"] --> N
  N --> ID["Identity"]
  N --> YD["Yard"]
  N --> OP["Operations"]
  N --> NT["Notify"]
  N --> IN["Insights"]
  ID --> D1[("Identity data")]
  YD --> D2[("Yard data")]
  OP --> D3[("Operations data, with map shapes")]
  NT --> D4[("Notify data")]
  IN --> D5[("Insights data")]
  YD -. "public key" .-> ID
  OP -. "public key" .-> ID
  OP -.-> MQ["Message broker, planned"]
  OP -.-> S3["Photo storage, planned"]
```

Each service has its own data, and the solid lines are what runs today. The only call between services is the dashed one to Identity, where the others fetch the public key that checks sign-in tokens. The other two dashed lines are planned.

I split the services by who owns which facts, and no service may read another's data.

The one exception to a clean split is Operations: everything a phone's batch of changes touches (vehicles, tasks, alerts, spots) lives together, so the batch can be saved as one unit.

The split has a cost. For a single yard it is debatable: five programs to run on a laptop, copies of shared facts that can drift apart (Operations keeps its own copy of the map), and glue between services that is not built yet. One service with five modules would have been simpler.

#### Three jobs, as the backend sees them

The first is a porter's phone sending what it did while offline. Each change carries its own identifier, so a repeat gets the first answer back instead of being applied twice, and a change ends as applied, applied with an alert, or failed.

```mermaid
sequenceDiagram
  participant P as Phone app
  participant O as Operations
  participant D as Operations data
  P->>O: Send my changes (for example 2)
  O->>O: Check who is asking
  loop each change
    O->>D: Have I seen this change before?
    alt already applied
      D-->>O: Earlier result
    else new
      O->>D: Update vehicle, task, history, alert
      O->>D: Remember the result
    end
  end
  O-->>P: One result per change: applied, applied with alert, or failed
```

The second is a dispatcher creating a task and assigning it. The vehicle must exist and have no open task, and a porter who is offline or already has 5 open tasks is refused. Assigning "the nearest porter" actually picks the least loaded one.

```mermaid
sequenceDiagram
  participant W as Dispatcher (panel)
  participant O as Operations
  participant D as Operations data
  W->>O: Create a task for a vehicle
  O->>D: Does the vehicle exist, with no open task?
  O->>O: Choose destination, check the porter
  O->>D: Save the task, update the vehicle
  O-->>W: Task created (pending or assigned)
  W->>O: Assign automatically
  O->>D: Who is online or idle?
  O->>O: Pick the porter with the fewest open tasks
  O->>D: Save assignee and status
  O-->>W: Task assigned, or refused if no porter is available
```

The third is a manager publishing a new map. The draft is checked twice, a draft based on an old version is refused, and publishing is one all-or-nothing step: the new version, its rollout record and an event for later are saved together, then the draft is deleted. Nobody reads that event yet, so phones are not told.

```mermaid
sequenceDiagram
  participant W as Manager (panel)
  participant Y as Yard
  participant D as Yard data
  W->>Y: Check my draft
  Y->>D: Overlaps and containment (map shapes)
  Y-->>W: Valid, or a list of problems
  W->>Y: Publish (based on version 214)
  Y->>Y: Check again, refuse if the base is old
  Note over Y,D: one all-or-nothing step
  Y->>D: New version, rollout, event "map published"
  Y->>D: Remove the draft
  Y-->>W: Version 215 published
```

### The contract comes first

Before any code, I wrote **one API contract** that describes everything the app and the panel can ask the server: **124 operations**, each with its inputs, answers, errors and who may call it. It covers sign-in, the yard and its map, vehicles and tasks, sync from the phone, notifications with a live channel of 17 event kinds, and the analytics tabs. It also records which operations belong to the panel only (90), to the app only (13) and to both (21), and which office roles may use each one.

Everything else comes from that file. The app and the panel were built against **sample data** generated from it: one scenario, a yard in Orlando on one December afternoon, with a map, vehicles, porters, tasks and alerts that agree with each other. The server's interfaces are generated from the same file.

Because the three parts share one file, a change to the contract breaks the build of whoever has not caught up, instead of surfacing as a bug in production. That gives three things:

- **A working demo before a server existed.** The app and the panel ran fully on the sample scenario.
- **Valid samples.** Every sample answer is checked against the contract and against the other answers (the same zone shows the same figures everywhere).
- **A server that cannot drift quietly.** Routing to the five services is generated from the contract, and the pipeline fails if the committed copy differs.

The contract is still a proposal. A running list of what the panel needed and the contract does not give yet has about thirty items, mostly map details, settings and a few missing fields.

```mermaid
flowchart LR
  C["The API contract"] --> B["Sample-data builder"]
  B --> M["Sample answers: 124 operations"]
  M --> V["Validator"]
  C --> V
  M --> A["Phone app: fake data sources"]
  M --> W["Panel: development stand-in server"]
  C --> N["Panel: generated types"]
  C --> K["Server: generated interfaces"]
  K --> S["The five services"]
```

The contract is the only hand-written source: the sample answers, the panel's types and the server's interfaces are derived from it, and the validator checks the samples against it.

### The data: one database per service

The system keeps a small set of things: yards, zones, spots, vehicles, porters, tasks, alerts and devices. Around them sit the map versions a yard publishes (phones download the current one) and the sync changes phones send, each stored with its result so a repeat is recognised.

```mermaid
erDiagram
    YARD ||--o{ ZONE : has
    ZONE ||--o{ SPOT : "is divided into"
    YARD ||--o{ VEHICLE : holds
    YARD ||--o{ PORTER : employs
    VEHICLE ||--o{ TASK : "is moved by"
    PORTER ||--o{ TASK : "is assigned"
    VEHICLE ||--o{ ALERT : "is the subject of"
    PORTER ||--o{ DEVICE : carries
```

A yard has zones, a zone has spots, and a vehicle sits in a spot. A task moves one vehicle and belongs to one porter. An alert says something is wrong with a vehicle or a task, and a device is the phone a porter carries.

Each service has its own database and its own login, and the database server refuses a connection to any other service's database. A foreign key never crosses databases, so a few facts are copied and linked by agreement instead (Operations keeps its own yard record).

A vehicle's place on the map is stored as real map shapes: each zone and each spot is a polygon in real-world coordinates, with a center point. That is why one record can be drawn on the satellite map and also answer "which spot is this".

The database itself refuses a few things: a VIN twice in one yard, an email or Employee ID used twice, a second map draft for one yard.

#### The model, service by service

One diagram per service, with the columns that explain the model.

**Identity.** Accounts, office users or porters, tied to the yards they may open. Sessions keep only a hash of the token.

```mermaid
erDiagram
    yard ||--o{ account : "current yard"
    account ||--o{ account_yard : "may open"
    yard ||--o{ account_yard : "opened by"
    account ||--o{ account_legal : accepted
    legal ||--o{ account_legal : is
    account ||--o{ refresh_session : has
    account ||--o{ sign_in_entry : "tried to sign in"
    yard ||--|| security_settings : has
    account ||--o{ support_request : asked
    account {
        text kind "office or porter"
        text email "unique, ignoring case"
        text employee_id "unique per yard"
        text role "5 values"
        text status "active, invited, deactivated"
        timestamptz locked_until
    }
    refresh_session {
        timestamptz expires_at
        boolean revoked
    }
    security_settings {
        int session_hours "1 to 720"
        int lockout_attempts "1 to 20"
        int lockout_minutes "1 to 1440"
    }
```

**Yard.** Published map versions, how many phones have updated to each, and at most one draft.

```mermaid
erDiagram
    yard ||--o{ map_package : "published packages"
    yard ||--o{ map_version : history
    yard ||--o{ map_rollout : rollouts
    yard ||--o| map_draft : "at most one"
    yard ||--|| settings_yard : has
    yard ||--|| settings_tasks_alerts : has
    yard {
        text name
        text time_zone
        int current_map_version "at least 1"
    }
    map_package {
        int map_version "unique per yard"
        int base_version
    }
    map_rollout {
        int phones_total
        int phones_updated
    }
    settings_tasks_alerts {
        int max_open_tasks_per_porter "at least 1"
    }
```

**Operations.** The daily work, and the only place that stores map shapes. The history tables (damages, task activity, alert timeline) mean nothing is overwritten without a trace.

```mermaid
erDiagram
    yard ||--o{ zone : has
    zone ||--o{ spot : has
    yard ||--o{ vehicle : holds
    yard ||--o{ porter : employs
    vehicle ||--o{ task : "is moved by"
    porter ||--o{ task : "is assigned"
    vehicle ||--o{ alert : "is about"
    task ||--o{ alert : "is about"
    porter ||--o{ device : carries
    vehicle ||--o{ vehicle_damage : has
    vehicle ||--o{ history_entry : has
    task ||--o{ task_activity : has
    alert ||--o{ alert_timeline : has
    zone {
        text letter "unique per yard"
        text code "unique per yard"
        geometry shape "polygon on the map"
    }
    spot {
        int row_number
        int number "unique per zone"
        geometry shape "polygon on the map"
        geometry center "point on the map"
    }
    vehicle {
        text vin "unique per yard unless removed"
        text status "14 values"
        timestamptz checked_in_at
    }
    task {
        text code "unique"
        text status "5 values"
        timestamptz due_at
        boolean overdue
    }
    alert {
        text type "7 values"
        text alert_group "4 values"
        text status "open or resolved"
    }
```

**Notify and Insights.** The smallest two: notifications per recipient, and one stored set of numbers per analytics tab.

```mermaid
erDiagram
    recipient ||--o{ notification : receives
    yard ||--o| insights_yard : tab
    yard ||--o| insights_tasks : tab
    yard ||--o| insights_porters : tab
    notification {
        text event
        boolean read
        timestamptz at
    }
```

#### How the databases are set up

```mermaid
flowchart TB
  INIT["Setup script, run once"] -->|"creates five databases and logins"| PG
  subgraph PG["One PostgreSQL server with PostGIS"]
    DI[("identity")]
    DY[("yard")]
    DO[("operations")]
    DN[("notify")]
    DX[("insights")]
  end
  MIG["Versioned migrations"] -->|"applied when a service starts"| PG
  CHK["Database checker"] -->|"names, no edits to old migrations, applies to a fresh server"| MIG
```

Migrations are the only way the structure changes, and one that already ran is never edited: a change is a new one. Every database also has two outbox tables for events, though nothing reads them yet.

### What is real today

This table is the one place that says what is working, what runs on sample data, what is only designed and what is planned.

| Part | Working | Sample data | Designed only | Planned |
|---|---|---|---|---|
| **Phone app** | Check-in, tasks, the Move flow, map, a local queue of changes, VIN scan and check-digit rules on the device | Every data source is a fake over the sample files; the sync sender is a stub; porter sign-in accepts any ID | Token refresh, any call to the backend, task delivery | Real backend calls, push for new tasks |
| **Office panel** | Against the real services: sign-in, inventory, task board, alerts, settings, team, map editor, help desk | By default it runs on the sample scenario; the live channel replays a recorded sequence | A place for support requests to land | Token refresh, deploy path |
| **Backend** | All 124 operations over real databases; password sign-in with lockout; roles from the contract; PostGIS spot queries | Occupancy, overview, insights, notifications and most alerts are seeded; company sign-in is simulated; photo upload returns a made-up address | Rules or timers for late, offline and full-zone alerts | Push, a live publisher, object storage, a second yard |
| **Database** | Five databases, versioned migrations, outbox tables | Seeded from the sample scenario | | A relay that reads the outbox |
| **Landing page** | Nothing is built | | The full page and product pages | Build and publish |
| **CI** | Pipelines for app, panel, backend and database on every pull request, and an Android release | | | |

Four details that matter:

- **Alerts.** Only field reports from the phone create alerts (car not found, found elsewhere, spot taken, VIN already in the yard). Overdue tasks, offline phones and full zones appear only as seeded rows.
- **Sync.** A batch of changes from the phone is not saved as one unit, and the rule "the phone wins once the porter touched a record" is decided but not implemented on the server.
- **VIN tag.** The backend returns a simple label with the code and the VIN as text. The QR code and barcode are only in the design.
- **Wiring.** The parts are **not connected end to end**: a change on the phone does not reach the panel, a task does not reach a phone, and a map publish does not reach the phones.

So the strongest demo today is the panel against the real services. The phone on the sample scenario and the server alone with its tests also stand on their own.

### Quality

- **Backend:** 77 integration tests run against a real PostGIS in a container, not an in-memory stand-in.
- **App and panel:** about 1,600 and 1,900 automated tests. The panel also has browser tests that look for overlapping elements and clipped text at desktop, tablet and phone widths.
- **No test crosses two parts.** A phone payload is never sent to the real server in a test, and that is the missing proof.
- **Scripts guard the rules.** Pipelines run on every pull request, check that generated files match the contract and apply every migration to a fresh database. Architecture rules (no screen imports in the app's domain, no panel feature importing another, no edits to a migration that ran) are checked by script, because people forget and a script does not.

```mermaid
flowchart LR
  PR["Pull request"] --> M["App checks"]
  PR --> W["Panel checks"]
  PR --> E["Panel browser tests"]
  PR --> B["Backend checks"]
  PR --> D["Database checks"]
  M --> C["Comment workflows"]
  W --> C
  B --> C
  D --> C
  C --> S["One summary comment on the pull request"]
  H["Push to the release branches"] --> R["Release pipeline"]
  R --> A["Android APK"]
  A --> G["GitHub release"]
```

The pull request comment is posted by a separate step, so the code of a pull request never gets write access.

### What comes next

The next steps are ordered by integration value, not by screen:

1. A contract test that sends the phone's real payloads to the contract, so the two sides stop disagreeing on ids and shapes.
2. One real slice end to end: a vehicle checked in on the phone appears in the panel's inventory.
3. Token refresh in both clients.
4. Safe sync: each change saved on its own terms, and the conflict rule implemented.
5. Services that publish live events, so the panel updates from real actions.
6. Tasks that reach phones, by polling first and push later.
7. Fix the copies that drifted between services.
8. Security and deploy readiness: a cookie session for the panel, images, a cloud target.

```mermaid
flowchart TD
  A["1 Contract test of the phone's payloads"] --> B["2 One real slice: check-in to inventory row"]
  B --> C["3 Token refresh in both clients"]
  C --> D["4 Safe sync: each change saved on its own terms"]
  D --> E["5 Services publish live events"]
  E --> F["6 Tasks reach phones: polling, then push"]
  F --> G["7 Fix the copies that drifted between services"]
  G --> H["8 Security and deploy readiness"]
```

Further out: a message broker for events between services (left out on purpose, since for one yard a direct call is enough), object storage for photos, push through the phone platforms, the real VIN decode, observability, and a second yard.

The landing page, today only designed, is a separate piece of work.
