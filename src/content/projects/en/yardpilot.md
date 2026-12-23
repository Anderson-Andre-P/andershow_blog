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

YardPilot manages **the vehicles of a yard**: a phone app for the porters who check cars in and move them, and a web panel for the office that dispatches tasks and watches the yard live. Every car is always findable and every move is recorded.

It has every part of a real product: a mobile app, a web panel, a backend, databases, an API contract, a landing page and the design behind all of them. It was inspired by the company AutoNation. It is an independent portfolio project, with no connection to that company.

**I was also responsible for the UI and UX design.** I designed the UI and UX of the app, the panel and the landing page, in light and dark, before the API contract and the code. The screens say what the product must do, the contract is written from them, and the three implementations are built against that contract.

**At a glance**

- **Parts:** a Flutter app for Android and iOS, an Angular office panel, five Kotlin services over PostgreSQL with PostGIS, an OpenAPI contract and a landing page (designed, not built).
- **The contract:** 124 operations on 98 paths, in 19 tags, with 216 schemas. The app, the panel and the backend are all built against that one file.
- **The design:** one design file with the Design System, the app, the panel at desktop, tablet and phone widths and the landing page, all in light and dark.
- **Offline first:** the app saves every change on the phone first, with the time it happened, and uploads it later in batches.
- **Quality:** automated tests in every part, including integration tests against a real database, and pipelines that run on every change.

**Honest status.** Every part exists and is tested on its own, but the parts are **not wired together end to end yet**. The app runs on fake repositories that read bundled mock data, the panel runs on mocks by default and can be pointed at the real services, and the backend implements all 124 operations with some seeded or simplified answers, with no push, no live publisher and no object storage. No test crosses two parts. I say this up front because the point of this case study is to show how the system is designed and built, and to be exact about what runs today.

### What the product does

What the product is designed to do (the status above says which parts run today):

- **Check-in:** the porter scans the VIN, confirms the vehicle, takes the condition photos and the vehicle is stored. Each vehicle has a VIN tag in the design (QR code and barcode); the backend returns a simple SVG with the tag code and the VIN as text.
- **Tasks:** the office creates Move tasks and assigns them to porters, who see them on their phones and complete them step by step.
- **Live yard:** a satellite map with zones, rows, spots and occupancy, and the porters on it (on mocks; the real backend sends no live events).
- **Offline first:** the app keeps working with no signal, and nothing is lost.
- **Alerts:** a car not found, a car found elsewhere, a spot taken and a VIN already in the yard (raised by the phone's changes), plus overdue tasks, offline phones and full zones in the design and the seed, decided by the office.

### How to read this case study

- [Product and decisions](#product): the problem, the people, the life of a vehicle and what the product deliberately does not do.
- [UI and UX design](#ui-and-ux-design): the UI and UX design, the Design System and the landing page.
- [The porter app](#the-porter-app): what the porter does, and how it works without signal.
- [The office panel](#the-office-panel): how the office sees the yard and decides, at three screen widths.
- [Behind the scenes: backend, data and status](#behind-the-scenes-backend-data-and-status): the backend, the API contract, the data, what is real today, and what comes next.

## Product

This part explains what YardPilot is for, who uses it, how a vehicle and a task move through it, and the decisions I made while building it. Status claims follow the code and the root README of 2026-12-22: every part exists, but the parts are not wired together end to end yet.

### The problem and the people

A vehicle yard receives hundreds or thousands of cars, parks them in zones, rows and spots, moves them around and sends each one out through an exit area. The usual failure is simple: nobody knows exactly where a car is, who is moving it, or why it has not moved.

The goal in the product overview is that **every car is always findable and every move is recorded**. A porter can walk straight to any car, the office always knows where each car is and who is working on it, and the work gets done on time.

YardPilot is a full-stack portfolio project, **inspired by** the vehicle retailer AutoNation. It has no relation with the company and copies nothing from it. The inspiration is only the kind of operation: a large lot of cars with people driving them around.

There are three kinds of people, in two products that share one set of data.

| Person | Uses | What they can do |
|---|---|---|
| **Porter** | The phone app (Android and iOS) | Check vehicles in, run Move tasks (including to an exit area), update a vehicle status, report problems, find any car, work with no signal. Each permission can be turned on or off per porter |
| **Dispatcher or office user** | The office panel (desktop browser first) | See the yard live, create and assign tasks, handle alerts, manage vehicles, edit the yard map. A **yard manager** also manages the team and security settings and is the only role that invites people. A **viewer** sees everything and changes nothing |
| **Admin** | The office panel | Creates and edits office users and porters, resets passwords, and can open every yard. Everyone else belongs to one yard |

I decided that **the phone app is only for porters**. The other roles plan and watch, and the panel already holds every piece of data the app shows. That leaves one user to design the app for. The cost is that a manager standing on the lot cannot even look in the app.

Porters sign in with an employee ID and office users with a work email. There is no self-service password reset: the admin resets passwords from the panel.

### The idea

One sentence: **a live, shared record of where every vehicle is, kept by the people who move them, with a phone that never stops working.**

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

Notice that the app and the panel talk to one address, and the work behind it is split into five services. The dotted lines are the contract that everyone follows and the message broker that is planned and not used yet. For readability the diagram draws one database; in fact each service has its own.

The **contract** sits beside the system on purpose: it says what the API is, and the app, the panel and the backend all follow it. The backend is five services (identity, yard, operations, notify, insights) with a database each, behind one address.

### The life of a vehicle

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

The path out of triage is a designed simulation: the server is meant to finish triage after a timer. Nothing runs that timer today, so a car stays in triage until the office moves it. Badges such as "open task" or "over 21 days" are derived, not stored.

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

Some rules a user can see:

- A vehicle can have only **one open task**, and a porter at most **5 open tasks**.
- The "nearest porter" suggestion is in fact the **least loaded** online porter. Offline porters and porters at the limit are refused.
- If a porter cannot find the car, it becomes Not found, which is a serious alert. The task stays in progress, blocked, and resumes for the same porter when the office marks the car as found.
- The same VIN cannot be in the yard twice. A conflict like that becomes an alert for the office. The porter never sees a conflict screen, only "not synced yet" or "sync failed".

Today the real parts of this day are the task board in the panel, the Move screens and the saved changes on the phone, and the server handling of started and parked steps. The links between them are missing: there is no push and the phone's network sender is a stub, so a task created in the panel does not reach a phone yet.

### What the product deliberately does not do

- **It is not an auction system.** There are no sale days, run lists, lanes, buyers or sale results, no buyer app and no access for outside visitors. A car leaves when the office removes it or a porter takes it to an exit area. Why it leaves is outside the product (decision of 2026-12-12).
- **No outside inventory feed.** Vehicles are created in YardPilot, each with a real 17-character VIN. In the design, each vehicle also gets a VIN tag with a QR code and a barcode to stick on the windshield. In the backend the tag is only the VIN as text, so scanning a code is designed, not built.
- **Areas such as triage, workshop and auction exist, the work in them does not.** YardPilot only knows a car is in such an area. The work there is meant to be simulated by the server, which is only an idea on paper for now.
- **Designed, not built:** the landing page, push notifications, photo storage, and alerts for overdue tasks, offline phones and full zones. Those alerts exist only as seeded rows.

### What I would revisit

- **Wire the parts together.** The first thing to prove is a task created in the panel appearing on a phone, and a phone change appearing in the panel.
- **Apply a batch of changes together,** and implement the "phone wins" rule on the server.
- **Make the alerts real.** Overdue tasks, offline phones and full zones need a timer and a rule, not seeded rows.
- **Run the simulated work** in triage, workshop and auction, or drop those statuses.
- **Decide how to move to the cloud,** and whether a monthly cost limit applies. It runs locally today.
- **Settle one small rule:** does a blocked task, waiting for a missing car, count toward a porter's limit of open tasks? It is still open.

## UI and UX design

I was responsible for the UI and UX design of the whole product, and I drew every screen before the contract and before the code.

That was a deliberate choice. Drawing first means a change costs minutes on a screen, not days in code. It raises the chances of success, because the contract and the code start from screens that already agree with each other. It also adds value to the solution: the designed product can be judged, even by someone who never runs the code.

The design file is the source of truth for the interface, and every UI change is made in it first. It holds 13 pages: a style guide, a component library, the porter app in light and dark, the office panel at desktop, tablet and phone width (each in light and dark), the landing pages in light and dark, and one page of concepts and discarded drafts. Every frame has a unique number, so a screen can be named without ambiguity (the dispatch board task detail is `W02.07`, the check-in "Done" screen is `13.03`).

### Design principles

The principles come from how each person works, not from a style preference.

| Who | How they work | What the design does about it |
|---|---|---|
| **Porter** | Outdoors, walking and driving, usually with one hand free, often without signal | Four tabs only (Yard Map, Check-in, Tasks, Vehicles); each flow is a short sequence of full-screen steps ("step 2 of 3"); one main action per screen; every state is drawn, including offline and weak GPS |
| **Dispatcher and yard manager** | At a desk, wanting the whole yard at a glance and the late work first | A live map and a dispatch board on the first screens; counts on every chip; dense tables on desktop |
| **Viewer** | Reads, does not change | The same screens with the editing actions absent, and a "No permission" page that names the role and who can change it |

The decisions behind these principles:

- **One palette and one type family for the app and the web.** A navy for text and surfaces, a pink for the primary action, status colours, and Inter everywhere. The web uses a slightly smaller, denser type scale than the app. I chose this so the porter and the office read the same product, and so a change to the system is made once.
- **The porter's screens are the simple ones.** Copy is short and in the voice of the yard ("Tilt the phone, turn on the flashlight, or type the VIN" when glare stops a scan). Every scan has a typing fallback, so a dirty windshield never blocks a check-in.
- **Every list and flow has its empty, loading, error and offline state drawn.** The design does not stop at the happy path; the porter app and the panel both have these states in the file.
- **Where a car goes is always shown the same way.** Every task map shows three things: the porter's dot, the car pin and a green destination flag, with a route sheet saying From and To.
- **Status chips carry a text label and a count**, so a status is never only a colour. Chips keep a tinted background with readable text in both themes.
- **Tap targets are 44 by 44 at tablet and phone width** on the web. That is the only accessibility number the design documents.
- **Offline is a design state, not an error.** Every porter flow ends in one of two "Done" screens: synced with the yard system, or saved on the phone and sent when there is signal. The porter is told which, and never has to wonder whether the work was lost.
- **Vocabulary is fixed.** "Exit area" is the destination; auction is only a vehicle status, so the screens never speak of sale days.

The decisions log records each design question with its options and the answer. Two examples: a porter may set only three statuses (In yard, In exit area, Ready to leave), because triage, workshop and auction come from the check-in and from the office; and the vehicle table shows the whole 17-character VIN instead of a truncated one, after the owner saw that the column had room for it.

### Design System

The design system is the part I would most want a programmer to read. It is what makes the app and the panel look like one product, and what lets a change be made once. It lives in the same design file as the screens, on the Style Guide and Components pages, and the code reads its values. The boards of these two pages show a single theme; the dark values live in the Dark mode of the colour variables, which the dark screens use.

#### Foundations

**Colour roles.** Colours are styles named by role, not by hue, and app and web share one palette (where a value differs, the swatch in the file is split). The values below are the light ones from the Style Guide.

| Group | Role (style) | Value | Used for |
|---|---|---|---|
| Brand | Accent | `#E41665` (pink) | Buttons, links, selected states |
| Brand | Selected tint | `#E6ECF2` | Selected rows, info boxes |
| Brand | Pressed | `#B10F4D` | Pressed buttons on the web |
| Text | Primary (ink) | `#093352` (navy) | Titles and main text |
| Text | Secondary | `#4E4E56` | Subtitles and metadata |
| Text | Muted and disabled | `#959595` | Hints and disabled text |
| Surface | Surface | `#FFFFFF` | Cards, sheets, panels |
| Surface | Background | `#F5F5F5` | The page behind the cards |
| Surface | Gray tint | `#F2F2F2` | Chips, segmented controls, skeletons |
| Lines | Border | `#CECECF` | Hairlines |
| Lines | Border strong | `#737373` | Inputs and outlined buttons |
| Web only | Sidebar | `#093352` | Navigation of the panel |

The pink is the one saturated colour of the interface and marks the action to take. The navy carries text and the sidebar.

**Status colours.** Success, warning and danger each have a strong colour, a text colour and a tint. Success is `#12855B` (parked, done, online), warning `#E0A008` (on the way, almost full) and danger `#C2410C` (missing, overdue, errors), with text colours about `#0B6646`, `#8A6200` and `#B13A08` and tints about `#E4F4EC`, `#FEF4DA` and `#FFF1E8`. Chips and maps also use a blue (information, assigned), a purple (progress, workshop, auction) and an orange (triage). A status is always a pill with a word, never only a colour.

**Type.** One family, Inter, in two scales. The app has 14 styles from an 11 px uppercase overline and 11.5 px captions, through 13.5 px body, 14 px row titles and 16 px subtitles, to a 20 px heading and a 26 px display. The web scale is a little smaller for dense tables: a 22 px page title, 18 px panel title, 16 px section, 15 px card title, 13 px body and 12 px labels, with an 11 px overline.

**Spacing and layout.** Spacing is multiples of 4 (4, 8, 12, 16, 24, 32, 40): 12 to 16 inside cards, 16 to 24 between cards, page margins of 16 in the app and 24 on the web. The app frame is 390 by 844 with bottom actions in thumb reach. The web frame is 1440 by 900: a 240 sidebar, a 64 top bar and 1200 of content.

**Radius and elevation.** The radius scale is 6 (inputs, small chips), 8 (buttons, tiles, menus), 10 (cards in lists), 12 (cards and panels), 16 (sheets and modals) and full (pills and avatars). Elevation has three levels: flat (cards on the page, with a 1 px border), card (a selected segment, floating chips) and pop (menus, side panels, modals and toasts).

**Icons and brand.** One filled, rounded icon set on a 24 px grid, in sizes 16 (tables, chips), 20 (buttons, lists), 24 (app bars, navigation) and 32 and up (empty states); the colour follows the adjacent text. The launcher icon is a white pin with a car on a blue gradient with three pink stripes, drawn for iOS, Android (adaptive, round and squircle masks), the Play Store, the favicon and notifications.

#### Component inventory

Every repeated piece of interface is a component, drawn once and used as an instance everywhere else. States and sizes are variants of one component, so a button is not forty separate drawings.

| Family | Components | Variants and states |
|---|---|---|
| Actions | Button; icon button | Button kinds primary, outline, ghost, quiet and danger in four sizes (30 to 40), with an optional icon; a newer set of four kinds by six states (default, hover, pressed, focus, disabled, loading). Icon button outline, ghost or filled, 28 to 40 |
| Inputs | Text input, search, filter dropdown | Height 40; placeholder, filled, error, and the newer default, hover, focus, disabled, read-only, filled; optional leading and trailing icons; on Screen or Surface backgrounds |
| Selection | Checkbox, radio, toggle, segmented control, tab, chip | Checked, partial, unchecked; on and off; selected and not; chips with a count |
| Status | Status pill, vehicle status chip, live status, sync pill, area tag, reason chip, badge | Pill tones ok, bad, warn, info, progress, pink and gray; 15 vehicle statuses from Expected to Not found; live, connecting, paused and draft; Synced, Syncing, Offline, Sync failed; area tags Triage, Workshop, Auction, Parking; reason origin Office or YardPilot |
| Feedback | Toast, banners, skeleton, empty state, permission sheet | Toast kinds success, info, warning, error, neutral and syncing, with an action and a countdown; VIN lookup banners (decoded, already in yard, not looked up, failed) |
| Navigation | Sidebar (panel), bottom navigation (app), app bars, nav rail | Sidebar with one variant per active item and a yard switcher; five bottom tabs (Map, Tasks, Check-in, Vehicles, Sync with a count badge), the active one a pink pill |
| Content | Vehicle row card, task card, location block, list rows, avatar, profile stat card | Task cards for "pick up at" and "then take to"; location block with zone, row and spot; avatars 24 to 44 |

The yard plan has its own components, because the product is about parking spots. A **spot cell** has five states (free, taken, blocked, reserved, selected) in an app and a web size, next to a spot strip. A **car seen from above** comes in four sizes (cell, two zoom levels and legend). The plan editor adds a toolbar with 12 tools (select, pan, parking zone, street, row, block fill, single spot, gate, service area, obstacle, no parking, measure), an editor bar for the view (plan, plan with satellite, occupancy), units, grid, snap and zoom, a layers panel, dimension fields, angle presets (90, 60, 45 and custom), validation items, handles for resize and rotate, a scale with a north arrow, and a count bubble. The app has 32 map states, from the whole yard to a route to one spot.

![Style Guide page: the shared palette. Where an app and a web value differ, the swatch is split.](/images/projects/yardpilot/design/design-system-colors.webp)
![Style Guide page: Inter everywhere, the app styles on the left and the denser web scale on the right.](/images/projects/yardpilot/design/design-system-typography.webp)
![Concepts page: the components of the yard plan (stall state by angle, car top view, aisles, gates, row tags). The titles are still in Portuguese in the file.](/images/projects/yardpilot/design/design-system-plan-components.webp)
![Concepts page, frame B8: the plan editor, a block of angled stalls drawn over satellite imagery. It is a concept frame, the design that the panel's editor follows.](/images/projects/yardpilot/design/concept-plan-editor.webp)
![Foundations: Foundations board: colors, type, spacing, radius](/images/projects/yardpilot/design/ds-foundations.webp)
![Foundations: Iconography rules](/images/projects/yardpilot/design/ds-iconography.webp)
![Foundations: Shared icon set](/images/projects/yardpilot/design/ds-icon-set.webp)
![Foundations: Launcher icons and brand](/images/projects/yardpilot/design/ds-launcher-icons.webp)
![Components: Buttons](/images/projects/yardpilot/design/ds-buttons.webp)
![Components: Inputs](/images/projects/yardpilot/design/ds-inputs.webp)
![Components: Status chips](/images/projects/yardpilot/design/ds-status-chips.webp)
![Components: Live status](/images/projects/yardpilot/design/ds-live-status.webp)
![Components: Area tags](/images/projects/yardpilot/design/ds-area-tags.webp)
![Components: Web sidebar](/images/projects/yardpilot/design/ds-web-sidebar.webp)
![Components: App controls and navigation](/images/projects/yardpilot/design/ds-controls-navigation.webp)
![Components: Auction yard: icons, status, snackbars, bottom navigation](/images/projects/yardpilot/design/ds-auction-yard-status-snackbars-nav.webp)
![Components: Auction yard: vehicle row, yard map, location permission, task cards](/images/projects/yardpilot/design/ds-auction-yard-vehicle-map-permission.webp)
![Components: Auction yard: VIN feedback, status icons, spot maps](/images/projects/yardpilot/design/ds-auction-yard-feedback-icons-maps.webp)
![Yard plan: App map views](/images/projects/yardpilot/design/ds-app-maps.webp)
![Yard plan: Plan editor toolbar](/images/projects/yardpilot/design/ds-plan-toolbar.webp)
![Yard plan: Plan editor bar, panels and validation](/images/projects/yardpilot/design/ds-plan-editor-panels.webp)
![Yard plan: Plan editor navigation rail and canvas](/images/projects/yardpilot/design/ds-plan-nav-canvas.webp)
![Yard plan: Yard plan zones and map view switch](/images/projects/yardpilot/design/ds-plan-yard-map.webp)

#### Naming and organisation of the file

A design file with thousands of frames is only useful if two people find the same screen from its name. The file has 13 pages: Style Guide (foundations, icons, launcher icons), Components, the app in light and dark, the panel at desktop, tablet and phone width (each light and dark), the landing pages (light and dark) and a page of concepts and discarded drafts.

Every screen has a number in its name. The format is `W02.07 · Dispatch board · Task detail` on the web (module, screen, state) and `13.03 · Check-in · Done` in the app. Landing pages are `L07 · Landing · Live yard map`. The module is the same in the design, in the documents and in the parity table, so "W02.07" means one screen to the designer, the developer and the reviewer. A corrected copy takes back the number of the screen it replaces, and a small caption above each screen names it.

Colours, type and spacing are styles and variables, not literal values. Colour styles are named by role (`color/accent`, `color/text-secondary`, `color/error-tint`), app icons are components named by icon, and instances keep the link to their main component. Beside the file there is written memory: a decisions log, a naming guide, the page layout, a responsive guide, a landing guide, and the audit and parity documents described later in this section.

#### Light and dark: one set of roles, two sets of values

I did not draw the dark theme as a second design. There is one set of roles and two sets of values. A dark screen is the light screen with the colour collection switched to its Dark mode, so the layout, the components and the spacing are identical and only the values change. A component never holds a literal colour, so it cannot be right in one theme and wrong in the other.

Some roles change in meaning, not only in value. The pink used as text turns white on dark surfaces so it passes contrast, and solid action fills are crimson in dark mode, where they are navy in light. Status chips keep a tinted background with a readable text colour in both modes. The system boards themselves are drawn once, in the light theme.

#### From the design to the code

The design file is the source of truth for the interface. The same values reach two implementations.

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

In the porter app the tokens become the Flutter theme: colour roles with a light and a dark set, text styles, a spacing scale and a radius scale. Widgets read a role and never a literal number or colour, and sizes scale from the 390 by 844 design frame. In the panel the same colour collection becomes CSS variables, and the theme switch swaps their values. The panel's charts read the same variables.

| Design role | Porter app | Office panel |
|---|---|---|
| Colour styles and variables, Light and Dark modes | Colour roles of the app theme, a light and a dark set | CSS variables under a light and a dark theme |
| Accent, selected tint, pressed | Primary action and link colours | The accent variables |
| Success, warning, danger: strong, text, tint | One look per vehicle status | Success, warning, error and info families (strong, tint, border) |
| Occupancy bands | Zone band colours on the map | Band variables used by the map and the charts |
| Type scale (Inter, 14 app styles, smaller web scale) | Text styles in the theme | Base font and a smaller size per component |
| Spacing in multiples of 4 | Spacing scale, named by size | The same steps in the stylesheets |
| Radius scale (6 to 16 and full) | Radius scale, 4 to 24 and full | Three radii (6, 10, 14) and a pill |
| Elevation (flat, card, pop) | No shadows: borders and tints | One soft shadow for floating panels and menus |
| Minimum touch target 44 px | Not scaled with the screen | Applied at tablet and phone width |

The mapping has limits. The scales in the design file and in the code are close but not identical: the app theme uses a 4 to 24 radius scale and the panel three radii, and some code values (the success green, for example) differ slightly from the Style Guide swatches. The dark value of the pink text was lightened in the design system after an audit, and the landing page, which is not built, still has pink-on-navy labels recorded as weak. When the code and the design disagreed, the decision was written down and one of them changed.

### The flows I designed

The app has 36 numbered modules (00 to 35), and the panel has modules W00 to W13 plus the responsive set. The flows below are the ones a person completes from start to end.

| Flow | Screens | What the user achieves |
|---|---|---|
| **Sign in** | Employee ID and password; locked and offline states; permission screens for location, camera and notifications; session expired over the current screen | A porter is in, and knows that unsynced changes stay on the phone if the session ends. The panel adds single sign-on and forgot password |
| **Park a vehicle (check-in)** | Scan the VIN, confirm the decoded vehicle, four required photos and damages, take to triage, drive with the destination flag, done | A new car is registered with complete data and left in triage, with a warning if the VIN is already in the yard |
| **Move a vehicle** | New spot (best match or pick on the map), go to the vehicle, drive to the spot, done | A parked car changes spot, and the old spot is free on everyone's map. If the car is not at its spot, the porter can scan nearby or report it |
| **Take to an exit area** | Go to the vehicle, drive to the exit area, leave the keys, done | A car is staged to leave the yard |
| **Retrieve and find** | Search by VIN, stock number or vehicle; vehicle found with distance and direction; keys location | Any car is found in the yard, and the porter is told where its keys are |
| **Dispatch (office)** | Dispatch board and table, new task, task detail, notifications | A task is created, assigned and followed until done |
| **Inventory (office)** | Vehicle table and panel, add and edit vehicle, bulk status change, photos | The office registers expected cars and reads what the porters recorded |
| **Yard map (office)** | Live overview, zone detail, the map editor with presets, draft and publish | The manager draws zones and rows, and publishes a new version of the map |
| **Alerts, insights, people, settings** | Alerts, insights, porters and their sync state, settings by area, account and help | The office watches the yard, the team and the rules |

### Light and dark, and three panel widths

**Light and dark** are one design, not two. Every app screen and every desktop panel screen has a dark twin, and the dark theme comes from the Dark mode of the colour variables. Layout does not change between themes. Both themes were drawn from the start, not added at the end, so every component has its dark values in the system.

The panel has **three layouts** instead of one shrunk page:

| | Desktop (1280 and up) | Tablet (768 to 1279) | Phone (up to 767) |
|---|---|---|---|
| Navigation | Sidebar, always open | Icon rail | Top bar with a menu sheet |
| Detail panels | Side panels next to the content | Open over the content with a scrim | Full-screen pages with a back button |
| Tables | Full table | Fewer columns, the rest in a menu | Cards: title, status chip, two or three fields |
| Dispatch board | Four columns plus the porters | Two columns, scrolls sideways | Tabs with a count each |
| Forms | Modal | Modal | Full-screen page with a fixed footer |
| Map editor | Full editor | Landscape only | Read-only map and a notice to use a larger screen |

The map editor is the one screen that is not responsive on purpose: drawing rows needs a large screen, so a phone shows a read-only map and says so. I drew desktop at 1440, tablet at 768 and phone at 390. The honest note: the tablet and phone frames of the list screens are short drafts with three sample rows, drawn to fix the layout rules, not the full desktop content.

What I would revisit: the tablet and phone frames of the content screens are still light drafts in places, and the dark theme of those widths is complete only for the account, settings and system pages. A full pass over every list screen at both widths is the next design task.

### Checks the design went through

I did not trust my own eye. The design went through reviews, written down in `design/`:

- **Screen parity.** Every mobile module is mapped to a web equivalent, or to a written reason it has none (a phone camera has no web twin). No module is left without one of the two.
- **Frame-by-frame audits** of the panel (128 light frames), the app, the design system and the dark theme of the web. They found real problems: sample data that disagreed between app and web (a VIN, zone counts), missing component states, a dialog drawn outside its frame, a green "Live" chip on an error screen. The high findings on frames drawn in the review were fixed in the file. Most medium and low findings were reported, not fixed.
- **Light and dark comparison.** Frame names of the two themes were compared by module, and the counts match except for two small gaps that were then closed. The check proves that both frames exist, not that their contents are identical.
- **Contrast.** The audit found the pink used as text on dark surfaces too weak (2.9 to 4.3 to 1, where 4.5 is the AA threshold). The dark value of the accent text was changed to a lighter pink in the design system.
- **Rule when design and implementation disagree:** when a mock and a design differed, the mock won; when a design flaw was found in code review, it was fixed in the file first.

### The landing page

**It is designed and documented, not built.** The two landing pages of the design file and the written notes exist. There is no marketing site, no route and no component for it in the repository, and the demo form's endpoint is described but does not exist. What follows describes a design.

The **purpose** is to explain in one screen what YardPilot is and to push the visitor to **Book a demo**. The **audience** is the person who runs a vehicle yard (dealer groups, reconditioning lots, rental and fleet yards, impound and salvage lots), who judges a tool by whether it replaces radios, clipboards and spreadsheets. The page speaks to the manager who buys and to the porter who has to use it.

I started from the structure of two real fleet products (a nav with a demo button, a hero, feature rows, a closing call to action). The first version copied only that structure and was plain, so the second gave it a point of view.

The order of the home page is its argument:

| # | Section | Why it is there |
|---|---|---|
| 1 | Header with **Book a demo** | The pink button is the one action of the site; Sign in is the only link into the product |
| 2 | Hero: "Know where every car is. Before anyone asks." | One promise, two buttons, and the real Operations overview with floating cards |
| 3 | The three questions every yard asks | Starts from the visitor's daily pain: where is the car, who is moving what, did the phone sync |
| 4 | One platform, three ways to work the yard | The tour of the app, the board, the map and alerts, built from real screens |
| 5 | A day in the yard | Six steps from the 7:00 AM check-in to the evening summary: the product as a story |
| 6 | Offline first | The strongest promise: a lot with no signal is still a lot with no lost cars |
| 7 | Radios, clipboards and spreadsheets, or YardPilot | Names the competitor the visitor really has, in seven rows |
| 8 | Built for everyone who touches a car | One block per role |
| 9 | Questions we hear | Removes objections before the call to action |
| 10 | Closing band and footer | A last Book a demo: "See your yard live in 30 minutes" |

The **tone of the copy** is short, plain and concrete, in the voice of the yard ("Three taps from the gate to the spot"). It is careful about what it does not claim: the three plans say "Talk to us" because no price was given, no customer count is claimed, and grey blocks mark the images and the customer story still to come.

Visually, the site uses the pink as its primary colour, to set it apart from the navy product, with Inter and real product screens as imagery. Every desktop page has a dark twin. Below 1024 px the pages are one column, with the menu in a drawer and the home cut to the hero, the three questions, the tour and the closing band. The tablet version is a draft: the mobile page widened. There are 23 landing frames in all, the home, pricing, solutions, contact, demo, three product pages, about and resources, plus mobile twins.

Known gaps: some pink pill labels on navy are weak in contrast, segment images, team photos and logos are not drawn, and a few detail cards use emoji as icons.

![Home page: Home](/images/projects/yardpilot/landing/desktop-home.webp)
![Home (tablet)](/images/projects/yardpilot/landing/tablet-home.webp)
![Home (phone width)](/images/projects/yardpilot/landing/mobile-home.webp)
![Pricing](/images/projects/yardpilot/landing/desktop-pricing.webp)
![Pricing (phone width)](/images/projects/yardpilot/landing/mobile-pricing.webp)
![Solutions](/images/projects/yardpilot/landing/desktop-solutions.webp)
![Solutions (phone width)](/images/projects/yardpilot/landing/mobile-solutions.webp)
![Contact](/images/projects/yardpilot/landing/desktop-contact.webp)
![Contact (phone width)](/images/projects/yardpilot/landing/mobile-contact.webp)
![Book a demo](/images/projects/yardpilot/landing/desktop-book-a-demo.webp)
![Book a demo (phone width)](/images/projects/yardpilot/landing/mobile-book-a-demo.webp)
![Book a demo: Demo requested](/images/projects/yardpilot/landing/desktop-demo-requested.webp)
![Demo requested (phone width)](/images/projects/yardpilot/landing/mobile-demo-requested.webp)
![Product pages: Live yard map](/images/projects/yardpilot/landing/desktop-live-yard-map.webp)
![Live yard map (phone width)](/images/projects/yardpilot/landing/mobile-live-yard-map.webp)
![Product pages: Porter app](/images/projects/yardpilot/landing/desktop-porter-app.webp)
![Porter app (phone width)](/images/projects/yardpilot/landing/mobile-porter-app.webp)
![Product pages: Dispatch board](/images/projects/yardpilot/landing/desktop-dispatch-board.webp)
![Dispatch board (phone width)](/images/projects/yardpilot/landing/mobile-dispatch-board.webp)
![Company: About](/images/projects/yardpilot/landing/desktop-about.webp)
![About (phone width)](/images/projects/yardpilot/landing/mobile-about.webp)
![Company: Resources](/images/projects/yardpilot/landing/desktop-resources.webp)
![Resources (phone width)](/images/projects/yardpilot/landing/mobile-resources.webp)

![Hero](/images/projects/yardpilot/landing/section-hero.webp)
![Product tour](/images/projects/yardpilot/landing/section-tour.webp)
![A day in the yard](/images/projects/yardpilot/landing/section-day-in-the-yard.webp)
![Offline](/images/projects/yardpilot/landing/section-offline.webp)
![Comparison](/images/projects/yardpilot/landing/section-comparison.webp)

## The porter app

The porter app is the part of YardPilot that lives in a porter's pocket, on Android and iOS.

A porter uses it to check a car in at the gate, take it to triage, move it where the office asks, and find any car in the yard.

It is a phone app because the work happens outdoors, on foot or behind the wheel, with one hand free and a yard that is mostly metal and concrete, where the signal comes and goes.

So the app is built **offline first**: every change is saved on the phone first, with the time it happened, and uploaded later.

The app is for porters only. Managers, dispatchers and admins use the office panel, which holds all the data the app shows and more.

### A tour of the app by what the porter does

The signed-in area has five tabs, in this order: **Map**, **Tasks**, **Check-in**, **Vehicles** and **Sync**.

Everything else (a step of a check-in, a step of a move, the profile, settings and help) opens as a full screen above the tabs.

Every screen exists in light and dark, and the app follows the phone's setting.

#### Sign in and the yard map

A porter signs in with the Employee ID the office gave them and a password, with a "keep me signed in" option and a way to ask for a new password.

Signing in needs a connection; after that the app opens straight on the map.

The help pages open without a session, so a porter who is locked out can still reach the help desk.

The map is the first thing the porter sees: the yard on satellite imagery, with each zone coloured by how full it is (for example `A 82%` or `C 97%`), a search for a VIN or stock number, and a row that says "5 tasks assigned to you".

Searching a VIN finds the car and centres the map on it, with its zone, row and spot.

The map shows more as the porter zooms in: first the yard outline, then zones, streets, each spot, the cars and finally every spot number.

The yard plan itself is drawn by the office in the panel, and the phone keeps a copy of the latest version, so the map still opens without signal.

![Sign in with the Employee ID](/images/projects/yardpilot/screens/app-sign-in.webp)
![The yard map with zones and occupancy](/images/projects/yardpilot/screens/app-yard-map.webp)
![A searched vehicle found on the map](/images/projects/yardpilot/screens/app-vehicle-found.webp)

#### Check-in

A car arrives at the gate.

The Check-in tab lists today's check-ins and starts a new one in four steps, with a progress bar on every screen:

1. **Scan the VIN.** The camera reads the barcode on the windshield or the driver door jamb. If it cannot (glare, a bad angle), the app says so after a few seconds and the porter types the 17 characters instead.
2. **Confirm the vehicle.** Year, make, model, colour, stock number and where the keys were left.
3. **Condition photos.** Four angles are required (front, rear, driver side, passenger side), plus any number of damages, each with its own photos.
4. **Take it to triage.** The car goes to the triage area, and gets its spot later.

The rules a porter meets: a **VIN cannot be in the yard twice**, so a VIN that is already there stops the check-in and asks what to do instead of creating a second record.

The VIN is decoded on the phone, so the first steps work with no signal.

The check against the rest of the yard happens when the check-in uploads, and a duplicate found then goes to the office as an alert, never to the porter as a conflict screen.

Without signal, the last screen says the check-in is **saved on the phone** and will sync when the signal returns.

![Check-in home with today's check-ins](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Scan VIN: barcode detected](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Confirm the decoded vehicle](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Condition photos and damages](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Take the car to the triage area](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Check-in done, saved on the phone while offline](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

#### Tasks and moving a car

The office sends the porter tasks, and in this version every task is a **Move**: take vehicle V from place A to place B, for a reason picked from a fixed list.

A place is a spot (such as `C · R4 · S17`) or an area (triage, workshop, an exit area).

The Tasks tab sorts by due time, flags what is overdue, and filters by To do, Moves, To exit area and Done.

A porter has **at most 5 open tasks** at a time (the design lets the office change that number, but the backend uses a fixed 5 today), and tasks are not sent to a porter whose phone is offline unless the office allows it.

Tapping Start walks the porter through the move:

1. **A new spot, if the task has none.** The spot picker opens on the best match with the office's reason, and the porter can choose another spot on the plan.
2. **Go to the car.** On foot the app shows distance and direction, with no line on the map, because the shortest way on foot is often between parked cars.
3. **"I have the car."** The porter can scan the car nearby to confirm it is the right one.
4. **Drive to the spot.** The route follows the yard's streets and respects one-way streets.
5. **"I parked here."** The task is done and the car's spot is updated for everyone.

Three things can go differently, and each has a rule.

If the car is **not at its spot**, the porter scans nearby: when the VIN matches, the car's spot is corrected and the move goes on from there.

If the car **cannot be found**, "Can't find it" asks for confirmation first, because the report reaches the office and the whole team; once confirmed, the car is marked **Not found**, its task is blocked and the porter goes back to the task list for the next one.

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

![My tasks sorted by due time](/images/projects/yardpilot/screens/app-my-tasks.webp)
![Task detail with the route](/images/projects/yardpilot/screens/app-task-detail.webp)
![Move: walk to the car, pick up spot and destination](/images/projects/yardpilot/screens/app-move-go-to-vehicle.webp)
![Move: drive along the streets to the destination spot](/images/projects/yardpilot/screens/app-move-drive.webp)

#### Finding vehicles

The Vehicles tab lists the cars in the yard with filters (all, in yard, in exit area, ready).

A car opens to its zone, row and spot, where its keys are (in the key box on a hook, or with the vehicle), its movement history, **Update status** and **Find on map**.

A porter can set only the statuses that describe what the porter did, such as parked.

The later ones (in triage, in workshop, at auction, sold) are set by the server at the end of triage, a repair or an auction.

Update status works with no signal too.

![The vehicles list](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Vehicle detail with keys and history](/images/projects/yardpilot/screens/app-vehicle-detail.webp)

#### Sync, profile and help

The Sync tab is where the offline design becomes visible: a status card (all synced, changes waiting, failed, or a newer map downloading), the version of the yard map kept on the phone, and the list of what is waiting or was sent today.

A change the server refused shows as failed, with a Try again button.

The profile has the porter's data and sign out, which warns when changes are still waiting to upload.

Settings cover notifications, language, distance units, the default map view and the theme.

The help area has a help center with articles, contact support, feedback, report a problem, about and the legal documents.

![Sync tab while offline, with four changes queued](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Sync tab with everything sent](/images/projects/yardpilot/screens/app-sync.webp)
![Profile and account](/images/projects/yardpilot/screens/app-profile.webp)
![Settings](/images/projects/yardpilot/screens/app-settings.webp)
![Help center](/images/projects/yardpilot/screens/app-help-center.webp)

### Works without signal

A porter should be able to tap "I parked here" and move on, whatever the signal.

So the change is written on the phone first, stamped with the time the porter did it, and the screen confirms "Saved on this phone, it syncs when signal returns".

A **status chip** next to the avatar on every tab says where things stand: green **Synced**, yellow **Waiting** (with the number of changes), red when a change was refused, violet while something is going out.

When the signal returns, the phone uploads the waiting changes by itself.

```mermaid
flowchart LR
  A["Porter taps<br/>'I parked here'"] --> B["Saved on the phone<br/>with the time it happened"]
  B --> C["Chip shows Waiting"]
  C -->|"signal returns"| D["Uploaded to the server"]
  D --> E["Chip shows Synced"]
```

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

These are the states behind the status chip and the Sync tab.

A failed send is retried by itself, with growing pauses; only a refusal with a reason ends up as Failed and waits for the porter.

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

The waiting list empties as the server confirms.

The local records stay, so a task the porter just parked already looks parked in every list.

Two promises come with it.

**Nothing is lost**: a change stays on the phone until the server confirms it, however long that takes, and it keeps its original time.

**Nothing is asked twice**: if an answer is lost on the way, sending the same change again does no harm, and the porter is never shown a conflict.

The app sends only while it is open; a closed app uploads the next time it starts.

### How it is built, at a glance

The app is split by feature (map, check-in, tasks, vehicles, sync and so on), and each feature has the same layers.

Screens never reach the data directly, and the business rules do not depend on the phone's plugins, so a fake data source can be swapped for the real server in one place.

Automated checks fail the build if a feature breaks that rule.

```mermaid
flowchart LR
  P["Screens"] --> A["Screen logic<br/>(one Bloc per screen)"]
  A --> D["Rules and use cases<br/>(no phone plugins)"]
  DA["Data sources<br/>(sample data today, server later)"] --> D
  W["Wiring at startup"] -.->|"plugs in"| DA
  W -.->|"plugs in"| A
```

When something goes wrong, the app turns the technical error into a plain message for the porter.

```mermaid
flowchart LR
  R["Network or phone storage<br/>fails"] --> U["Use case catches it"]
  U --> RES["Result: success or failure<br/>with a message"]
  RES --> B["Screen shows the state<br/>or the message"]
```

Typical messages: "No connection. Try again in a moment.", "Your session expired. Sign in again.", "Employee ID or password is incorrect.", "Too many tries. The account is locked.".

### Status

The app is built and runs, but **it does not talk to the backend yet**.

Every screen reads sample data bundled inside the app (a single happy-path day, fixed at 10 December 2026, 10:52 AM), and the part that sends changes is a stand-in that accepts everything.

No task arrives from a server, and no photo, position or change reaches one.

| | State |
| --- | --- |
| The screens and flows described above | Real |
| Saving changes on the phone, with their time, and the waiting-or-synced chip | Real |
| The upload queue, retries and the Sync tab | Real, tested against the stand-in sender |
| Map, scanning and camera | Real on the phone |
| Sending to the server, receiving tasks, push alerts | Not built |
| Photos uploaded, GPS positions sent | Not built (photos are not kept on disk yet, only their count) |
| Sign in against real accounts | Not built; development runs open straight on the map |
| Reading with no signal | Works only because the sample data is bundled; the app does not keep a copy of server data |

Moving from the sample data to the real server is planned as a short path:

```mermaid
flowchart LR
  A["Connect each screen's data<br/>to the real server"] --> B["Use the real clock<br/>instead of the fixed sample day"]
  B --> C["Send changes to the server<br/>in the order they happened"]
  C --> D["Handle server errors<br/>and refresh the session"]
  D --> E["Turn sign-in on"]
```

The first steps swap one piece behind each screen and change no screen.

The sending and the error handling are where the real work is.

Offline is proven for **writing**, not for **reading**.

The part that decodes a VIN accepts any valid-looking VIN but only the few in the sample data come back with make and model.

The new-task notification is a local one, started by a debug switch.

On quality, the app has about 1,600 automated tests and a pipeline that checks format, analysis and tests on every pull request (I counted the tests; I did not run the suite for this page).

Putting the app on the real backend is the next milestone, and the first thing to fix is sending changes in the order they happened across all types.

<details>
<summary>All app screens (132)</summary>

**Sign in**

![Launcher icon](/images/projects/yardpilot/screens/app-launcher.webp)
![Splash](/images/projects/yardpilot/screens/app-splash.webp)
![Sign in](/images/projects/yardpilot/screens/app-sign-in.webp)
![Sign in, error](/images/projects/yardpilot/screens/app-sign-in-error.webp)
![Sign in, locked](/images/projects/yardpilot/screens/app-sign-in-locked.webp)
![Sign in, offline](/images/projects/yardpilot/screens/app-sign-in-offline.webp)
![Forgot password](/images/projects/yardpilot/screens/app-sign-in-forgot-password-sheet.webp)
![Forgot password, no number](/images/projects/yardpilot/screens/app-sign-in-forgot-password-no-number-sheet.webp)
![Session expired](/images/projects/yardpilot/screens/app-session-expired.webp)

**Yard map**

![Overview](/images/projects/yardpilot/screens/app-yard-map.webp)
![Overview, loading](/images/projects/yardpilot/screens/app-yard-map-overview-loading.webp)
![Location permission](/images/projects/yardpilot/screens/app-yard-map-permission-location.webp)
![Location permission, denied](/images/projects/yardpilot/screens/app-yard-map-permission-location-denied.webp)
![Notifications permission](/images/projects/yardpilot/screens/app-yard-map-permission-notifications.webp)
![Overview, sheet minimized](/images/projects/yardpilot/screens/app-yard-map-overview-sheet-minimized.webp)
![Whole parking area](/images/projects/yardpilot/screens/app-yard-map-overview-whole-parking-area.webp)
![Zoom 18](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-18.webp)
![Zoom 19](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-19.webp)
![Zoom 21](/images/projects/yardpilot/screens/app-yard-map-overview-zoom-21.webp)
![Plan view](/images/projects/yardpilot/screens/app-yard-map-overview-plan.webp)
![Satellite only](/images/projects/yardpilot/screens/app-yard-map-overview-satellite-only.webp)
![Overview, offline](/images/projects/yardpilot/screens/app-yard-map-overview-offline.webp)
![Offline, zoom 19](/images/projects/yardpilot/screens/app-yard-map-overview-offline-zoom-19.webp)
![Search, focused](/images/projects/yardpilot/screens/app-yard-map-search-focused.webp)
![Search, typing](/images/projects/yardpilot/screens/app-yard-map-search-typing.webp)
![Search results](/images/projects/yardpilot/screens/app-yard-map-search-results.webp)
![Search results, loading](/images/projects/yardpilot/screens/app-yard-map-search-results-loading.webp)
![Search results, empty](/images/projects/yardpilot/screens/app-yard-map-search-results-no-results.webp)
![Vehicle found](/images/projects/yardpilot/screens/app-vehicle-found.webp)
![Vehicle found, in triage](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-in-triage.webp)
![Vehicle found, in workshop](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-in-workshop.webp)
![Vehicle found, sheet minimized](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-sheet-minimized.webp)
![Vehicle found, no position](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-no-position.webp)
![Vehicle found, far from the yard](/images/projects/yardpilot/screens/app-yard-map-vehicle-found-far-from-the-yard.webp)
![Switch yard](/images/projects/yardpilot/screens/app-yard-map-switch-yard-sheet.webp)
![Map layers](/images/projects/yardpilot/screens/app-yard-map-layers-sheet.webp)
![Zone detail](/images/projects/yardpilot/screens/app-yard-map-zone-detail-sheet.webp)

**Check-in**

![Check-in home](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Home, loading](/images/projects/yardpilot/screens/app-check-in-home-loading.webp)
![Home, offline](/images/projects/yardpilot/screens/app-check-in-home-offline.webp)
![Scan VIN](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Camera permission](/images/projects/yardpilot/screens/app-check-in-scan-vin-permission-camera.webp)
![Scan VIN, camera off](/images/projects/yardpilot/screens/app-check-in-scan-vin-camera-off.webp)
![Scan VIN, can't read](/images/projects/yardpilot/screens/app-check-in-scan-vin-cant-read.webp)
![Confirm vehicle](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Confirm, not looked up](/images/projects/yardpilot/screens/app-check-in-confirm-not-looked-up.webp)
![Confirm, already in yard](/images/projects/yardpilot/screens/app-check-in-confirm-already-in-yard.webp)
![Damage photos](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Add damage](/images/projects/yardpilot/screens/app-check-in-add-damage-sheet.webp)
![Edit damage](/images/projects/yardpilot/screens/app-check-in-edit-damage-sheet.webp)
![Take to triage](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Choose spot on map](/images/projects/yardpilot/screens/app-check-in-choose-spot-on-map.webp)
![Drive to triage](/images/projects/yardpilot/screens/app-check-in-drive-to-triage.webp)
![Drive to triage, arrived](/images/projects/yardpilot/screens/app-check-in-drive-to-triage-arrived.webp)
![Drive to spot, spot taken](/images/projects/yardpilot/screens/app-check-in-drive-to-spot-spot-taken.webp)
![Check-in done](/images/projects/yardpilot/screens/app-check-in-done.webp)
![Check-in done, saved offline](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

**Tasks**

![My tasks](/images/projects/yardpilot/screens/app-my-tasks.webp)
![My tasks, loading](/images/projects/yardpilot/screens/app-tasks-my-tasks-loading.webp)
![My tasks, empty](/images/projects/yardpilot/screens/app-tasks-my-tasks-empty.webp)
![My tasks, offline](/images/projects/yardpilot/screens/app-tasks-my-tasks-offline.webp)
![New task, in the app](/images/projects/yardpilot/screens/app-tasks-new-task-arrives-in-app.webp)
![New task, lock screen](/images/projects/yardpilot/screens/app-tasks-new-task-lock-screen.webp)
![Task detail](/images/projects/yardpilot/screens/app-task-detail.webp)
![Task detail, move to an area](/images/projects/yardpilot/screens/app-tasks-task-detail-move-to-an-area.webp)
![Task detail, created by YardPilot](/images/projects/yardpilot/screens/app-tasks-task-detail-created-by-yardpilot.webp)

**Move**

![New spot](/images/projects/yardpilot/screens/app-move-new-spot.webp)
![Choose spot on map](/images/projects/yardpilot/screens/app-move-choose-spot-on-map.webp)
![Choose spot, pick a row](/images/projects/yardpilot/screens/app-move-choose-spot-on-map-pick-a-row.webp)
![Go to vehicle](/images/projects/yardpilot/screens/app-move-go-to-vehicle.webp)
![Go to vehicle, in an area](/images/projects/yardpilot/screens/app-move-go-to-vehicle-in-an-area.webp)
![Go to vehicle, not at spot](/images/projects/yardpilot/screens/app-move-go-to-vehicle-not-at-spot.webp)
![Scan nearby](/images/projects/yardpilot/screens/app-move-scan-nearby.webp)
![Go to vehicle, not this car](/images/projects/yardpilot/screens/app-move-go-to-vehicle-not-this-car.webp)
![Drive to new spot](/images/projects/yardpilot/screens/app-move-drive.webp)
![Drive, arrived](/images/projects/yardpilot/screens/app-move-drive-arrived.webp)
![Drive, spot taken](/images/projects/yardpilot/screens/app-move-drive-spot-taken.webp)
![Drive, no street to follow](/images/projects/yardpilot/screens/app-move-drive-to-new-spot-no-street-to-follow.webp)
![Drive, weak GPS](/images/projects/yardpilot/screens/app-move-drive-weak-gps.webp)
![Drive, offline](/images/projects/yardpilot/screens/app-move-drive-offline.webp)
![Drive to an area](/images/projects/yardpilot/screens/app-move-drive-to-an-area.webp)
![Drive to an area, arrived](/images/projects/yardpilot/screens/app-move-drive-to-an-area-arrived.webp)
![Move done](/images/projects/yardpilot/screens/app-move-done.webp)
![Move done, saved offline](/images/projects/yardpilot/screens/app-move-done-saved-offline.webp)

**Exit**

![Go to vehicle](/images/projects/yardpilot/screens/app-exit-go-to-vehicle.webp)
![Not at spot](/images/projects/yardpilot/screens/app-exit-not-at-spot.webp)
![Scan nearby, found](/images/projects/yardpilot/screens/app-exit-scan-nearby-found.webp)
![Report not found](/images/projects/yardpilot/screens/app-exit-report-not-found-confirm.webp)
![Drive to exit area](/images/projects/yardpilot/screens/app-exit-drive-to-exit-area.webp)
![Drive to exit area, arrived](/images/projects/yardpilot/screens/app-exit-drive-to-exit-area-arrived.webp)
![Exit done](/images/projects/yardpilot/screens/app-exit-done.webp)
![Exit done, saved offline](/images/projects/yardpilot/screens/app-exit-done-saved-offline.webp)

**Vehicles**

![Vehicle list](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Vehicle list, loading](/images/projects/yardpilot/screens/app-vehicles-list-loading.webp)
![Vehicle list, no results](/images/projects/yardpilot/screens/app-vehicles-list-no-results.webp)
![Vehicle list, offline](/images/projects/yardpilot/screens/app-vehicles-list-offline.webp)
![Vehicle detail](/images/projects/yardpilot/screens/app-vehicle-detail.webp)
![Vehicle detail, loading](/images/projects/yardpilot/screens/app-vehicles-detail-loading.webp)
![Vehicle detail, offline](/images/projects/yardpilot/screens/app-vehicles-detail-offline.webp)
![Update status](/images/projects/yardpilot/screens/app-vehicles-update-status.webp)

**Sync**

![Sync](/images/projects/yardpilot/screens/app-sync.webp)
![Sync, loading](/images/projects/yardpilot/screens/app-sync-loading.webp)
![Sync, updating the map](/images/projects/yardpilot/screens/app-sync-updating-map.webp)
![Sync, offline](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Sync, failed](/images/projects/yardpilot/screens/app-sync-failed.webp)

**Profile and settings**

![Profile](/images/projects/yardpilot/screens/app-profile.webp)
![Profile, loading](/images/projects/yardpilot/screens/app-profile-loading.webp)
![Sign out, confirm](/images/projects/yardpilot/screens/app-profile-sign-out-confirm.webp)
![Sign out, pending changes](/images/projects/yardpilot/screens/app-profile-sign-out-pending-changes.webp)
![Dialog, far from the car](/images/projects/yardpilot/screens/app-profile-dialog-far-from-the-car.webp)
![Settings](/images/projects/yardpilot/screens/app-settings.webp)
![Notifications](/images/projects/yardpilot/screens/app-settings-notifications.webp)
![Notifications, off on the phone](/images/projects/yardpilot/screens/app-settings-notifications-off-on-the-phone.webp)
![Language](/images/projects/yardpilot/screens/app-settings-language-sheet.webp)
![Offline yard map](/images/projects/yardpilot/screens/app-settings-offline-yard-map-sheet.webp)
![Map updates](/images/projects/yardpilot/screens/app-settings-map-updates-sheet.webp)
![Distance units](/images/projects/yardpilot/screens/app-settings-distance-units-sheet.webp)
![Default map view](/images/projects/yardpilot/screens/app-settings-default-map-view-sheet.webp)

**Help**

![Help center](/images/projects/yardpilot/screens/app-help-center.webp)
![Help center, answer open](/images/projects/yardpilot/screens/app-help-center-answer-open.webp)
![Contact support](/images/projects/yardpilot/screens/app-contact-support.webp)
![Send feedback](/images/projects/yardpilot/screens/app-send-feedback.webp)
![Send feedback, signed out](/images/projects/yardpilot/screens/app-send-feedback-signed-out.webp)
![Feedback sent](/images/projects/yardpilot/screens/app-feedback-sent.webp)
![Report a problem](/images/projects/yardpilot/screens/app-report-a-problem.webp)
![Report a problem, error](/images/projects/yardpilot/screens/app-report-a-problem-error.webp)
![Report a problem, signed out](/images/projects/yardpilot/screens/app-report-a-problem-signed-out.webp)
![Report sent](/images/projects/yardpilot/screens/app-report-sent.webp)
![About](/images/projects/yardpilot/screens/app-about.webp)
![Terms of use](/images/projects/yardpilot/screens/app-terms-of-use.webp)
![Privacy policy](/images/projects/yardpilot/screens/app-privacy-policy.webp)
![Open source licenses](/images/projects/yardpilot/screens/app-open-source-licenses.webp)

</details>

## The office panel

### What it is for

The office panel is where the people in the yard office see the whole yard at once and decide.

Porters work on their phones, one task at a time.

The office sees every zone, every porter and every vehicle on one screen, and turns what it sees into tasks.

It is a **web panel in Angular**, built for a desktop browser first, with tablet and phone layouts and a light and a dark theme.

Four roles use it:

| Role | What they can do in the panel |
|---|---|
| **Viewer** | Sees everything, changes nothing. |
| **Dispatcher** | Creates, assigns and cancels tasks, manages vehicles, resolves alerts, edits and publishes the yard map, manages porters. Settings for security are read-only. |
| **Yard manager** | Everything the dispatcher does, plus the team (invite people, change roles) and the security and sign-in settings. |
| **Admin** | Everything the manager does, and can open any yard through a yard switcher. The admin also creates office users and resets passwords, since there is no self-service reset. |

Porters, managers, dispatchers and viewers belong to one yard.

Only the admin works across yards.

The panel hides what a role cannot use, and the server enforces the same rules.

Porters do not sign in here: they use the phone app.

### A tour by area

The sidebar has seven areas plus Settings and Account.

Each area has one job: the overview only shows the live map, the numbers live in Insights, and the decisions live in Alerts.

The screens below follow that order.

In the carousel, use the **Desktop**, **Tablet** and **Phone** tabs to see the same screens at the three widths.

![Sign in](/images/projects/yardpilot/web/sign-in.webp)
![Sign in (tablet)](/images/projects/yardpilot/web/tablet-sign-in.webp)
![Sign in (phone width)](/images/projects/yardpilot/web/mobile-sign-in.webp)
![Sign in: Sign in error](/images/projects/yardpilot/web/sign-in-error.webp)
![Sign in: Sign in, offline](/images/projects/yardpilot/web/sign-in-offline.webp)
![Sign in: Sign in, account locked](/images/projects/yardpilot/web/sign-in-locked.webp)
![Sign in: Sign in, SSO not linked](/images/projects/yardpilot/web/sign-in-sso-not-linked.webp)
![Sign in: Sign in, SSO redirect](/images/projects/yardpilot/web/sign-in-sso-redirect.webp)
![Sign in: Forgot password](/images/projects/yardpilot/web/sign-in-forgot-password.webp)
![Sign in: Forgot password, fixed](/images/projects/yardpilot/web/sign-in-forgot-password-fixed.webp)
![Sign in: Contact support](/images/projects/yardpilot/web/sign-in-contact-support.webp)
![Sign in: Privacy policy](/images/projects/yardpilot/web/sign-in-privacy-policy.webp)
![Sign in: Session expired](/images/projects/yardpilot/web/session-expired.webp)
![Overview: Operations overview](/images/projects/yardpilot/web/overview.webp)
![Operations overview (tablet)](/images/projects/yardpilot/web/tablet-overview.webp)
![Operations overview (phone width)](/images/projects/yardpilot/web/mobile-overview.webp)
![Overview: Zoomed in, plan view](/images/projects/yardpilot/web/overview-zoomed-in-plan-view.webp)
![Overview: Zoomed in](/images/projects/yardpilot/web/overview-zoomed-in.webp)
![Overview: Zone detail](/images/projects/yardpilot/web/zone-detail.webp)
![Zone detail (tablet)](/images/projects/yardpilot/web/tablet-zone-detail.webp)
![Zone detail (phone width)](/images/projects/yardpilot/web/mobile-zone-detail.webp)
![Overview: Spot detail, car parked](/images/projects/yardpilot/web/overview-spot-detail-car-parked.webp)
![Overview: Spot detail, free spot](/images/projects/yardpilot/web/overview-spot-detail-free-spot.webp)
![Overview: Spot detail, blocked](/images/projects/yardpilot/web/overview-spot-detail-blocked.webp)
![Overview: Map error](/images/projects/yardpilot/web/overview-map-error.webp)
![Overview: Map notice](/images/projects/yardpilot/web/overview-map-notice.webp)
![Overview: Live paused](/images/projects/yardpilot/web/overview-live-paused.webp)
![Overview: Empty, new yard](/images/projects/yardpilot/web/overview-empty-new-yard.webp)
![Overview: Loading](/images/projects/yardpilot/web/overview-loading.webp)
![Dispatch: Dispatch board](/images/projects/yardpilot/web/dispatch-board.webp)
![Dispatch board (tablet)](/images/projects/yardpilot/web/tablet-dispatch-board.webp)
![Dispatch board (phone width)](/images/projects/yardpilot/web/mobile-dispatch-board.webp)
![Dispatch: Table view](/images/projects/yardpilot/web/dispatch-table.webp)
![Dispatch table (tablet)](/images/projects/yardpilot/web/tablet-dispatch-table.webp)
![Dispatch table (phone width)](/images/projects/yardpilot/web/mobile-dispatch-table.webp)
![Dispatch: Vehicles by stage](/images/projects/yardpilot/web/dispatch-board-vehicles-by-stage.webp)
![Dispatch: Bulk assign](/images/projects/yardpilot/web/dispatch-board-bulk-assign.webp)
![Dispatch: Drag to assign](/images/projects/yardpilot/web/dispatch-board-drag-to-assign.webp)
![Dispatch: New task](/images/projects/yardpilot/web/new-task.webp)
![New task (tablet)](/images/projects/yardpilot/web/tablet-new-task.webp)
![New task (phone width)](/images/projects/yardpilot/web/mobile-new-task.webp)
![Dispatch: New task, to a spot](/images/projects/yardpilot/web/desktop-new-task-to-a-spot.webp)
![Dispatch: New task, to workshop](/images/projects/yardpilot/web/desktop-new-task-to-workshop.webp)
![Dispatch: New task, to workshop, map shape](/images/projects/yardpilot/web/desktop-new-task-to-workshop-map-shape.webp)
![Dispatch: New task, form error](/images/projects/yardpilot/web/desktop-new-task-form-error.webp)
![Dispatch: Task detail](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail.webp)
![Dispatch: Task detail, to an area](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail-to-an-area.webp)
![Dispatch: Task detail, created by YardPilot](/images/projects/yardpilot/web/desktop-dispatch-board-task-detail-created-by-yardpilot.webp)
![Dispatch: Empty](/images/projects/yardpilot/web/desktop-dispatch-board-empty.webp)
![Dispatch: Loading](/images/projects/yardpilot/web/desktop-dispatch-board-loading.webp)
![Dispatch: Error](/images/projects/yardpilot/web/desktop-dispatch-board-error.webp)
![Inventory: Vehicle inventory](/images/projects/yardpilot/web/inventory.webp)
![Vehicle inventory (tablet)](/images/projects/yardpilot/web/tablet-inventory.webp)
![Vehicle inventory (phone width)](/images/projects/yardpilot/web/mobile-inventory.webp)
![Inventory: Filtered](/images/projects/yardpilot/web/desktop-inventory-filtered.webp)
![Inventory: Bulk actions and columns](/images/projects/yardpilot/web/desktop-inventory-bulk-and-columns.webp)
![Inventory: No results](/images/projects/yardpilot/web/desktop-inventory-no-results.webp)
![Inventory: Empty, new yard](/images/projects/yardpilot/web/desktop-inventory-empty-new-yard.webp)
![Inventory: Loading](/images/projects/yardpilot/web/desktop-inventory-loading.webp)
![Inventory: Error](/images/projects/yardpilot/web/desktop-inventory-error.webp)
![Inventory: Vehicle panel](/images/projects/yardpilot/web/vehicle-panel.webp)
![Vehicle panel (tablet)](/images/projects/yardpilot/web/tablet-vehicle-panel.webp)
![Vehicle panel (phone width)](/images/projects/yardpilot/web/mobile-vehicle-panel.webp)
![Inventory: Vehicle panel, loading](/images/projects/yardpilot/web/desktop-vehicle-panel-loading.webp)
![Inventory: Vehicle panel, photos](/images/projects/yardpilot/web/desktop-vehicle-panel-photos.webp)
![Inventory: Photo viewer](/images/projects/yardpilot/web/desktop-inventory-photo-viewer.webp)
![Inventory: Vehicle panel, in workshop](/images/projects/yardpilot/web/desktop-vehicle-panel-in-workshop.webp)
![Inventory: Vehicle panel, sold](/images/projects/yardpilot/web/desktop-vehicle-panel-sold.webp)
![Inventory: Add vehicle](/images/projects/yardpilot/web/desktop-inventory-add-vehicle.webp)
![Inventory: Add vehicle, VIN not looked up](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-vin-not-looked-up.webp)
![Inventory: Add vehicle, VIN already in yard](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-vin-in-yard.webp)
![Inventory: Add vehicle, form error](/images/projects/yardpilot/web/desktop-inventory-add-vehicle-form-error.webp)
![Inventory: Vehicle added](/images/projects/yardpilot/web/desktop-inventory-vehicle-added.webp)
![Inventory: Vehicle added, fixed](/images/projects/yardpilot/web/desktop-inventory-vehicle-added-fixed.webp)
![Inventory: Edit vehicle](/images/projects/yardpilot/web/desktop-inventory-edit-vehicle.webp)
![Inventory: Edit vehicle, form error](/images/projects/yardpilot/web/desktop-inventory-edit-vehicle-form-error.webp)
![Inventory: Remove vehicle](/images/projects/yardpilot/web/desktop-inventory-remove-vehicle.webp)
![Alerts](/images/projects/yardpilot/web/alerts.webp)
![Alerts (tablet)](/images/projects/yardpilot/web/tablet-alerts.webp)
![Alerts (phone width)](/images/projects/yardpilot/web/mobile-alerts.webp)
![Alerts: Alerts, sync](/images/projects/yardpilot/web/desktop-alerts-sync.webp)
![Alerts: Alerts, sync failed](/images/projects/yardpilot/web/desktop-alerts-sync-failed.webp)
![Alerts: Overdue task](/images/projects/yardpilot/web/desktop-alerts-overdue-task.webp)
![Alerts: VIN already in yard](/images/projects/yardpilot/web/desktop-alerts-vin-already-in-yard.webp)
![Alerts: Mark as found](/images/projects/yardpilot/web/desktop-alerts-mark-as-found.webp)
![Alerts: Empty](/images/projects/yardpilot/web/desktop-alerts-empty.webp)
![Alerts: Loading](/images/projects/yardpilot/web/desktop-alerts-loading.webp)
![Alerts: Error](/images/projects/yardpilot/web/desktop-alerts-error.webp)
![Insights](/images/projects/yardpilot/web/insights.webp)
![Insights (tablet)](/images/projects/yardpilot/web/tablet-insights.webp)
![Insights (phone width)](/images/projects/yardpilot/web/mobile-insights.webp)
![Insights: Porters](/images/projects/yardpilot/web/desktop-insights-porters.webp)
![Insights: Tasks](/images/projects/yardpilot/web/desktop-insights-tasks.webp)
![Insights: Empty](/images/projects/yardpilot/web/desktop-insights-empty.webp)
![Insights: Loading](/images/projects/yardpilot/web/desktop-insights-loading.webp)
![Insights: Error](/images/projects/yardpilot/web/desktop-insights-error.webp)
![Map editor: Yard map editor](/images/projects/yardpilot/web/map-editor.webp)
![Yard map editor (tablet)](/images/projects/yardpilot/web/tablet-map-editor.webp)
![Yard map editor (phone width)](/images/projects/yardpilot/web/mobile-map-editor.webp)
![Map editor: Empty yard](/images/projects/yardpilot/web/desktop-map-editor-empty-yard.webp)
![Map editor: Loading](/images/projects/yardpilot/web/desktop-map-editor-loading.webp)
![Map editor: Zoom levels](/images/projects/yardpilot/web/desktop-map-editor-zoom-levels.webp)
![Map editor: Occupancy](/images/projects/yardpilot/web/desktop-map-editor-occupancy.webp)
![Map editor: Presets and layers](/images/projects/yardpilot/web/desktop-map-editor-presets-and-layers.webp)
![Map editor: Layers search](/images/projects/yardpilot/web/desktop-map-editor-layers-search.webp)
![Map editor: Plan view, map hidden](/images/projects/yardpilot/web/desktop-map-editor-plan-view.webp)
![Map editor: Zone or area?](/images/projects/yardpilot/web/desktop-map-editor-zone-or-area-popover.webp)
![Map editor: Drawing a zone](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-zone.webp)
![Map editor: Drawing a zone, rows](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-zone-rows.webp)
![Map editor: Zone grid](/images/projects/yardpilot/web/desktop-map-editor-zone-grid.webp)
![Map editor: Zone drawn](/images/projects/yardpilot/web/desktop-map-editor-zone-drawn.webp)
![Map editor: Rows and columns](/images/projects/yardpilot/web/desktop-map-editor-rows-and-columns.webp)
![Map editor: Fill this zone](/images/projects/yardpilot/web/desktop-map-editor-fill-this-zone.webp)
![Map editor: Block fill](/images/projects/yardpilot/web/desktop-map-editor-block-fill.webp)
![Map editor: Block fill, use preset](/images/projects/yardpilot/web/desktop-map-editor-block-fill-use-preset.webp)
![Map editor: Block fill, spots in the way](/images/projects/yardpilot/web/desktop-map-editor-block-fill-spots-in-the-way.webp)
![Map editor: Block fill, rotate handle](/images/projects/yardpilot/web/desktop-map-editor-block-fill-rotate-handle.webp)
![Map editor: Zone panel, rows tab](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-rows-tab.webp)
![Map editor: Precision](/images/projects/yardpilot/web/desktop-map-editor-precision.webp)
![Map editor: Change the angle](/images/projects/yardpilot/web/desktop-map-editor-change-the-angle.webp)
![Map editor: Curved street](/images/projects/yardpilot/web/desktop-map-editor-curved-street.webp)
![Map editor: Row mirrored](/images/projects/yardpilot/web/desktop-map-editor-row-mirrored.webp)
![Map editor: Dragging a row](/images/projects/yardpilot/web/desktop-map-editor-dragging-a-row.webp)
![Map editor: Drawing a street](/images/projects/yardpilot/web/desktop-map-editor-drawing-a-street.webp)
![Map editor: Street placed](/images/projects/yardpilot/web/desktop-map-editor-street-placed.webp)
![Map editor: Drawing an area](/images/projects/yardpilot/web/desktop-map-editor-drawing-an-area.webp)
![Map editor: Service area, pick a kind](/images/projects/yardpilot/web/desktop-map-editor-service-area-pick-a-kind.webp)
![Map editor: Service area, new kind](/images/projects/yardpilot/web/desktop-map-editor-service-area-new-kind.webp)
![Map editor: Service area, edit kind](/images/projects/yardpilot/web/desktop-map-editor-service-area-edit-kind.webp)
![Map editor: Service area, delete a kind](/images/projects/yardpilot/web/desktop-map-editor-service-area-delete-kind.webp)
![Map editor: Service area, custom kind on the map](/images/projects/yardpilot/web/desktop-map-editor-service-area-custom-kind.webp)
![Map editor: Obstacles and no parking](/images/projects/yardpilot/web/desktop-map-editor-obstacles-and-no-parking.webp)
![Map editor: Add obstacle, type and shape](/images/projects/yardpilot/web/desktop-map-editor-add-obstacle.webp)
![Map editor: Obstacle placed](/images/projects/yardpilot/web/desktop-map-editor-obstacle-placed.webp)
![Map editor: Add gate](/images/projects/yardpilot/web/desktop-map-editor-add-gate.webp)
![Map editor: Add no parking](/images/projects/yardpilot/web/desktop-map-editor-add-no-parking.webp)
![Map editor: Zone panel, code](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code.webp)
![Map editor: Zone panel, code in use](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-in-use.webp)
![Map editor: Zone panel, code taken, another one used](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-taken.webp)
![Map editor: Zone panel, code rejected](/images/projects/yardpilot/web/desktop-map-editor-zone-panel-code-rejected.webp)
![Map editor: Rename the zone?](/images/projects/yardpilot/web/desktop-map-editor-rename-the-zone.webp)
![Map editor: Box select](/images/projects/yardpilot/web/desktop-map-editor-box-select.webp)
![Map editor: Several selected](/images/projects/yardpilot/web/desktop-map-editor-several-selected.webp)
![Map editor: Overlap chooser](/images/projects/yardpilot/web/desktop-map-editor-overlap-chooser.webp)
![Map editor: Tool blocked](/images/projects/yardpilot/web/desktop-map-editor-tool-blocked.webp)
![Map editor: Keyboard shortcuts](/images/projects/yardpilot/web/desktop-map-editor-keyboard-shortcuts.webp)
![Map editor: Validation error](/images/projects/yardpilot/web/desktop-map-editor-validation-error.webp)
![Map editor: Validation error, spot numbers and codes](/images/projects/yardpilot/web/desktop-map-editor-validation-error-spot-numbers.webp)
![Map editor: Publish](/images/projects/yardpilot/web/desktop-map-editor-publish.webp)
![Map editor: Published](/images/projects/yardpilot/web/desktop-map-editor-published.webp)
![Map editor: Discard the draft?](/images/projects/yardpilot/web/desktop-map-editor-discard-the-draft.webp)
![Porters](/images/projects/yardpilot/web/porters.webp)
![Porters (tablet)](/images/projects/yardpilot/web/tablet-porters.webp)
![Porters (phone width)](/images/projects/yardpilot/web/mobile-porters.webp)
![Porters: Porter detail](/images/projects/yardpilot/web/desktop-porters-porter-detail.webp)
![Porters: Add porter](/images/projects/yardpilot/web/desktop-porters-add-porter.webp)
![Porters: Add porter, error](/images/projects/yardpilot/web/desktop-porters-add-porter-error.webp)
![Porters: Porter added](/images/projects/yardpilot/web/desktop-porters-porter-added.webp)
![Porters: Edit porter](/images/projects/yardpilot/web/desktop-porters-edit-porter.webp)
![Porters: Remove porter](/images/projects/yardpilot/web/desktop-porters-remove-porter.webp)
![Porters: Porter removed](/images/projects/yardpilot/web/desktop-porters-porter-removed.webp)
![Porters: Empty](/images/projects/yardpilot/web/desktop-porters-empty.webp)
![Porters: Loading](/images/projects/yardpilot/web/desktop-porters-loading.webp)
![Porters: Error](/images/projects/yardpilot/web/desktop-porters-error.webp)
![Settings: Settings, yard](/images/projects/yardpilot/web/settings-yard.webp)
![Yard settings (tablet)](/images/projects/yardpilot/web/tablet-settings-yard.webp)
![Yard settings (phone width)](/images/projects/yardpilot/web/mobile-settings-yard.webp)
![Settings: Settings, yard saved](/images/projects/yardpilot/web/desktop-settings-yard-saved.webp)
![Settings: Settings, yard form error](/images/projects/yardpilot/web/desktop-settings-yard-form-error.webp)
![Settings: Settings, tasks and alerts](/images/projects/yardpilot/web/desktop-settings-tasks-and-alerts.webp)
![Settings: Settings, notifications](/images/projects/yardpilot/web/desktop-settings-notifications.webp)
![Settings: Settings, security and sign-in](/images/projects/yardpilot/web/desktop-settings-security-and-sign-in.webp)
![Settings: Settings, team](/images/projects/yardpilot/web/desktop-settings-team.webp)
![Settings: Team, edit person](/images/projects/yardpilot/web/desktop-settings-team-edit-person.webp)
![Settings: Team, remove person](/images/projects/yardpilot/web/desktop-settings-team-remove-person.webp)
![Settings: Team, person removed](/images/projects/yardpilot/web/desktop-settings-team-person-removed.webp)
![Settings: Team, no permission](/images/projects/yardpilot/web/desktop-settings-team-no-permission.webp)
![Settings: Settings, loading](/images/projects/yardpilot/web/desktop-settings-loading.webp)
![Notifications and menus: Yard switcher](/images/projects/yardpilot/web/desktop-yard-switcher.webp)
![Notifications and menus: Profile menu](/images/projects/yardpilot/web/desktop-profile-menu.webp)
![Notifications and menus: Notifications panel](/images/projects/yardpilot/web/desktop-notifications-panel.webp)
![Notifications and menus: Notifications panel, empty](/images/projects/yardpilot/web/desktop-notifications-panel-empty.webp)
![Notifications and menus: Notifications panel, loading](/images/projects/yardpilot/web/desktop-notifications-panel-loading.webp)
![Notifications and menus: Notifications panel, error](/images/projects/yardpilot/web/desktop-notifications-panel-error.webp)
![System states: 404 page not found](/images/projects/yardpilot/web/desktop-system-404.webp)
![System states: 404, no navigation](/images/projects/yardpilot/web/desktop-system-404-no-navigation.webp)
![System states: 403 no permission](/images/projects/yardpilot/web/desktop-system-403.webp)
![System states: 500 server error](/images/projects/yardpilot/web/desktop-system-500.webp)
![System states: Maintenance](/images/projects/yardpilot/web/desktop-system-maintenance.webp)
![System states: Offline](/images/projects/yardpilot/web/desktop-system-offline.webp)
![Account and search: My profile](/images/projects/yardpilot/web/desktop-account-my-profile.webp)
![Account and search: Help and support](/images/projects/yardpilot/web/desktop-account-help-and-support.webp)
![Account and search: Sign out](/images/projects/yardpilot/web/desktop-account-sign-out.webp)
![Account and search: Search](/images/projects/yardpilot/web/desktop-search.webp)
![Account and search: Search, several results](/images/projects/yardpilot/web/desktop-search-several-results.webp)
![Account and search: Search, loading](/images/projects/yardpilot/web/desktop-search-loading.webp)
![Account and search: Search, no results](/images/projects/yardpilot/web/desktop-search-no-results.webp)
![Account and search: Keyboard shortcuts](/images/projects/yardpilot/web/desktop-account-keyboard-shortcuts.webp)

#### Operations overview

The home screen is a **live map of the yard**: satellite imagery with the yard plan drawn over it.

Zones are coloured by how full they are, porters appear as moving markers, and task destinations and exit areas are marked.

Clicking a zone opens a side panel with its rows, free spots and most recent vehicles; from close zoom, a spot panel shows the single spot.

A layers menu switches between satellite plus plan, satellite only and plan only.

The office decides nothing here by clicking; it reads the yard.

Porter positions arrive in batches, so each marker shows a last known position with its time.

A "Live" chip in the top bar says whether updates are flowing.

#### Dispatch board

This is where work is handed out.

Tasks appear in three views: a **board** (Pending, Assigned, In progress, Done), a **table** with reason, route, porter and due time, and a **vehicles by stage** view.

The board has an extra column, "Porters on shift": dropping a task card on a porter assigns it.

The office can create a task to a spot, an exit area, the workshop or the auction, assign one or many tasks at once, reassign, cancel, and open a detail drawer.

Visible rules: a porter holds at most five open tasks (the design makes it configurable, the backend uses a fixed five today), and tasks are not sent to offline porters unless a setting allows it.

The "nearest" suggestion in the real backend picks the least loaded online porter, not the geographically nearest one.

#### Vehicle inventory

Every vehicle in the yard, with a status chip, filters, a column chooser, CSV export and bulk status change.

The office adds, edits and removes vehicles.

A vehicle is added by typing its 17-character VIN, which is decoded to pre-fill the form; a VIN cannot be in the yard twice.

There is no external inventory feed.

Opening a vehicle shows its location on a small map, keys, check-in photos, movement history and its tasks, with the actions "Create move task" and "Send to exit area".

A printable **VIN tag** is designed with a QR code and a barcode; the real backend currently returns the tag as plain text.

#### Alerts

The decisions the office must take: a car not found, a VIN already in the yard, an overdue task, a phone offline with changes waiting, a zone almost full.

Each alert has a small map and a timeline.

The dispatcher can ask a porter to check, mark a car as found, or resolve the alert.

Only field reports (a porter reporting a car not found) raise alerts for real; overdue, offline-phone and zone-full alerts exist only as seeded rows.

#### Insights

The numbers, kept apart from the map.

Three tabs (Yard, Tasks, Porters), three ranges (today, 7 days, 30 days) and a zone filter.

Cards and charts show check-ins by hour, tasks finished by hour on time versus late, occupancy by zone and days on the lot.

#### Yard map editor

The yard is drawn as **versions**.

The editor works on a draft: zones, rows, spots, streets, gates, obstacles, no-parking areas, service areas and exit areas, with snapping, block fill, undo and redo.

The draft is saved automatically and compared with the published version; nothing changes for the phones until someone presses **Publish**, which is blocked while the plan has errors such as overlapping zones.

A published version never changes, so a task started on one version can finish on it.

The editor is for desktop and landscape tablet only.

The map editor's draft and publish flow, seen from the office:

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

#### Porters

The roster with each porter's status, current task, last sync and the number of changes not yet uploaded from their phone.

A drawer shows one porter.

The office can add, edit and remove porters and reset a password.

#### Settings and account

Settings has five pages: yard, tasks and alerts (due defaults, open tasks per porter, thresholds), notifications, team and security, each with a bar to save or discard.

Team and security are limited to the yard manager and the admin.

Account holds the profile (with the theme choice), help and keyboard shortcuts.

Search, the notifications panel and the profile menu open from the top bar, and sign-in has states for a locked account, offline and an expired session.

### Three widths, two themes

| | Desktop (from 1280 px) | Tablet (768 to 1279) | Phone (up to 767) |
|---|---|---|---|
| Navigation | Sidebar, always open | Icon rail | Top bar with menu, search and bell |
| Detail panels | Side panel next to the content | Opens over the content with a scrim | Full-screen page with a back button |
| Tables | Full grid | Fewer columns | Cards |
| Dispatch board | Four columns plus porters | Two columns, scroll sideways | One column at a time, in tabs |
| Map editor | Full editor | Landscape only | Read-only map and a notice |

Everything is designed in a **light and a dark theme** with the same layout; the carousel shows the dark version when the blog is in dark mode.

### Status

The panel is **built**: every area has a page, in three widths and two themes.

By default it runs on **sample data**, where any password signs in and changes are forgotten on reload.

It can be pointed at the real backend, but it has **not been run against that backend as a whole**, and some services answer with seeded or simplified data (occupancy, insights, notifications).

The panel is built against one written contract of the API, which is also the source of the sample data and of the code that talks to the server.

Notice that the same screens run on sample data or on the real backend, and that the build fails if the client drifts from the contract.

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

The live updates are a complete client, shown in sample mode by replaying 14 recorded events; the real backend has **no live publisher yet**, so no events arrive in real mode.

Only field reports create real alerts; the overdue, offline-phone and full-zone alerts are seeded.

Photos are not uploaded to a store, single sign-on is simulated, and the panel does not refresh sessions yet.

Without a Google Maps key the plan is drawn on a plain background.

The panel is covered by about 1,900 automated unit tests, plus browser tests that open every area at three widths and check that nothing overlaps or is cut off.

## Behind the scenes: backend, data and status

This part is for the reader who wants to know what stands behind the screens: what the server does, what it keeps, and how much of it is real today.

The short version: the server and its databases exist and answer every question the contract describes, but the phone app and the office panel are not yet wired to them end to end.

### The backend in plain words

The backend is **five small services behind one address**.

The app and the panel only ever talk to that single entry point, which forwards each request to the service that owns the answer.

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

Notice that each service has its own data, and that the solid lines are what runs today.

The only call between services is the dashed one: the others ask Identity for its public key to check sign-in tokens.

The two other dashed lines are planned, not built.

**The decision: split by who owns which facts.**

The project's architecture gave each service its own data, and nobody else may read or change it.

The one exception to a clean split is Operations: everything a phone's batch of changes touches (vehicles, tasks, alerts, spots) lives together, so that batch could be saved as one unit.

The only call between services today is the others fetching the public key from Identity to check sign-in tokens.

The cost is honest and the project's own verdict is that the split is debatable for a single yard: five programs to run on a laptop, copies of shared facts that can drift apart (Operations keeps its own copy of the map, for example), and the glue between services that is not built yet.

A single service with five modules would have been simpler.

### The contract comes first

Before any code, the project wrote **one API contract** that describes everything the app and the panel can ask the server: **124 operations**, each with its inputs, its answers, its errors and who may call it.

It also records which operations belong to the panel only (90), to the app only (13) and to both (21), and which office roles may use each one.

From that single file the project produced everything else.

The app and the panel were built against **sample data** generated from the contract (one scenario: a yard in Orlando on one December afternoon, with its map, vehicles, porters, tasks and alerts that agree with each other), and the server's interfaces were generated from the same file.

Because the three parts share one file, a change to the contract breaks the build of whoever has not caught up, instead of surfacing as a bug in production.

What the sample data and the checks give:

- **A working demo before a server existed.** The app and the panel ran fully on the sample scenario.
- **A check that the samples are valid.** Every sample answer is verified against the contract, and the answers are checked against each other (the same zone shows the same figures everywhere).
- **A server that cannot drift quietly.** Routing to the five services is generated from the contract, and the pipeline fails if the committed copy differs.

The contract is still called a proposal, and a running list of what the panel needed that it does not give yet is kept (about thirty items, mostly map details, settings and a few missing fields).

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

Notice that the contract is the only hand-written source: the sample answers, the panel's types and the server's interfaces are all derived from it, and the validator checks the samples against it.

| Area | What it covers |
|---|---|
| **Identity** | Signing in, sessions, my profile, security settings, the office team, support requests from the sign-in screen |
| **Yard and map** | The yard, its published map, the map editor with draft, validation and publish, yard settings |
| **Vehicles and tasks** | Check-in lookups, vehicles and their history, tasks (create, assign, cancel), alerts, porters, spots and occupancy |
| **Sync from the phone** | The device's changes, pulling what changed on the server, position and heartbeat from each device |
| **Notifications and live updates** | The office user's notifications and a live channel with 17 kinds of event |
| **Insights** | The yard, tasks and porters tabs and the CSV export |

#### Three flows, as the backend sees them

The first flow is a porter's phone sending what it did while offline.

Notice that each change carries its own identifier, so a repeat of the same change gets the first answer back instead of being applied twice, and that a change can end as applied, applied with an alert, or failed.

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

The second flow is a dispatcher creating a task and assigning it.

Notice the rules a user can see: the vehicle must exist and have no open task, and a porter who is offline or already has 5 open tasks is refused.

Assigning "the nearest porter" actually picks the least loaded one.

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

The third flow is a manager publishing a new map.

Notice that the draft is checked twice, that a draft based on an old version is refused, and that publishing is one all-or-nothing step: the new version, its rollout record and an event for later are saved together, then the draft is deleted.

Nobody reads that event yet, so phones are not told.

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

### The data in plain language

The system keeps a small set of things, and the diagram shows the main ones.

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

A **yard** has zones, a **zone** has spots, and a **vehicle** sits in a spot.

A **task** moves one vehicle and belongs to one porter, an **alert** says something is wrong with a vehicle or a task, and a **device** is the phone a porter carries.

Around them are the **map versions** the yard publishes (the phones download the current one) and the **sync changes** that phones send, each recorded with its result so a repeat is recognised.

Two rules the database itself refuses: a VIN cannot be in the same yard twice, and an email or Employee ID cannot be used twice.

**One database per service** is a decision with a visible price.

Each service has its own database and its own login, and the database server refuses a connection to any other service's database.

A foreign key never crosses databases, so a few facts are copied (Operations keeps its own yard record) and linked by agreement instead of by key.

A vehicle's place on the map is stored as real map shapes: each zone and each spot is a polygon in real-world coordinates, with a center point.

That is why the same record can be drawn on the satellite map and answer "which spot is this".

#### The model, service by service

Each diagram below is one service's database, with the columns that help a reader understand the model.

Notice what each database refuses by itself: a duplicate email, a second VIN in a yard, a second map draft for one yard.

**Identity.**

People are accounts, either office users or porters, tied to the yards they may open.

Sessions keep only a hash of the token, and the sign-in history and lockout counters stay private to this service.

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

**Yard.**

The yard keeps its published map versions, the history, how many phones have updated to each one, and at most one draft.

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

**Operations.**

This is the daily work, and the only place that stores map shapes.

Notice the history rows (damages, task activity, alert timeline): nothing is overwritten without a trace.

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

**Notify and Insights.**

These two are the smallest: notifications per recipient, and one stored set of numbers per analytics tab.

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

Notice that the migrations are the only way the structure changes, and that a migration that already ran is never edited: a change is a new one.

Every database also has the two outbox tables for events, even though nothing reads them yet.

### What is real, what is sample data, what is missing

| Part | Working | Sample data | Designed only | Planned |
|---|---|---|---|---|
| **Phone app** | Check-in, tasks, the Move flow, map, a local queue of changes, VIN scan and check-digit rules on the device | Every data source is a fake over the sample files; the sync sender is a stub; porter sign-in accepts any ID | Token refresh, any call to the backend, task delivery | Real backend calls, push for new tasks |
| **Office panel** | Against the real services: sign-in, inventory, task board, alerts, settings, team, map editor, help desk | By default it runs on the sample scenario; the live channel replays a recorded sequence | A place for support requests to land | Token refresh, deploy path |
| **Backend** | All 124 operations over real databases; password sign-in with lockout; roles from the contract; PostGIS spot queries | Occupancy, overview, insights, notifications and most alerts are seeded; company sign-in is simulated; photo upload returns a made-up address | Rules or timers for late, offline and full-zone alerts | Push, a live publisher, object storage, a second yard |
| **Database** | Five databases, versioned migrations, outbox tables | Seeded from the sample scenario | | A relay that reads the outbox |
| **Landing page** | Nothing is built | | The full page and product pages | Build and publish |
| **CI** | Pipelines for app, panel, backend and database on every pull request, and an Android release | | | |

Some details a careful reader should know:

- **Alerts.** Only field reports from the phone create alerts (car not found, found elsewhere, spot taken, VIN already in the yard). Overdue tasks, offline phones and full zones appear only as seeded rows.
- **Assignment.** The backend gives a task to the least loaded porter, not the nearest one.
- **Sync.** A batch of changes from the phone is not saved as one unit, and the rule "the phone wins once the porter touched a record" is decided but not implemented on the server.
- **VIN tag.** The backend returns a simple label with the code and the VIN as text; the QR code and barcode are only in the design.
- **Wiring.** The parts are **not connected end to end**: a change on the phone does not reach the panel, a task does not reach a phone, and a map publish does not reach the phones.

What a demo can truthfully show: the panel on the sample scenario, the panel against the real services (the strongest honest demo), the phone on the sample scenario, and the server alone with its tests.

### Quality

- **Backend:** 77 integration tests run against a real PostGIS in a container, not an in-memory stand-in, with test names that state behaviour ("a zone that still has cars cannot be deleted").
- **App:** about 1,600 automated tests, run in both light and dark themes.
- **Panel:** about 1,900 unit and component tests, plus browser tests that look for overlapping elements and clipped text at desktop, tablet and phone widths.
- **No test crosses two parts.** A phone payload is never sent to the real server in a test, which is the missing proof.
- **Pipelines on every pull request:** one each for the app, the panel, the backend and the database. They check formatting, types, tests and a production build, confirm that generated files match the contract, scan for leaked secrets and vulnerable dependencies, and apply every database migration to a fresh database. A separate pipeline builds the Android release. Every gate runs to the end, so the pull request comment lists all failures at once.
- **Architecture rules checked by scripts:** the app's domain layer cannot depend on the screen layer, no feature of the panel imports another feature, and a migration that has already run cannot be edited. People forget, and a script does not.
- **Not everything planned is built.** Some ideas exist only as proposals, and the status table above is the check.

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

Notice that the comment is posted by a separate step, so the code of a pull request never gets write access.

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
