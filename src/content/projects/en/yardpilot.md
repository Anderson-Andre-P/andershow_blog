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

- **Parts:** a Flutter app for Android and iOS, an Angular office panel, five Kotlin and Spring Boot services, five PostgreSQL and PostGIS databases, an OpenAPI contract and a landing page (designed, not built).
- **The contract:** 124 operations on 98 paths, in 19 tags, with 216 schemas. The app, the panel and the backend are all built against that one file.
- **The design:** one FigCraft file with the design system, the app, the panel in desktop, tablet and phone widths, and the landing page, all in light and dark.
- **Offline first:** the app saves every change on the phone first, with the time it happened, and uploads it later in batches.
- **Quality:** 77 integration tests on a real PostGIS, about 1,630 test cases in the app and about 1,910 in the panel (counted from the source), Playwright end-to-end tests and 10 GitHub Actions workflows.
- **Written decisions:** 91 architecture decision records, and 1,396 commits between 2026-12-10 and 2026-12-22.

**Honest status.** Every part exists and is tested on its own, but the parts are **not wired together end to end yet**. The app runs on fake repositories that read bundled mock data, the panel runs on mocks by default and can be pointed at the real services, and the backend implements all 124 operations with some seeded or simplified answers, with no push, no live publisher and no object storage. No test crosses two parts. I say this up front because the point of this case study is to show how the system is designed and built, and to be exact about what runs today.

### What the product does

What the product is designed to do (the status above says which parts run today):

- **Check-in:** the porter scans the VIN, confirms the vehicle, takes the condition photos and the vehicle is stored. Each vehicle has a VIN tag in the design (QR code and barcode); the backend returns a simple SVG with the tag code and the VIN as text.
- **Tasks:** the office creates Move tasks and assigns them to porters, who see them on their phones and complete them step by step.
- **Live yard:** a satellite map with zones, rows, spots and occupancy, and the porters on it (on mocks; the real backend sends no live events).
- **Offline first:** the app keeps working with no signal, and nothing is lost.
- **Alerts:** a car not found, a car found elsewhere, a spot taken and a VIN already in the yard (raised by the phone's changes), plus overdue tasks, offline phones and full zones in the design and the seed, decided by the office.

### How to read this case study

- [Requirements](#requirements): the functional and non-functional requirements, each with its real status.
- [Product and architecture](#product-and-architecture): the product, the vehicle lifecycle, the architecture and the design process.
- [The porter app (Flutter)](#the-porter-app-flutter): the Flutter app, Clean Architecture with Bloc, and the offline-first outbox.
- [The office panel (Angular)](#the-office-panel-angular): the Angular panel, the generated API client, mocks versus real services, and responsive design.
- [The landing page](#the-landing-page): the landing page, designed and documented.
- [The backend (Kotlin and Spring Boot)](#the-backend-kotlin-and-spring-boot): the five Kotlin services, NGINX, and the flows implemented in code.
- [Data model and API contract](#data-model-and-api-contract): the databases, the ER diagrams and the OpenAPI contract with its data models.
- [How it is built and verified](#how-it-is-built-and-verified): CI/CD, tests, conventions, and an honest status matrix.

## Requirements

Each requirement below has a status taken from the code: **Working** (the code does it and a test or a real call backs it), **Mocked** (it runs on bundled or intercepted mock data, or on seeded rows), **Planned** (written in the docs or the ADRs, not built) or **Design only** (drawn in the design file, no code). Where the docs and the code differ, the table follows the code.

### Functional requirements

#### Porter app

| ID | Requirement | How it behaves | Status |
|---|---|---|---|
| FR-APP-01 | The porter can sign in with an Employee ID and a password. | The screen and the access rule (`resolveRedirect`) exist, but sign-in is switched off (`signInRequired` is false) and the repository accepts any ID. The backend endpoint is real. | Mocked |
| FR-APP-02 | The porter sees the yard map with zones coloured by occupancy. | Satellite imagery with the yard plan drawn over it. Data comes from bundled mocks. | Mocked |
| FR-APP-03 | The porter can find a vehicle by VIN or stock number on the map. | The search focuses the map on the car with its zone, row and spot. | Mocked |
| FR-APP-04 | The porter can scan a VIN with the camera or type it. | The VIN must have 17 valid characters. The check digit is calculated but not used to reject a VIN. | Working |
| FR-APP-05 | The porter sees the vehicle data decoded from the VIN. | Only the VINs in the bundled mocks decode. Any other VIN is accepted without make and model. | Mocked |
| FR-APP-06 | The porter is warned when the VIN is already in the yard. | A "duplicate VIN" state asks what to do. No second record is created. | Mocked |
| FR-APP-07 | The porter must take four angle photos and can add damages. | Front, rear, driver side and passenger side are required. Each damage has its own photos. | Working |
| FR-APP-08 | A check-in ends in the triage area, not in a spot. | The spot is chosen later, in a Move task (ADR-0015). | Working |
| FR-APP-09 | The porter sees the tasks assigned to them, sorted by due time. | Overdue tasks are flagged. Filters: To do, Moves, To exit area, Done. Tasks come from mocks, because no task reaches the phone from a server. | Mocked |
| FR-APP-10 | The porter can run a Move: go to the car, pick it up, drive it, park it. | Each step has its own screen and writes its own change. Driving follows the streets and one-way rules. Walking shows only distance and direction. | Working |
| FR-APP-11 | The porter can confirm they hold the right car by scanning nearby. | It reuses the VIN scan. If the car is in another spot, the app records `vehicle_found_elsewhere`. | Working |
| FR-APP-12 | The porter can report that a car was not found. | A confirmation dialog first, then `vehicle_reported_missing`. | Working |
| FR-APP-13 | The porter is moved to the next free spot when the target spot is taken. | The app records `spot_taken` and keeps driving. | Working |
| FR-APP-14 | The porter can list vehicles with filters and open a detail. | Filters: all, in yard, in exit area, ready. The detail shows location, keys and history. | Mocked |
| FR-APP-15 | The porter can update a vehicle status. | The app writes `vehicle_status_changed`. Statuses from `in_triage` on are set by the server only. | Working |
| FR-APP-16 | The porter can see what waits to upload, what failed and what was sent. | The Sync tab shows the state, the queue and the map version kept on the phone. | Working |
| FR-APP-17 | Every change must be saved on the phone before the screen confirms it. | The outbox row is written with the time the change happened. The screen says "Saved on this phone" only after the row is on disk. | Working |
| FR-APP-18 | The app must keep working with no signal. | Reads use bundled data and writes go to the outbox. Nothing is lost while offline. | Working |
| FR-APP-19 | Unsent changes must stay on the phone until the server confirms them. | The syncer removes only what the server confirmed. The 7-day keep-after-upload rule of the docs has no code yet. | Working |
| FR-APP-20 | The app must upload the outbox when the connection returns. | A foreground timer ticks every 10 seconds and on reconnect. The sender is a stand-in that accepts everything. | Mocked |
| FR-APP-21 | The porter can open the profile, settings, help and legal pages. | Settings: notifications, language, distance units, map view, theme mode. Help and legal pages open without a session. | Mocked |
| FR-APP-22 | The porter can sign out and is warned about pending changes. | The warning appears when the outbox is not empty. | Working |
| FR-APP-23 | The porter receives a push notification for a new task. | No push is implemented on the phone or the server. | Planned |
| FR-APP-24 | The phone uploads its position in batches. | Decided in the docs (sample every second, upload every 5 minutes, keep 30 days). The server has a heartbeat endpoint, the phone does not send. | Planned |

#### Office panel

| ID | Requirement | How it behaves | Status |
|---|---|---|---|
| FR-WEB-01 | An office user can sign in with email and password. | Five wrong tries lock the account for 15 minutes (yard settings). The locked, offline and session-expired states have their own screens. Real call to `identity`, mock by default. | Working |
| FR-WEB-02 | An office user can sign in with company SSO. | The flow exists, but the server accepts any base64 email as an assertion. | Mocked |
| FR-WEB-03 | The panel must show only what the role allows. | Roles: yard manager, dispatcher, viewer, admin. A viewer only reads. Team and security pages are for the manager and the admin. Hiding is by capability map. The server enforces it. | Working |
| FR-WEB-04 | The admin can open any yard with the yard switcher. | The switcher exists. The backend works for one yard (`yrd_0412`). | Mocked |
| FR-WEB-05 | The user can see the live yard map with occupancy, porters and tasks. | Satellite imagery under the plan. Without a Google key the plan is drawn on a plain backdrop. Layers, map views, zone panel and spot panel from zoom 20. | Working |
| FR-WEB-06 | The dispatcher can create a Move task to a spot, an exit area, the workshop or the auction. | A vehicle with an open task cannot get a second one (409). A removed vehicle is refused. | Working |
| FR-WEB-07 | The dispatcher can assign a task by drag and drop, in bulk, or to the nearest porter. | "Nearest" is the least loaded online porter. Offline porters and porters with 5 open tasks are refused (422). | Working |
| FR-WEB-08 | The dispatcher can reassign, edit, cancel and see a task. | A closed or in-progress task cannot be assigned. Cancel needs a reason. | Working |
| FR-WEB-09 | The user can see tasks as a board, a table or by vehicle stage. | The board has Pending, Assigned, In progress, Done and a porters column. | Working |
| FR-WEB-10 | The user can search and filter vehicles in the inventory. | An AG Grid with status chips, filters, column chooser and saved columns. | Working |
| FR-WEB-11 | The user can add, edit and remove a vehicle. | The VIN is decoded to pre-fill the form (the server fills only the year). Remove cancels the open task. | Working |
| FR-WEB-12 | The user can change the status of several vehicles at once. | Bulk status change is the only way to change a status in the panel. | Working |
| FR-WEB-13 | The user can export the inventory as CSV. | The Insights tabs export CSV as well. | Working |
| FR-WEB-14 | The user can print a VIN tag. | The backend returns an SVG with the tag code and the VIN as text. | Mocked |
| FR-WEB-15 | The user can see alerts and decide on them. | Mark as found, resolve, resolve a duplicate VIN, "Ask porter to check" (builds the message, sends nothing). | Working |
| FR-WEB-16 | The user can see insights by tab and range. | Tabs Yard, Tasks, Porters. Ranges Today, 7 days, 30 days. Zone filter and charts. The server returns seeded values. | Mocked |
| FR-WEB-17 | The map editor user can edit a draft of the yard map. | Zones, rows, spots, streets, gates, obstacles, no-parking, areas and exit areas. Undo, redo and autosave. Desktop and landscape tablet only. | Working |
| FR-WEB-18 | The user can validate a draft, see the diff against the published map and publish. | Validation checks overlaps and rows inside zones. Publish writes an outbox row that nothing reads yet, so no phone gets the map. | Working |
| FR-WEB-19 | Presets, custom area kinds and block parameters can be shared by the team. | They live in the browser (`localStorage`). No endpoint exists. | Planned |
| FR-WEB-20 | The user can list porters, see their status and manage them. | Add, edit, remove (returns their tasks to Pending) and reset password (12-character temporary password). | Working |
| FR-WEB-21 | The user can see devices and the map version on each phone. | The endpoint exists and returns seeded data. | Mocked |
| FR-WEB-22 | The user can read notifications and the sidebar counts. | The bell reads seeded rows. The server creates none. | Mocked |
| FR-WEB-23 | The panel must update live over a WebSocket. | It reconnects with a backoff and reloads the snapshot after a gap. In development a replayed file stands in. The server hub has no publisher. | Mocked |
| FR-WEB-24 | The yard manager can change yard, tasks and alerts, notification, team and security settings. | A draft bar saves or discards. Team and security are for the manager and the admin. | Working |
| FR-WEB-25 | The user can open My profile, Help and Keyboard shortcuts, and switch light or dark theme. | The theme choice is kept in local storage. | Working |
| FR-WEB-26 | A person without a session can ask for help from the sign-in screen. | The request is stored in `support_request`. No email is sent and there is no inbox. | Working |
| FR-WEB-27 | The panel must show clear pages for 403, 500, maintenance, offline and 404. | The 404 keeps the navigation when signed in. | Working |

#### Backend and contract

| ID | Requirement | How it behaves | Status |
|---|---|---|---|
| FR-API-01 | The system must expose every operation of the contract. | 124 operations, split across `identity`, `yard`, `operations`, `notify` and `insights` behind NGINX. | Working |
| FR-API-02 | The system must sign users in and issue tokens. | Access tokens live 15 minutes. Refresh tokens rotate and work once. Sign-out revokes the session. Every attempt is logged. | Working |
| FR-API-03 | A porter token must be refused on every office operation. | Roles come from the contract. A viewer can only read. A path with `{yardId}` must be the caller's yard. | Working |
| FR-API-04 | A porter can sign in with an Employee ID and a PIN. | The endpoint is real. The phone does not call it yet. | Working |
| FR-API-05 | The system must apply a batch of phone changes at once. | Up to 100 changes. Each gets its own result, so one bad change does not fail the batch. | Working |
| FR-API-06 | Applying the same change twice must have no extra effect. | A repeated `clientChangeId` returns the first result. | Working |
| FR-API-07 | The system must accept late changes. | A change is applied with its original `occurredAt`. | Working |
| FR-API-08 | The system must handle 12 change types. | `check_in` creates the vehicle in triage with tag code `YP-<vin>` and no spot. `vehicle_parked` sets `parked` or `staged`, closes the task and writes the history. | Working |
| FR-API-09 | A field report must open an alert. | Only `vehicle_reported_missing`, `vehicle_found_elsewhere` and `spot_taken` do. | Working |
| FR-API-10 | The system must raise alerts for overdue tasks, offline phones and full zones. | They exist only as seeded rows. There is no timer or rule. | Planned |
| FR-API-11 | A batch must be applied in one database transaction. | Each write is its own transaction. | Planned |
| FR-API-12 | When the porter touched a record, the phone's data must win. | Not implemented. A change overwrites the fields it names. | Planned |
| FR-API-13 | A phone can pull its open tasks. | `GET /v1/sync/pull` returns all open tasks and their vehicles. There is no delta. | Working |
| FR-API-14 | The system must suggest the free spot nearest to an exit area. | PostGIS finds the closest free spots in meters. The free-spot list is a seeded snapshot. | Working |
| FR-API-15 | The system must tell which zone a porter is in. | A heartbeat position is matched to a zone with PostGIS. It is null outside every zone. | Working |
| FR-API-16 | Occupancy must follow parking and moves. | The numbers are a seeded snapshot and do not change when a car is parked. | Mocked |
| FR-API-17 | The system must keep one open task per vehicle and a limit per porter. | The limit is 5. The `maxOpenTasksPerPorter` setting is not read. | Working |
| FR-API-18 | The system must decode a VIN with NHTSA. | Not called. The year comes from the tenth character. | Planned |
| FR-API-19 | The system must store photos. | The upload URL is made up and no storage runs. | Planned |
| FR-API-20 | The system must send events between services and push to phones. | No broker client, no relay for the outbox, no push. | Planned |
| FR-API-21 | The system must publish live events to the panel. | The hub is real and tested. Nothing publishes into it. | Planned |
| FR-API-22 | The system must support several yards. | `yrd_0412` is written into several places in `operations`. | Planned |
| FR-API-23 | Errors must use one shape. | `application/problem+json` with codes from the contract. | Working |

#### Landing page

| ID | Requirement | How it behaves | Status |
|---|---|---|---|
| FR-LND-01 | The visitor can read what YardPilot does. | The home page: hero, three yard questions, a tour of the product, a day in the yard, offline, comparison with radios and clipboards, roles, FAQ. | Design only |
| FR-LND-02 | The visitor can see the plans, the solutions and the feature pages. | Pricing has three plans and no prices ("Talk to us"). Feature pages: live map, porter app, dispatch board. | Design only |
| FR-LND-03 | The visitor can request a demo. | The form asks name, work email, yard name and vehicles per day, then shows a confirmation. It needs `POST /v1/public/demo-requests`, which is not in the contract. | Design only |
| FR-LND-04 | The page must work on desktop, tablet and phone. | Desktop from 1024, one column below. The mobile pages and a tablet draft are drawn. | Design only |

### Non-functional requirements

| ID | Quality | Requirement | How it is met | Status |
|---|---|---|---|---|
| NFR-REL-01 | Reliability and offline | A change must survive an app close, a crash or no signal. | Every write goes to a local database outbox first. | Working |
| NFR-REL-02 | Reliability and offline | A failed upload must retry without flooding the server. | Exponential backoff from 5 seconds up to 5 minutes, plus up to 1 second of jitter, stored per entry. | Working |
| NFR-REL-03 | Reliability and offline | Only changes the server confirmed may leave the outbox. | Outcomes: all accepted, partly accepted, retryable, permanent. | Working |
| NFR-REL-04 | Reliability and offline | A retry must be safe. | The change id is made on the phone and doubles as the idempotency key on the server. | Working |
| NFR-REL-05 | Reliability and offline | The panel must recover from a lost live connection. | Reconnect with a backoff, then reload the REST snapshot. | Working |
| NFR-REL-06 | Reliability and offline | The outbox must keep the order of changes. | The syncer drains one type at a time, so mixed types can be sent out of order. | Planned |
| NFR-SEC-01 | Security | Passwords must never be stored in clear. | BCrypt hashes. | Working |
| NFR-SEC-02 | Security | Sign-in must resist guessing. | Lockout by attempts and minutes from the yard security settings, `attemptsLeft` and `lockedUntil` in the answer. | Working |
| NFR-SEC-03 | Security | Tokens must be short-lived and revocable. | Signed access tokens of 15 minutes. Refresh tokens stored as a hash, rotating. | Working |
| NFR-SEC-04 | Security | Access must follow the role and the yard. | One interceptor reads the roles from the contract text. No role check in a controller. | Working |
| NFR-SEC-05 | Security | Each service must verify the token itself. | NGINX does not check tokens. The services fetch the public keys from `identity`. | Working |
| NFR-SEC-06 | Security | A service must not read another service's data. | One database and one user per service. | Working |
| NFR-SEC-07 | Security | No secret may be in the repository. | Development passwords are defaults. Real secrets come from environment variables. | Working |
| NFR-SEC-08 | Security | SSO must verify the identity provider's assertion. | The assertion is not verified today. | Planned |
| NFR-SEC-09 | Security | The panel session must not be readable by scripts. | Tokens are in session storage today. A cookie that scripts cannot read is planned (ADR 0048). | Planned |
| NFR-PERF-01 | Performance | The panel build must stay small. | Build budgets: initial bundle warns at 900 kB and fails at 1.5 MB. A component style fails at 16 kB. | Working |
| NFR-PERF-02 | Performance | Large lists must stay usable. | AG Grid for the inventory and tasks. Charts load lazily. Every area is a lazy route. | Working |
| NFR-PERF-03 | Performance | Spot and zone queries must use spatial indexes. | GiST indexes on zones and spot centres. | Working |
| NFR-PERF-04 | Performance | The phone must send small batches. | At most 100 changes per request. The size per network type is not defined. | Working |
| NFR-UX-01 | Usability and accessibility | The apps must have a light and a dark theme. | Both are in the design. The app follows the phone and the panel keeps a choice. Colours come from design tokens. | Working |
| NFR-UX-02 | Usability and accessibility | The panel must adapt to desktop, tablet and phone widths. | Responsive layouts. The map editor is desktop and landscape tablet only. | Working |
| NFR-UX-03 | Usability and accessibility | The panel must be usable by keyboard. | A keyboard shortcuts page, a global search and overlay menus with a scrim. | Working |
| NFR-UX-04 | Usability and accessibility | Every vehicle state must show one icon and one label. | One status icon for every state (ADR-0026). | Working |
| NFR-UX-05 | Usability and accessibility | The yard map must show detail by zoom level. | The zoom level decides what the map shows (ADR-0020). | Working |
| NFR-MNT-01 | Maintainability and testability | The code must be layered with one-way dependencies. | The app uses Clean Architecture with Bloc. The panel is organised by area. A layer-check script runs before every commit and in CI. | Working |
| NFR-MNT-02 | Maintainability and testability | Tests come before code. | ADR-0001. About 1,630 cases in the app, about 1,910 in the panel, 77 integration tests on a real PostGIS. | Working |
| NFR-MNT-03 | Maintainability and testability | Backend tests must run on the real database. | Testcontainers with a PostGIS image. | Working |
| NFR-MNT-04 | Maintainability and testability | A migration that ran must never change. | Flyway checksums plus a checker that compares with the main branch. | Working |
| NFR-MNT-05 | Maintainability and testability | Every table must have a key and its relations. | The checker applies every migration on throwaway databases. | Working |
| NFR-MNT-06 | Maintainability and testability | Every decision must be written down. | Architecture decision records. | Working |
| NFR-MNT-07 | Maintainability and testability | The design file must change with every UI change. | ADR-0008 and ADR-0038. | Working |
| NFR-MNT-08 | Maintainability and testability | Screen state must be small and testable. | Signals and small stores in the panel. Bloc per screen in the app. | Working |
| NFR-CMP-01 | Compatibility with the contract | One contract must drive all clients and services. | The contract is written first. The panel client is generated from it. The backend interfaces are generated from it. | Working |
| NFR-CMP-02 | Compatibility with the contract | The mocks must match the contract. | A script validates every mock response against the contract. A breaking-change check on the spec for pull requests is planned. | Working |
| NFR-CMP-03 | Compatibility with the contract | The app's payloads must match the contract. | The app writes flat payloads and `photos` instead of `photos_added`. It never writes `task_started`. | Planned |
| NFR-CMP-04 | Compatibility with the contract | Clients must run before the backend exists. | The app reads bundled mocks. The panel serves mocks through an HTTP interceptor. | Working |
| NFR-OBS-01 | Observability | The system must log and trace requests. | The app has a logger and a monitoring hook. Traces, JSON logs and metrics are planned for the services. | Planned |
| NFR-DEP-01 | Portability and deployment | The full stack must run locally with one command. | Docker Compose starts the databases and NGINX. A script starts the services. | Working |
| NFR-DEP-02 | Portability and deployment | A pull request must be built and tested per part. | Workflows for backend, database, panel and end-to-end tests, plus a release workflow. | Working |
| NFR-DEP-03 | Portability and deployment | The app must target Android and iOS. | One Flutter code base, with launcher icons and a splash. | Working |
| NFR-DEP-04 | Portability and deployment | The services must ship as images and run in production. | No Dockerfile, no TLS, no backups. Kubernetes and cloud are the next steps. | Planned |

Not specified yet: internationalisation (the app settings offer a language, but no translation files were found in the code), numeric performance targets for the backend and the app (only the panel build has budgets), a formal accessibility standard and contrast target, and availability or backup targets.

## Product and architecture

This part explains what YardPilot is for, who uses it, how a vehicle and a task move through it, how the parts are put together and how the design was done before any code. Status claims here follow the root README of 2026-12-22 and the code: every part exists, but the parts are not wired end to end yet.

### The problem and the product

A vehicle yard receives hundreds or thousands of cars, parks them in zones, rows and spots, moves them around and sends each one out through an exit area. The usual failure is simple: nobody knows exactly where a car is, who is moving it, or why it has not moved. The goal written in `docs/product-overview.md` is that **every car is always findable and every move is recorded**: a porter can walk straight to any car, the office always knows where each car is and who is working on it, and the work gets done on time.

YardPilot is a full-stack portfolio project, **inspired by** the vehicle retailer AutoNation. It has no relation with the company and copies nothing from it: the inspiration is only the kind of operation (a large lot of cars with people driving them around). It has two products that share one set of data:

| Product | Who uses it | Device | Main job |
|---|---|---|---|
| **YardPilot** (app) | Yard porters | Phone, Android and iOS | Check cars in, park and move them, take them to an exit area, find any car, even with no signal |
| **YardPilot Office** (panel) | Yard managers, dispatchers, viewers, admins | Desktop browser first, with tablet and mobile layouts drawn | See the yard live, send tasks to porters, manage vehicles, the yard map, the team and the rules |

There is also a landing page, but it exists **only as a design** (pages `Landing Page - Light Mode` and `Dark Mode` of the design file, described in `design/landing.md`). There is no landing code in the repository.

#### Who uses it

| Role | Product | Can do |
|---|---|---|
| **Porter** | App | Check vehicles in, run Move tasks (including to an exit area), update a vehicle status, report problems. Each permission can be turned on or off per porter |
| **Yard manager** | Panel | Everything in the yard, including team and security. The only role that invites people or changes roles |
| **Dispatcher** | Panel | Tasks, alerts, the yard map editor and porters. Security settings are read-only, cannot invite people |
| **Viewer** | Panel | Sees everything, changes nothing |
| **Admin** | Panel | Creates and edits office users and porters, resets passwords, and can open every yard with the yard switcher |

The contract has two account kinds (`kind`: `porter`, `office`) and five roles (`porter`, `yard_manager`, `dispatcher`, `viewer`, `admin`), and `GET /v1/me` serves both products. Porters, managers, dispatchers and viewers belong to **one yard**; only the admin crosses yards. Porters sign in with an employee ID, office users with a work email (or company SSO). ADR-0013 (2026-12-18) fixed that **the phone app is only for porters**: the other roles use the panel, which holds all the app's data and more.

#### What is in scope and what is out

- **In scope:** the exact record of where each vehicle is (zone, row, spot, or an area), the Move tasks that change it, the field reports a porter files (car not found, car found elsewhere, spot taken, VIN already in the yard), alerts that need an office decision, the satellite yard map with a plan editor, offline work on the phone, and insights for the office.
- **Out of scope, by decision (2026-12-12):** it is **not an auction system**. There are no sale days, run lists, lanes, buyers, consignors or sale results, no buyer app and no access for outside visitors. A car leaves the yard when the office removes it or a porter takes it to an exit area; why it leaves is outside the product.
- **No self-service password reset.** The admin resets passwords from the panel.
- **No conflict screens for porters.** The porter only sees "not synced yet" or "sync failed"; conflicts such as the same VIN in two places become alerts that the office resolves.
- **A note on "auction".** The product does not run auctions, but later decisions (ADR-0014 to ADR-0018, December 2026) let a yard register typed **areas** (`parking`, `triage`, `workshop`, `auction`, plus the pickup or exit area) and added vehicle statuses such as `in_triage` and `at_auction`. YardPilot only knows that a car is in such an area. The work done there is meant to be **simulated by the server** with random timers (ADR-0016, 0017, both still `proposed`). The backend has no scheduled job for that simulation, so it is a decision on paper, not running code.

### The vehicle lifecycle

A vehicle has one status at a time. The `Vehicle.status` enum of the contract (`backend/api/openapi.json`) has 14 values. Six are set by people; eight are set by the server only, at the end of a simulated step.

| Status | Shown as | Set by |
|---|---|---|
| `expected` | Expected | Office, when it adds a vehicle |
| `parked` | In yard | Porter (check-in, park), office (mark as found) |
| `staged` | In exit area | Porter or office |
| `ready_to_leave` | Ready to leave | Porter or office |
| `missing` | Not found (serious alert) | Porter reports it |
| `removed` | Removed | Office |
| `in_triage`, `ready_to_park`, `ready_for_auction`, `at_auction`, `sold`, `not_sold`, `in_workshop`, `ready_to_return` | In triage, Ready to park, and so on | Server only (ADR-0016); in the code today a fresh check-in is stored as `in_triage` |

Badges such as "open task", "checked in today" or "over 21 days" are derived, not stored. The diagram shows the six human statuses plus the arrival path through triage that ADR-0015 added.

```mermaid
stateDiagram-v2
  [*] --> expected: office adds it
  expected --> in_triage: check-in at the gate
  in_triage --> ready_to_park: triage ends
  ready_to_park --> parked: Move to a spot
  parked --> staged: moved to an exit area
  staged --> ready_to_leave: cleared to leave
  parked --> ready_to_leave: cleared to leave
  parked --> missing: porter does not find it
  missing --> parked: office marks it found
  ready_to_leave --> removed: office removes it
  removed --> [*]
```

Two caveats. The older README diagram goes straight from `expected` to `parked` at check-in, which was the design before ADR-0015 (2026-12-18) made check-in end in the triage area. And the transitions out of `in_triage` and `ready_to_park` are the proposed simulation: today the contract and the sync handler set `in_triage` on check-in, and nothing moves the car forward by itself.

### A task, end to end

There is one task type, **Move**: from a spot or an area to a spot or an area, with a **reason** from a fixed list (ADR-0018): `rotation`, `adjustment`, `to_workshop`, `back_from_workshop`, `to_auction`, `back_from_auction`, `to_triage`, `to_pickup`, `park_after_triage`, `other`. The status of a task is `pending`, `assigned`, `in_progress`, `done` or `cancelled`; its activity log has kinds such as `created`, `assigned`, `started`, `picked_up`, `arrived`, `blocked`, `resumed`, `completed`.

```mermaid
sequenceDiagram
  participant D as Dispatcher (panel)
  participant S as Yard server
  participant P as Porter app
  D->>S: Create a Move task (vehicle, destination, due time)
  S-->>D: Task assigned to a porter
  S-)P: Push: new task (planned)
  P->>P: Start, drive, park (saved in the outbox first)
  P->>S: Upload the changes (POST /v1/sync/changes)
  S-->>D: Task done, vehicle location updated
```

The intended path is the one above. Today the real parts of it are the task board in the panel (create, assign, cancel, bulk, over real calls in backend mode), the Move screens and outbox on the phone, and the `task_started` and `vehicle_parked` handlers in the server. The links between them are missing: there is no push and the phone's network sender is a stub, so a task created in the panel does not reach a phone yet.

### The architecture

#### The parts and how they talk

```mermaid
flowchart LR
  P["Porter app (Flutter)"] -->|"sync batches"| GW["NGINX /v1"]
  O["Office panel (Angular)"] -->|"REST and live WebSocket"| GW
  GW --> ID["identity"]
  GW --> YD["yard"]
  GW --> OP["operations"]
  GW --> NT["notify"]
  GW --> IN["insights"]
  OP --> DB[("PostgreSQL + PostGIS")]
  OP -.-> MQ[("RabbitMQ, planned")]
  C["backend/api/openapi.json"] -. "contract" .-> P
  C -. "contract" .-> O
  C -. "contract" .-> GW
```

The backend is five Spring Boot services in Kotlin, one Gradle project with a folder per service. The split follows one rule from `docs/architecture.md`: **a porter's sync batch should be applied in one database transaction**, so vehicles, occupancy, tasks, alerts and sync live in the same service. The code does not do this yet: each change commits on its own.

| Service | Owns | Operations |
|---|---|---|
| `identity` | Office users and porter accounts, sign-in, tokens, roles, profile, support texts | 36 |
| `yard` | Yards, map versions and packages, the map editor draft, settings | 28 |
| `operations` | Vehicles, check-in, occupancy, tasks, alerts, sync, devices, overview, operators | 52 |
| `notify` | Notifications, the live WebSocket channel, sidebar counts | 4 |
| `insights` | Read models for the KPI tabs and the CSV export | 4 |

The five services add up to the contract's **124 operations on 98 paths**. Each service has its own database and user on one PostgreSQL server, so one service cannot read another's tables (ADR-0080). Services are meant to talk through events with a transactional outbox on RabbitMQ; RabbitMQ is in the local `compose.yaml`, but no service code uses it, so the event relay is still planned (ADR-0086 is `proposed`).

#### Contract first

The order of work is fixed (ADR-0077): the contract is written before the code, so the app and the panel never wait for the backend.

```mermaid
flowchart LR
  DS["Design (FigCraft)"] --> DOC["Docs: product, API"]
  DOC --> C["Contract: openapi.json"]
  C --> M["Mocks, built and validated"]
  M --> A["App (Flutter)"]
  M --> W["Panel (Angular)"]
  C --> B["Backend (Kotlin)"]
```

`openapi.json` (version `0.2.1-proposal`) holds 124 operations in 19 tags, and `backend/api/mocks/` holds the example responses the clients use. The panel gets a generated client (ADR-0030) and an HTTP interceptor that serves the mocks in development (ADR-0032); the app writes its JSON by hand with no code generation (ADR-0072) and bundles the mocks (ADR-0084); the backend generates API interfaces from the contract split by client (ADR-0055).

#### Offline first, at a high level

The phone is the source of truth for what the porter did, until the server has it. Every change is saved in a local **Drift outbox** with the time it happened (ADR-0027) and uploaded later in batches; the server applies the changes **one by one and once** (ADR-0063), so a retry is safe, and the rule when both sides touched a record is that the phone wins once the porter has touched it (ADR-0078). That rule is decided but not implemented on the server: today a change overwrites the fields it names. The outbox and its tests are real. The part that sends it to the server is the missing one.

#### The key decisions

The repository has 91 numbered ADRs (`docs/adr/`) plus the open-questions file that records the answers with dates. Some of the ones that shape the whole system:

| Date | Decision | Trade-off |
|---|---|---|
| 2026-12-10 | PostgreSQL with PostGIS for all services (architecture stack) | Zones are polygons and porters send GPS points, so "which zone" and "nearest free spot" are SQL queries; costs a heavier image than plain PostgreSQL |
| 2026-12-18 | ADR-0013: the app serves porters only | One user to design for; a manager on the lot cannot even look in the app |
| 2026-12-18 | ADR-0014: a yard is split into typed areas joined by Move tasks | One task the porter already knows; the contract and the map editor grow |
| 2026-12-19 | ADR-0027: the phone's changes live in a Drift outbox (replaces the fake save of ADR-0009) | Nothing is lost offline; sync complexity moves to the server |
| 2026-12-20 | ADR-0030: build the panel against the contract with a generated client | The panel could be finished before the backend existed; mocks must be kept in step |
| 2026-12-20 | ADR-0040: draw the plan as SVG over Google Maps (replaces ADR-0033, SVG only) | Real satellite imagery; needs a key, with a plain backdrop as fallback |
| 2026-12-21 | ADR-0052: one Gradle project, a folder per service | Shared libraries and one build; services are not deployed in isolation yet |
| 2026-12-22 | ADR-0066: one table per collection (replaces the JSON documents of ADR-0056) | The database enforces what it can; more migrations |
| 2026-12-22 | ADR-0071, 0070: Bloc as the only state manager, feature-first Clean Architecture in the app | Many small files; every layer testable |
| 2026-12-22 | ADR-0076: one repository, every part changed together | A fix to a client changes the backend in the same commit; no cross-repo drift |
| 2026-12-22 | ADR-0083: one pipeline per part on every pull request | Fast feedback per part; no test crosses two parts yet |

Seven ADRs written the same day (0085 to 0091, all `proposed`) review the code and propose corrections, for example a refresh token flow in both clients (ADR-0089) and refusing any operation that gives no role to the contract (ADR-0088). They are decisions waiting to be applied, not behaviour.

### The design process

The design came first. The file `design/YardPilot.figcraft` (FigCraft) is declared the truth for the UI (ADR-0038) and every UI change is made in it first (ADR-0008). It has 13 pages (`design/pages.md`): Style Guide, Components, App Light and Dark, Web Desktop, Tablet and Mobile (each light and dark), the Landing pages (light and dark) and a page for concepts and superseded drafts. Frames have unique numbers (`W02.07 · Dispatch board · Task detail` on the web, `13.03 · Check-in · Done` in the app, `design/naming.md`).

The design system has one palette shared by app and web (pink accent `#E41665`, navy ink `#093352`, status colours), one type family (Inter, with an app scale and a slightly smaller web scale), a radius scale from 6 to full, spacing in multiples of 4, and components with states such as Button (4 kinds by 6 states), Input, Sidebar, Spot cell, Area tag and Reason chip. The dark theme comes from the Dark mode of the colour variables, and the web has tablet (768) and mobile (390) twins of the desktop screens.

![Style Guide page: the shared palette. Where an app and a web value differ, the swatch is split.](/images/projects/yardpilot/design/design-system-colors.webp)
![Style Guide page: Inter everywhere, the app styles on the left and the denser web scale on the right.](/images/projects/yardpilot/design/design-system-typography.webp)
![Concepts page: the components of the yard plan (stall state by angle, car top view, aisles, gates, row tags). The titles are still in Portuguese in the file.](/images/projects/yardpilot/design/design-system-plan-components.webp)
![Concepts page, frame B8: the plan editor, a block of angled stalls drawn over satellite imagery. It is a concept frame, the design that the panel's editor follows.](/images/projects/yardpilot/design/concept-plan-editor.webp)

Other documents in `design/` keep the process honest:

| File | What it records |
|---|---|
| `decisions-log.md` | Every question that came up in the design, the options and the answer; since 2026-12-19 the recommended option is chosen and logged, and decisions that shape the project go to an ADR |
| `screen-parity.md` | Every mobile module mapped to a web equivalent or a written reason it has none (a phone camera has no web twin) |
| `responsive-web.md` | The three breakpoints (desktop 1280 and up, tablet 768 to 1279, mobile web up to 767) and the rules by pattern: table to cards, kanban to tabs |
| `web-audit.md`, `design-audit.md` | Audits of the screens, the design system and the dark theme, with counts of high, medium and low findings; most were reported, not fixed |
| `naming.md`, `pages.md` | The screen naming scheme and the page layout |
| `landing.md` | The marketing pages, based on the structure of other fleet products, with no invented prices |

The audits found real problems, for example sample data that disagreed between app and web (a VIN, zone counts), missing component states and the dark theme of the map segment control. The decisions log shows how they were settled: when design and mock disagreed, the mock won; when a design flaw was found in code review, it was fixed in the file first.

### The repository

| Folder | What | Stack | Real status |
|---|---|---|---|
| `design/` | The design file, exported screens and design docs | FigCraft | Drawn for app, panel and landing, light and dark (audit findings remain open) |
| `docs/` | Product overview, architecture, 91 ADRs, open questions, API docs | Markdown | Written; some docs lag the code (product overview still says "no dark theme") |
| `mobile/` | Porter app, offline-first | Flutter, Bloc, GetIt, Drift, Google Maps | Screens, Bloc layers and outbox built and tested; runs on fake repositories over bundled mocks, does not call the backend |
| `web/` | Office panel | Angular, TypeScript, AG Grid, ECharts | Every design area built; mocks by default (`npm start`), real services with `npm run start:backend`; not run against them as a whole |
| `backend/` | Five services and the contract | Kotlin, Spring Boot | All 124 operations implemented; some answers seeded or simplified; no push, no live publisher, no object storage |
| `database/` | Schemas, migrations, checker, ER diagrams | PostgreSQL, PostGIS | Five databases with migrations, applied by the services at start |
| `.github/` | Pipelines | GitHub Actions | Five CI pipelines (one per part and one for Playwright), four comment workflows and a release workflow |

The summary: **no test crosses two parts**, so a phone change appearing in the panel, a task appearing on a phone, or a published map reaching a phone cannot be shown yet. What can be shown is the panel on mocks, the panel on the real services for sign-in, inventory, the task board, alerts, settings and the map editor, the phone on mocks, and the server alone with its 77 integration tests on a real PostGIS.

## The porter app (Flutter)

The porter app is the part of YardPilot that lives in a porter's pocket, for Android and iOS (application id `app.yardpilot`, version `0.1.0+1`). A porter uses it to check a vehicle in at the gate, take it to triage, move it where the office asks, and find any car in the yard, even with no signal. It is **offline-first**: every change is saved on the phone first, with the time it happened, and uploaded later.

A word on status before the details, because it frames everything below. The porter flows are built and tested, but **the app does not call the backend yet**. Every repository is a fake that reads JSON mock responses bundled in the app, the part that sends the outbox is a stand-in that accepts every change, and no task reaches the phone from a server. The mechanism for saving and queueing changes is real; the server on the other end is not there yet. Section "Fake repositories" says exactly what that means and what it would take to switch.

### What the app does for a porter

The signed-in area has five tabs, in this order: Map, Tasks, Check-in, Vehicles and Sync. Everything else (a step of a check-in, a step of a move, the profile, settings, help and legal pages) is a full screen above the tabs. These are the real feature folders in `lib/features/`, one per area:

| Feature folder | What it gives the porter |
| --- | --- |
| `auth` | Sign in with the Employee ID and a password, "keep me signed in", forgot password sheet |
| `yard_map` | The yard map, vehicle search, zone detail, yard switcher, map layers |
| `check_in` | Scan the VIN, confirm the vehicle, condition photos and damages, take the car to triage |
| `tasks` | My tasks (filters, overdue and due times), task detail, new task alert |
| `move` and `spot_picker` | The Move flow: go to the car, drive it, park it; choose a new spot on the plan |
| `vehicles` | Vehicle list with filters, vehicle detail with history, update status |
| `sync` | What waits on the phone, what failed, what was sent, the map version on the phone |
| `profile` and `settings` | The porter's account, notification and map settings, theme mode |
| `support` and `legal` | Help center, contact, feedback, report a problem, about, terms, privacy, licenses |
| `home` and `startup` | The shell with the bottom navigation, and the splash that runs the startup steps |

The design file has these screens in light and dark. The strips below group them by flow; the app swaps to the dark version when the phone is in dark mode.

#### Sign in and the yard map

Sign in takes the Employee ID and a password. The first thing the signed-in porter sees is the map: the yard on satellite imagery with the zones coloured by how full they are (`A 82%`, `C 97%`), a bottom sheet with a VIN or stock number search, the zone tiles and a row that says "5 tasks assigned to you". Searching a VIN finds the car and focuses the map on it, with its zone, row and spot.

![Sign in with the Employee ID](/images/projects/yardpilot/screens/app-sign-in.webp)
![The yard map with zones and occupancy](/images/projects/yardpilot/screens/app-yard-map.webp)
![A searched vehicle found on the map](/images/projects/yardpilot/screens/app-vehicle-found.webp)

One detail: `AppRoutes.signInRequired` is `false` (decided on 2026-12-16), so a run opens on the map and the sign-in screen is not reachable. The access policy for when it is on is a pure function, `resolveRedirect`, and it is covered by tests.

#### Check-in

A car arrives at the gate. The Check-in tab lists today's check-ins and starts a new one. The flow has four steps, shown in the progress bar at the top of each screen:

1. **Scan the VIN.** The camera reads the barcode on the windshield or the driver door jamb. If it cannot, the porter types the VIN.
2. **Confirm the vehicle.** Year, make, model, colour, stock number and where the keys were left. If the VIN is already in the yard, a "duplicate VIN" state asks what to do instead of creating a second record.
3. **Condition photos.** Four required angles (front, rear, driver side, passenger side) and any number of damages, each with its own photos.
4. **Take it to triage.** The car goes to the triage area first and gets a spot later, through a Move.

![Check-in home with today's check-ins](/images/projects/yardpilot/screens/app-check-in-home.webp)
![Scan VIN: barcode detected](/images/projects/yardpilot/screens/app-scan-vin.webp)
![Confirm the decoded vehicle](/images/projects/yardpilot/screens/app-confirm-vehicle.webp)
![Condition photos and damages](/images/projects/yardpilot/screens/app-damage-photos.webp)
![Take the car to the triage area](/images/projects/yardpilot/screens/app-take-to-triage.webp)
![Check-in done, saved on the phone while offline](/images/projects/yardpilot/screens/app-check-in-saved-offline.webp)

The check-in does **not** end with the porter picking a spot. ADR-0015 (check-in ends in the triage area) replaced the earlier "assign spot" step, because every arriving car is inspected before it is parked. The old "choose spot" and "drive to spot" screens are kept in the design file under a "Superseded" heading. The spot suggestion survives in the Move flow, below, where the spot picker opens on a suggested spot. The contract also has a `suggestSpot` operation, which the app does not use.

The VIN reading has limits. The design says "decoded on device", and the app decodes through a mock keyed by VIN, so only the few VINs in the bundled mocks decode; any other VIN is accepted but shown without make and model. The `Vin` value object accepts exactly 17 characters of `[A-HJ-NPR-Z0-9]` and implements the North American check digit, but deliberately does not use it to reject a VIN, because the sample VINs of the design and the mocks fail it.

#### Tasks and the Move flow

The office sends the porter tasks. In this version every task is a **Move**: take vehicle V from place A to place B, for a reason from a fixed list. A place is a spot (`C · R4 · S17`) or an area (Triage, Workshop, an exit area). The Tasks tab sorts by due time, flags overdue tasks and filters by "To do", "Moves", "To exit area" and "Done".

![My tasks sorted by due time](/images/projects/yardpilot/screens/app-my-tasks.webp)
![Task detail with the route](/images/projects/yardpilot/screens/app-task-detail.webp)
![Move: walk to the car, pick up spot and destination](/images/projects/yardpilot/screens/app-move-go-to-vehicle.webp)
![Move: drive along the streets to the destination spot](/images/projects/yardpilot/screens/app-move-drive.webp)

Tapping Start opens a chain of small screens, each with its own Bloc:

```mermaid
flowchart TD
  D["Task detail"] -->|Start| Q{"Task names a spot?"}
  Q -->|no| N["New spot: pick on the plan"]
  Q -->|yes| G["Go to vehicle"]
  N --> G
  G -->|"Can't find it"| NF["Report not found"]
  G -->|"Scan nearby: VIN matches"| G2["Found, maybe in another spot"]
  G -->|"I have the car"| Dr["Drive to spot"]
  G2 --> Dr
  Dr -->|"Spot taken"| Dr
  Dr -->|"I parked here"| Done["Done"]
```

Each step records its own change in the outbox, so the office learns what happened even when the porter is offline:

| Step | Usecase | Change kept (`type`) |
| --- | --- | --- |
| "I have the car" | `ConfirmPickUp` | `task_progress` |
| Scan nearby finds the car elsewhere | `CorrectCarSpot` | `vehicle_found_elsewhere` |
| "Can't find it", confirmed in a dialog | `ReportNotFound` | `vehicle_reported_missing` |
| "Spot taken", go to the next free spot | `ChangeMoveSpot` | `spot_taken` |
| "I parked here" | `ConfirmParked` | `vehicle_parked` |

"Scan nearby" reuses the VIN scan screen in a mode that returns the VIN, so the porter confirms they hold the right car (ADR-0010). The app finds the spot with a point-in-polygon test on the plan (`plan.spotAt(here)`), falling back to the nearest spot within 8 metres. When driving, the route follows the yard's streets and respects one-way streets (`StreetRoute`); when walking, there is no line, only distance and direction (ADR-0021).

#### Vehicles

The Vehicles tab lists the vehicles of the yard with filters (all, in yard, in exit area, ready) and opens a detail with the zone, row and spot, the keys (box and hook, or with the vehicle), the movement history, "Update status" and "Find on map". `VehicleStatus` has 13 values (the contract has 14; the app has no `removed`), from `expected` and `parked` to `inTriage`, `inWorkshop`, `atAuction` and `sold`; the ones from `inTriage` on are set by the server alone, at the end of triage, a repair or an auction (ADR-0016).

![The vehicles list](/images/projects/yardpilot/screens/app-vehicles-list.webp)
![Vehicle detail with keys and history](/images/projects/yardpilot/screens/app-vehicle-detail.webp)

#### Sync, profile and help

The Sync tab is where the offline-first design becomes visible: a status card (all synced, changes waiting, failed, or a newer map downloading), the version of the yard map kept on the phone, and the list of what waits or was sent today. The profile has the porter's data, the yard switcher and sign out (with a warning when changes are still pending). Settings cover notifications, language, distance units and the default map view. The help area has a help center with rated articles, contact support, feedback, report a problem, about and the legal documents; the help and legal pages open even with no session.

![Sync tab while offline, with four changes queued](/images/projects/yardpilot/screens/app-sync-offline.webp)
![Sync tab with everything sent](/images/projects/yardpilot/screens/app-sync.webp)
![Profile and account](/images/projects/yardpilot/screens/app-profile.webp)
![Settings](/images/projects/yardpilot/screens/app-settings.webp)
![Help center](/images/projects/yardpilot/screens/app-help-center.webp)

### Architecture

The app is **feature-first Clean Architecture with Bloc**. Each feature has the same four layers and is wired by one registration function. The numbers: 464 Dart files in `lib/` (about 51,000 lines, of which 1,259 are Drift's generated file) and 249 test files that mirror them.

| Folder | What it holds |
|---|---|
| `main.dart` | bootstrap: config, DI, outbox scheduler, startup, router, optional Sentry |
| `app/` | the App (themes, global blocs) and the navigation (routes, redirect) |
| `core/` | shared services: bloc, clock, config, connectivity, device, di, error, location, logging, map, media, mock, monitoring, network, notifications, permissions, preferences, session, startup, storage (outbox, prefs, secure), sync, theme, usecase, utils and widgets (the design system) |
| `features/<feature>/domain/` | entities, repository interfaces and usecases (pure Dart) |
| `features/<feature>/data/` | repository implementations and models with hand-written JSON conversion |
| `features/<feature>/application/` | Blocs that call usecases |
| `features/<feature>/presentation/` | pages, widgets and the strings of the feature |
| `features/<feature>/<feature>_feature.dart` | one function that registers the feature in the DI container |

The fourteen feature folders are `auth`, `check_in`, `home`, `legal`, `move`, `profile`, `settings`, `spot_picker`, `startup`, `support`, `sync`, `tasks`, `vehicles` and `yard_map`. Two have fewer layers by design: `home` is only presentation, and `spot_picker` is only application and presentation.

```mermaid
flowchart LR
  P["presentation"] --> A["application (Blocs)"]
  P --> D["domain"]
  A --> D
  DA["data"] --> D
  D --> C["pure core: error, usecase, utils, logger, session port"]
  DI["core/di (composition root)"] -.registers.-> DA
  DI -.registers.-> A
```

The dependency rule is the most important one, and it is **checked by a script**, not only written down:

| Rule | Why |
| --- | --- |
| `domain` imports only the Dart SDK, `equatable` and pure-Dart `core/` files | Business rules testable without Flutter or plugins |
| `data` implements the `domain` interfaces | A fake repository swaps for a real one in DI only |
| `presentation` never imports `data` | Screens do not know where data comes from |
| A feature never imports another feature or `lib/app` | Features move or go away without breaking others |
| `core/` never imports a feature, except `core/di` | `core/di` is the composition root |

When `core` needs something from a feature it declares a **port**. For example `SessionBloc` (in `core/session`) depends on a `SessionPort`; the `auth` feature implements it in `AuthSessionAdapter` and `core/di` connects both. The same idea keeps plugins at the edge: `google_maps_flutter` is imported only in `app_yard_map.dart`, `mobile_scanner` only in `app_camera_view.dart`, Drift only in the outbox files, and the audit script enforces it.

**Dependency injection.** [GetIt](https://pub.dev/packages/get_it), exposed as `sl`. `setupDependencies` registers the core services (config, logger, clock, storage, `http.Client`, `ApiClient`, the mock data, connectivity, permissions, location, the Drift outbox, the theme and preference Blocs), then one `register<Feature>Feature` per feature, then `SessionBloc` (it needs the port the auth feature provides) and last the startup feature. Repositories and usecases are lazy singletons; page Blocs are factories, a new one per screen. Only the composition root reads `sl`; widgets get their Bloc through `BlocProvider`.

**Startup.** The splash is not decoration. `StartupBloc` runs registered `StartupStep`s in order (saved theme mode, app preferences, stored session, and whatever a feature added) and shows their progress (ADR-0002). A step returns a `Result` and handles by itself what must not block an offline start.

**Routing.** [go_router](https://pub.dev/packages/go_router) with every path as a constant in `app_routes.dart`. The signed-in area is a `StatefulShellRoute.indexedStack` with the five tabs, so each tab keeps its own stack. The router listens to `SessionBloc` and the startup and re-runs the redirect on every change. Pages never import the router: the page Bloc is created in the route with `BlocProvider` and navigation is passed in as callbacks.

**Bloc is the only state manager.** No Cubit, no `provider`, no `ChangeNotifier`. A feature-level Bloc calls usecases; a screen-local Bloc (the map sheet, the map layer, the map focus) holds only transient UI state. Events that can overlap use transformers: `droppable()` for the barcode stream, which repeats the same code many times a second, and for the "I have the car" button, which must not double submit.

**Errors are values.** Infrastructure throws typed `AppException`s. A usecase calls the repository inside `try/catch` and returns a sealed `Result<T>` (`Success` or `ResultFailure`), never throwing. `mapExceptionToFailure` turns an exception into a `Failure` that carries a user-facing message, and because `Result` and `Failure` are sealed, a `switch` that forgets a case does not compile.

```mermaid
flowchart LR
  R["ApiClient / storage"] -- "throws AppException" --> Repo["Repository"]
  Repo -- throws --> U["Usecase"]
  U -- "mapExceptionToFailure" --> RES["Result of T"]
  RES --> B["Bloc: switch on Result, emits state"]
```

| Exception | Failure | Default message |
| --- | --- | --- |
| `NetworkException` | `NetworkFailure` | No connection. Try again in a moment. |
| `UnauthorizedException` | `UnauthorizedFailure` | Your session expired. Sign in again. |
| `InvalidCredentialsException` | `InvalidCredentialsFailure` | Employee ID or password is incorrect. |
| `AccountLockedException` | `AccountLockedFailure` | Too many tries. The account is locked. |
| `ServerException` | `ServerFailure(statusCode)` | Couldn't finish. Try again. |
| `StorageException` | `StorageFailure` | Couldn't read this phone's data. |
| anything else | `UnexpectedFailure` | Something went wrong. Try again. |

JSON models are written by hand (`fromJson` / `toJson`), with no code generation for JSON. Drift's generated file is the one allowed exception, recorded in the audit configuration.

**Design tokens and theming.** Colours live in `AppColors.light` and `AppColors.dark`, with the same role names in both, read as `context.colors`. Spacing, radius, sizes and durations are tokens (`AppSpacing`, `AppRadius`, `AppSizes`, `AppDurations`), text styles are in `AppTypography` (Inter 400, 500, 600 and 700), and sizes scale with the screen through `flutter_screenutil_plus` on the design's 390 x 844 frame, but only inside the tokens: a widget writes `AppSpacing.lg`, never `16.w`. Dark mode differs only in colours; no widget casts a shadow, depth is a 1 px border. The theme follows the system and can be forced in Settings, and it is saved in `shared_preferences`. `lib/core/widgets` holds more than 60 base widget files (buttons, cards, sheets, status pills, the camera view, the yard map, the drive view) that every screen is built from, and user-facing strings live in per-feature `*_strings.dart` files, never in a widget.

### Offline-first in depth

A yard is a field of metal and concrete, often with weak signal. A porter who parks a car must be able to tap "I parked here" and move on. So the phone, not the server, is the first place a change is written.

#### The local database

The phone's own database is a Drift (SQLite) database, `OutboxDatabase`, schema version 2, opened in DI (tests pass an in-memory one). It has two tables:

| Table | Columns | Meaning |
|---|---|---|
| `OutboxEntries` | `id` (text, made on the phone), `type` (text, such as `check_in`), `payload` (text, the change as JSON), `createdAt` (integer, milliseconds since epoch, UTC), `attempts` (integer, 0 by default), `nextAttemptAt` (integer, optional), `lastError` (text, optional) | the changes that wait to be sent, with the primary key `id` |
| `LocalRecords` | `id` (text), `kind` (text, such as `check_in` or `vehicle_status`), `payload` (text), `at` (integer) | a local record of each change, by kind |

```mermaid
erDiagram
  OUTBOX_ENTRIES {
    text id PK "microseconds-random, made on the phone"
    text type "check_in, photos, vehicle_parked ..."
    text payload "JSON of the change, with its own at time"
    int createdAt "ms, UTC"
    int attempts "failed sends so far"
    int nextAttemptAt "null means it can go now"
    text lastError "why the last send failed"
  }
  LOCAL_RECORDS {
    text id PK
    text kind "check_in, task_status, vehicle_place ..."
    text payload "JSON"
    int at "ms, UTC"
  }
  OUTBOX_ENTRIES ||..o| LOCAL_RECORDS : "check_in shares the id"
```

The two tables have different jobs. The **outbox** is the queue of changes still to send, emptied as the server confirms. **Local records** are what the phone made and keeps to show again, whether sent or not, so a list can render a change before the server knows it. The kinds are `check_in`, `vehicle_status`, `vehicle_place`, `vehicle_history`, `vehicle_keys` and `task_status`. A repository that reads data overlays these records on the mock's answer, which is why a task the porter just parked shows as "Done" at once. The v1 to v2 migration only creates `local_records` and leaves the outbox untouched.

#### A write is saved locally first, with the time it happened

A repository calls `Outbox.enqueue(type, payload)`, which builds an id from the clock and a random number, JSON-encodes the payload and inserts the row. It resolves only when the row is on disk, and only then does the screen say "Saved on this phone". The payload carries everything about the change at the moment it was made, including `at`, the time it happened, so sending it hours later never depends on what the app knows then. The check-in repository does exactly this: it takes the time `at` (the check-in time, or now, in UTC), enqueues a `check_in` change with the VIN, the vehicle, the triage area, the place and `at`, saves a local record, and, when there are photos, enqueues a `photos` change with the VIN, the photo count and `at`.

The change types the app writes today are `check_in`, `photos`, `vehicle_parked`, `vehicle_status_changed`, `task_progress`, `vehicle_seen`, `vehicle_rechecked_in`, `spot_taken`, `vehicle_found_elsewhere` and `vehicle_reported_missing`. Two differences from the contract: the app writes `photos` where the contract has `photos_added`, and it never writes `task_started` or `task_late_reason`.

#### The sync engine

Two small classes do the sending, both in `core/storage/outbox/`:

- **`OutboxScheduler`** ticks every 10 seconds and also each time the connection comes back, and only calls the syncer. It is foreground only: a closed app sends when it opens. There is no WorkManager or background isolate.
- **`OutboxSyncer.drainOnce()`** does one pass. It returns at once if a pass is already running (the flag is set before the first `await`, so two callers cannot both start) or if the phone is offline. Otherwise, for each registered `OutboxHandler` (one per change type) it reads `due(type, limit: 100)`, oldest first, and hands the batch to the handler.

The handler answers with a sealed `OutboxOutcome`, and the syncer takes out of the outbox **only what the server confirmed**:

| Outcome | What the syncer does |
| --- | --- |
| `AcceptedAll` | Removes every entry of the batch |
| `AcceptedPartial(ids, reason)` | Removes the accepted ones; the others wait for a retry |
| `RejectedRetryable(reason)` (no network, a 5xx, or a thrown exception) | Keeps the batch and schedules a retry |
| `RejectedPermanent(reason)` (a 4xx that is not about the session) | Removes the batch and logs the reason |

Retries use exponential backoff with jitter, stored per entry in `nextAttemptAt`, so `due()` returns only the rows whose time has come. The wait starts at 5 seconds and doubles with each attempt. The waits are 5 s, 10 s, 20 s, up to 5 minutes, plus up to one second of jitter so many phones do not knock together. Because the row id is made on the phone, it can double as the server's key against duplicates: sending a change twice after a lost answer must do no harm.

Two things in this design are not what the contract describes, and they matter. First, the syncer drains **one type at a time** (a loop over handlers), while the contract says changes go "in the order they happened". With a real server, a `vehicle_parked` could be sent before the `check_in` it depends on, because they sit in different batches; the real sender needs to send mixed types in creation order. The stub hides this because it accepts everything. Second, the payloads are the phone's own flat maps (`{vin, vehicle, areaId, place, at}`), not the contract's `Change` (`clientChangeId`, `type`, `occurredAt`, a typed `payload`), and photo bytes are held in memory in the Bloc and never written to the outbox, only their count is. A real handler needs a mapping layer per type.

On conflicts, the rule is decided in ADR-0078: the porter never sees a conflict, the phone's change wins once the porter has touched a record, and a late change is never discarded. The server half of that is the backend's work; the phone side only guarantees that a change is kept until confirmed and carries its original time.

#### What the UI shows

The same facts reach the porter in four places: the **sync pill** next to the avatar on every tab (green "Synced", yellow "N pending" or offline, red when a change was refused, violet while something is coming or going), the red badge with the count on the Sync tab icon, the **Sync tab** (status card, the map version, the list of what waits and what was sent), and the "Saved on this phone, it syncs when signal returns" line on a done screen. The count comes from `Outbox.watchCount()`, a Drift stream, through `PendingChangesBloc`, so it updates the moment a row is written or removed.

```mermaid
stateDiagram-v2
  [*] --> Synced
  Synced --> Pending: change written to the outbox
  Pending --> Pending: offline, the scheduler finds nothing to do
  Pending --> Synced: server accepts the batch
  Pending --> Retrying: send fails (5xx, timeout)
  Retrying --> Pending: backoff time passes
  Retrying --> Failed: server refuses with a reason
  Failed --> Synced: the porter taps Try again and it goes through
```

The Sync tab shows `Failed` when a row has a `lastError`, and "Try again" calls the same `drainOnce`. Here is a check-in made with no signal and sent later:

```mermaid
sequenceDiagram
  participant P as Porter
  participant R as FakeCheckInRepository
  participant O as Outbox (Drift)
  participant Sc as OutboxScheduler
  participant Sy as OutboxSyncer
  participant H as OutboxHandler
  P->>R: Finish check-in (no signal)
  R->>O: enqueue check_in with at
  R->>O: put local record, enqueue photos
  O-->>R: rows on disk
  R-->>P: Done, "Saved on this phone"
  Note over P: Sync tab shows 2 changes waiting
  Sc->>Sy: tick every 10 s
  Sy-->>Sc: offline, nothing sent
  Note over Sc: signal returns
  Sc->>Sy: connection event
  Sy->>O: due(check_in), oldest first
  Sy->>H: send(batch)
  H-->>Sy: AcceptedAll
  Sy->>O: remove(ids)
  Note over P: Sync tab moves them to "synced today"
```

### Fake repositories and the road to the real backend

Every feature's `data/` folder has a `Fake...Repository` that implements the domain interface. There are 13 `fake_*.dart` files, in `auth`, `tasks` (two), `yard_map` (two), `check_in`, `vehicles`, `move`, `profile`, `settings`, `sync`, `support` and `legal`. Their pattern is always the same: read a mock with `MockData.read(operationId)`, turn it into an entity through a hand-written model, overlay what the phone did (local records) and enqueue changes into the outbox.

The mock data is `assets/mocks/responses/`, 24 JSON files named by the contract's operation id (`listMyTasks`, `getOccupancy`, `getVehicle`, `porterSignIn`, and so on). They are copied from `backend/api/mocks` by `scripts/sync_mocks.sh`, and a test (`mocks_in_sync_test.dart`) fails if a copy drifts from its source. The clock is a `MockClock` fixed at the mock's moment, 10 December 2026, 10:52 AM in the yard, then running, so "overdue" and "due 10:40" read correctly. A few behaviours are fakes on purpose: `FakeAuthRepository` waits 600 ms, accepts **any** Employee ID, counts a password under 8 characters as wrong and locks the account after 5 wrong tries for 15 minutes, so the error states can be tried.

What the app has for the network is real but unused: `ApiClient` (`core/network`) is a thin JSON client over `package:http` with the bearer token, a 30-second timeout and typed errors (401 to `UnauthorizedException`, other non-2xx to `ServerException`, socket and timeout to `NetworkException`). It is registered in DI and **no repository uses it**; it has `get` and `post` only, no `PUT`, no token refresh, no `problem+json` parsing, and its base URL defaults to a placeholder.

Also missing, and stated as missing in the README: no push (the new-task notification is a local notification, Android only, fired by a debug-only fake arrival started with `--dart-define=FAKE_TASK_ARRIVAL_SECONDS`), no GPS position batches, no photo upload, no pull of server changes, and no cache of server data (the Sync tab's "map saved 3 hours ago" is computed from "now"). Offline-first is proven for **writes**; for reads, "mocks are always available" is not the same as a cache. The status matrix is in the section [How it is built and verified](#how-it-is-built-and-verified).

Because the architecture isolates this, the switch is mostly mechanical in some steps and real design work in others:

```mermaid
flowchart LR
  A["Implement each repository with ApiClient"] --> B["Register it instead of the Fake in register Feature"]
  B --> C["Swap MockClock for SystemClock in DI"]
  C --> D["Replace the stand-in handlers with one sender to POST /v1/sync/changes"]
  D --> E["Parse problem+json, add PUT and token refresh"]
  E --> F["Turn AppRoutes.signInRequired on"]
```

Steps A to C change a class registered under an interface, with no change to a screen, Bloc or usecase. Steps D and E are where the work is: mapping the outbox payloads to the contract, ordering across types, error codes, and refresh. That is also why the mocks were useful and limited at once: they let the screens be built early against the contract, and they are a single happy-path day, so they say nothing about how the phone behaves against a real server.

### Maps, scanning, camera and permissions

**The yard is data, not a Google feature.** The office draws a **yard plan** in the web panel (zones, rows, spots, streets, obstacles, typed areas such as triage, workshop and auction) and the app draws it over Google's satellite imagery with `google_maps_flutter`, behind `AppYardMap`, the only file that imports the plugin. `core/map/` holds the logic (about 3,400 lines): `YardPlan`, `PlanGeometry`, `PlanScene`, `StreetRoute`, the zoom levels and the position Bloc. A zone is coloured by an occupancy band (under 60%, 60 to 89%, 90% or more).

The zoom decides what is drawn (ADR-0020), the same steps on the phone and the web:

| Zoom | `MapDetail` | What is drawn |
| --- | --- | --- |
| below 17 | `outline` | The yard outline and one label |
| 17 | `zones` | Zones and areas in colour |
| 17.5 | `streets` | Streets and the outline of every spot |
| 19 | `spots` | The state of each spot, row numbers, obstacles |
| 20 | `cars` | The cars, and a number every five spots |
| 21 | `numbers` | Every spot number; a finger can pick a spot |

Per ADR-0024 the plan is drawn with the map's own polygons, polylines and markers rather than a painter over the map: neighbouring spots that look alike are merged into one polygon, labels are markers, cars are small pictures rendered once to PNG. The scene is rebuilt only when the detail level or its inputs change, not on every camera frame. A spot is "taken", "free", "blocked" or "reserved", and `PlanSpot.contains(point)` is the point-in-polygon test used both for a tap and for the GPS position. The map tab is one `YardMapPage` whose bottom sheet follows a screen-local `MapFocusBloc` (browse, search, zone or vehicle), so the `GoogleMap` is never rebuilt when the focus changes (ADR-0005). The map keys live in a git-ignored `.env`, not in the repository, and a clone without the keys builds but shows a grey map.

**Location.** `geolocator` behind `LocationPort`, with a position every 2 metres, the last known position first, and only the "while using" permission, never "Always". On Android the stream can run as a foreground service. The shift rule in the design (sample every second and send in batches) is not built, and nothing sends a position anywhere.

**Scanning and camera.** `mobile_scanner` behind `AppCameraView` reads Code 39, Code 128, PDF417, Data Matrix and QR, and stops the camera when the app goes to the background. `ScanVinBloc` is a small state machine (`checking`, `rationale`, `cameraOff`, `scanning`, `detected`, `cantRead`, `confirmed`) that asks the camera permission through a port, shows an explanation before the system dialog, and a "can't read" hint after a timeout ("glare, a bad angle"). Condition photos use the system camera through `image_picker` behind a port; a photo is bytes held in memory.

**Permissions.** Camera, location and notifications each have a port and an adapter over `permission_handler`, and a Bloc that decides between asking, explaining first, or sending the porter to settings when it is blocked. The design has a screen for each state (first open, denied, camera off). The manifest declares camera, fine and coarse location, foreground service location, wake lock and post notifications.

### Quality

The project cannot start an emulator or a device from its tooling, so almost everything is proven by automated tests and by scripts that check what a compiler cannot.

- **Tests.** 249 test files, about 38,000 lines, and about 1,600 test declarations by count (732 `test`, 667 `testWidgets` and 232 `blocTest`; I counted declarations and did not run the suite). `test/` mirrors `lib/`: entities and value objects, usecases against faked repositories, models fed with JSON, the fake repositories over the bundled mocks, Blocs with `bloc_test` and `mocktail`, widgets in both themes, plugin adapters with the platform faked, the outbox on a real in-memory Drift database, and an app-flow test with real DI and router. Time is injected everywhere (`now:`), so tests fix it; the scheduler is tested with `fake_async`, and the syncer tests assert the backoff and that two passes at once run one. A map and a camera cannot render in a widget test, so both wrappers expose a `debugBuilder` hook and the test inspects the configured `GoogleMap` or `MobileScanner` object. ADR-0001 sets the rule: write the test first, and never weaken a test to make something pass.
- **Static analysis.** `flutter analyze` with `strict-casts`, `strict-inference`, `strict-raw-types` and extra lints; `scripts/analyze.sh` also fails on unformatted files. `scripts/test.sh` prints a per-feature summary and keeps the suite's real exit code.
- **The golden rules and the layer checker.** Two Python scripts (standard library only) run before a commit and in CI. `check_layers.py` checks domain purity (also through `core` imports), presentation not importing data, no feature-to-feature imports and `core` not importing features, with `core/di` as the single recorded exception. `audit_rules.py` checks what the analyzer does not: no Cubit, `provider` or `ChangeNotifier`, no JSON code generation (Drift excepted), plugins imported only in their adapter, no user-facing string literals in widgets, no colour, spacing or radius literals, and no `double` for decimal fields. "Golden rules" here are architecture rules, not golden-image tests: there is no pixel-diff testing, and visual fidelity to the design is checked by widget tests and by eye.
- **CI and commits.** A pull-request workflow runs format, analyze, tests with coverage, the layer check and the rules audit, each to completion so one comment reports every gate; a `commit-msg` hook enforces the commit format.

### Key decisions and trade-offs

| Decision | Why | Cost |
| --- | --- | --- |
| Feature-first Clean Architecture, checked by scripts (ADR-0070) | A fake becomes a real repository by changing one registration; rules do not erode | More files and ceremony per feature than a plain app needs |
| Bloc as the only state manager (ADR-0071) | One way to hold state, testable as events in and states out | Boilerplate for small screen-local state |
| Sealed `Result`, usecases never throw (ADR-0074) | The compiler forces every failure to be handled | Every usecase wraps a `try/catch` |
| Hand-written JSON, no generation (ADR-0072) | Readable, no build step | Models can drift from the contract; only the mock-sync test guards it |
| Drift outbox (ADR-0027) | Typed tables, transactions and `watch()` streams that feed the badge | Code generation, four packages, a schema to migrate; chosen without a recorded technical reason |
| Contract-first with bundled mocks (ADR-0084) | Screens built before the server existed, shapes already match | Integration is deferred; the mocks are one happy-path day and ship in the build |
| Check-in ends in triage (ADR-0015) | Matches the real order: arrive, inspect, park | Two trips and two tasks per arriving car; a redesign of the end of check-in |
| Plan drawn with the map's own shapes (ADR-0024) | Gestures and imagery for free, scene rebuilt only on level change | A very large scene file; offline there may be no base tiles, which ADR-0004 flags against Google's terms |
| Foreground-only sync | Simple and testable | A closed app sends nothing until it opens |

What the code says to fix first: send the outbox in creation order across types with one handler, store photos on disk (not only the count), and write a change and its local record in one transaction. Today a crash between the two writes can leave a change without its record or the reverse, and the outbox rows carry no owner, so a shared phone is not handled.

## The office panel (Angular)

The office panel is the desktop side of YardPilot: the screen where dispatchers, yard managers, viewers and an admin watch the yard, send tasks to the porters' phones, manage the vehicle inventory and edit the yard map. It lives in `web/` as an **Angular** application (`yardpilot-office`) written with standalone components and signals.

The status comes first, because it frames everything below. The panel is **built**: every area of the design (W00 to W12) has a page, with desktop, tablet and mobile web layouts and a light and a dark theme. By default it runs on **mock data** (`npm start`). It can also be pointed at the real backend (`npm run start:backend`), but it has **not been run against that backend as a whole**. The sections below say what is real and what is mocked.

### What the panel does, area by area

The sidebar has seven areas plus Settings. Each area is one job: the overview only shows the live map, numbers live in Insights, decisions live in Alerts. Every area is a lazy route under `src/app/features/`.

| Route | Area | What it does |
|---|---|---|
| `/overview` | **Operations overview** (W01) | A live map of the yard: Google satellite imagery under the yard plan drawn as SVG, zones with occupancy colour, porters as moving markers, task destinations and exit areas. Layers menu, map views (satellite + plan, satellite, plan), a zone panel (rows, vehicles, tasks) and a spot panel from zoom 20. |
| `/dispatch` | **Dispatch board** (W02) | Move tasks in three views: **Board** (Pending, Assigned, In progress, Done, plus a "Porters on shift" column to drop a task on), **Table** (AG Grid) and **Vehicles** by stage. Create tasks to a spot, an exit area, the workshop or the auction (New task dialog with a spot plan), assign by drag and drop, bulk assign, reassign, cancel, task detail drawer. "Nearest" assignment is the least loaded online porter in the real backend. |
| `/inventory` | **Vehicle inventory** (W03) | An AG Grid of every vehicle with status chips, filters, column chooser, CSV export and bulk status change. Add, edit and remove a vehicle, VIN decode, a vehicle panel with Overview, Photos, History and Tasks, a photo viewer, and a printable **VIN tag** (drawn with QR code and barcode in the design; the real backend returns text only). |
| `/alerts` | **Alerts** (W04) | Decisions the office must take: a car not found, a VIN already in the yard, an overdue task, a phone offline with changes waiting, a zone almost full. Detail with a small map and a timeline, "Ask porter to check", mark as found, resolve. The backend only raises the field-report alerts; overdue, offline and zone-full alerts exist only as seeded rows. |
| `/insights` | **Insights** (W06) | Tabs Yard, Tasks and Porters, ranges Today, 7 days and 30 days, a zone filter, KPI cards and ECharts charts (check-ins by hour, tasks finished by hour on time versus late, days on the lot). |
| `/map-editor` | **Yard map editor** (W07) | Draws the yard as versions: zones, rows, spots, streets, gates, obstacles, no-parking, service areas and exit areas, with snap, block fill, undo and redo, autosave of the draft, a diff against the published version and **Publish**. Desktop and landscape tablet only. |
| `/operators` | **Porters** (W08) | The roster with status, current task, last sync and unsynced changes, filters, a porter drawer and the add, edit, remove and reset-password flows. |
| `/settings/*` | **Settings** (W09) | Subpages `yard`, `tasks-alerts`, `notifications`, `team` and `security`, built on a draft bar (save or discard). The team and security pages are limited to the yard manager and the admin. |
| `/account/*` | **Account** (W12) | My profile (with the theme choice), Help & support, Keyboard shortcuts. The global search, the notifications panel, the profile menu and the admin's yard switcher (W10) are overlays opened from the shell. |
| `/sign-in` | **Sign in** (W00) | Email and password, company SSO, forgot password, contact support, legal documents, and the states "locked", "offline" and "session expired". |
| `/forbidden`, `/server-error`, `/maintenance`, `/offline`, `**` | **System pages** (W11) | 403, 500, maintenance, offline and a 404 that keeps the navigation when the user is signed in. |

![Sign in (W00): email and password or company SSO, for yard managers and dispatchers. Porters use the phone app.](/images/projects/yardpilot/web/sign-in.webp)
![Operations overview (W01): the live map with zone occupancy, porter markers, the layers menu and the "Live" status chip in the top bar.](/images/projects/yardpilot/web/overview.webp)
![Tablet (768): the sidebar collapses to an icon rail and the map takes the full width.](/images/projects/yardpilot/web/tablet-overview.webp)
![Mobile web (390): top bar with menu, search and notifications, the map full width and the totals in a bottom sheet.](/images/projects/yardpilot/web/mobile-overview.webp)
![Zone detail (W01): a side panel with the rows of one zone, the free spots by code and the most recent vehicles.](/images/projects/yardpilot/web/zone-detail.webp)
![Dispatch board (W02): Pending, Assigned, In progress and Done, and the porters column where a task card is dropped to assign it.](/images/projects/yardpilot/web/dispatch-board.webp)
![Mobile web: the dispatch board becomes a list of cards with a full-width New task button.](/images/projects/yardpilot/web/mobile-dispatch-board.webp)
![Dispatch, table view (W02): the same tasks as an AG Grid, with reason, route, porter and due time.](/images/projects/yardpilot/web/dispatch-table.webp)
![Tablet: the dispatch table view with the rail and fewer visible columns.](/images/projects/yardpilot/web/tablet-dispatch-table.webp)
![New task (W02): the dialog picks a vehicle, a reason and a destination (spot, exit area, workshop or auction) and shows the zone as a spot plan.](/images/projects/yardpilot/web/new-task.webp)
![Vehicle inventory (W03): status chips with counts, filters, a column chooser and the grid.](/images/projects/yardpilot/web/inventory.webp)
![Mobile web: the inventory becomes cards, with filters behind one Filters button.](/images/projects/yardpilot/web/mobile-inventory.webp)
![Vehicle panel (W03): location on a small map, keys, check-in photos, movement history and the actions "Create move task" and "Send to exit area".](/images/projects/yardpilot/web/vehicle-panel.webp)
![Tablet: the vehicle panel opens over the dimmed list at 420 px wide, behind a scrim that closes it on click and on Esc.](/images/projects/yardpilot/web/tablet-vehicle-panel.webp)
![Alerts (W04): open alerts by type and the detail the dispatcher needs to decide.](/images/projects/yardpilot/web/alerts.webp)
![Insights (W06): KPI cards, occupancy by zone, check-ins by hour, tasks finished by hour and days on the lot.](/images/projects/yardpilot/web/insights.webp)
![Yard map editor (W07): layers, tools (zone, street, row, block fill, single spot, gate, service area, obstacle, no parking, measure), a draft summary against v214 and the Publish button.](/images/projects/yardpilot/web/map-editor.webp)
![Porters (W08): who is online, what they are doing, where, and which phones have changes not yet synced.](/images/projects/yardpilot/web/porters.webp)
![Settings, Yard (W09): the form with a save or discard bar.](/images/projects/yardpilot/web/settings-yard.webp)

### Architecture

#### Stack

The stack is Angular with TypeScript, RxJS (only for streams: HTTP and the live channel), Angular CDK, AG Grid Community for the tables, ECharts for the charts, `@googlemaps/js-api-loader` for the map, Vitest through the `ng test` runner, Playwright for the end-to-end tests, `ng-openapi-gen` for the generated client and Prettier. Components use the `yp` prefix and SCSS. The production build enforces budgets (initial bundle warning at 900 kB and error at 1.5 MB).

#### Project structure

The folders of `src/app`:

| Folder | What it holds |
|---|---|
| `app.config.ts`, `app.routes.ts` | the providers (router, HttpClient with interceptors, API root, live transport) and the lazy routes under the shell |
| `core/` | services with no screen: `api/` (the generated client, never edited, plus problem and error-page helpers), `auth/` (store, guard, interceptor, capabilities, session), `mock/` (interceptor and router), `live/` (live service, WebSocket and replay transports), `state/` (the loadable state), `storage/` (local store and cookies), and theme, time, layout, nav, chrome, keyboard, area kinds and spot helpers |
| `shared/` | `ui/` (icon, drawer, modal, scrim, state panel, toast), `charts/` (the ECharts directive and palette) and `map/` (the yard map component, geometry, projection and street geometry) |
| `layout/` | the shell (sidebar, rail, top bar, mobile sheet) and the navigation items |
| `features/` | one folder per area: overview, dispatch, inventory, alerts, insights, map-editor, operators, settings, account, auth and system; each has its routes, page, store, logic, components and specs |

Two rules shape the tree, and a script enforces them (`check_web_layers.py`, run by `verify.sh` and by CI). **A feature never imports another feature**: if two features need the same thing it moves to `shared/` (UI) or `core/` (logic). And `core` and `shared` never import `features`. Inside a feature, pure logic lives in plain `*.logic.ts` files (filtering, sorting, geometry, mapping) so it is tested without a TestBed, and a `*.store.ts` holds the signals and calls the API.

#### Routing and guards

Every area is `loadChildren` or `loadComponent`, so its code is downloaded the first time the user opens it. The signed-in pages sit under `ShellComponent` and one guard. The empty path redirects to the overview, and any unknown path goes to a 404 page inside the shell.

`authGuard` sends a signed-out visitor to `/sign-in?returnUrl=...` and `guestGuard` sends a signed-in user away from `/sign-in`. The map editor has a `canDeactivate` guard that saves a pending edit before leaving and asks only if it cannot be saved. `withComponentInputBinding()` binds route and query params to component inputs; the dispatch page, for example, reads `?new=1` and `?task=<id>`.

#### State: signals and small stores

There is no global store library. Each screen has a `*.store.ts` that holds a `Loadable<T>` (`core/state/loadable.ts`): a small class with `status` (`loading`, `ready`, `error`), `data` and `error` signals, a `load(silent)` that keeps the old data visible during a reload, and `patch()` for optimistic updates and live events. A page switches on `status()` and shows `<yp-state-panel>` for loading, empty and error. Writes are optimistic: the store changes the list first, calls the API, and restores the previous list if the call fails (see `assign` and `cancel` in `dispatch.store.ts`). Time never comes from `new Date()` but from a `Clock` service, formatted in the yard's time zone, which is what lets the mocks freeze "now" at the moment of the data.

#### Auth and roles

The session (`OfficeSession`: tokens and `Me`) lives in `sessionStorage` through `BrowserStore`; it survives a reload and disappears when the tab closes. Preferences such as the theme use `localStorage`, and the last email is kept in a cookie. An e2e test checks that no token ends up in a cookie. `authInterceptor` adds `Authorization: Bearer` to every `/v1/` call except `/v1/auth/` and marks the session as expired on a 401, which the shell shows as "Session expired".

Roles come from `Me.role` and are mapped to capabilities in `core/auth/capabilities.ts`:

- `porter` and `viewer` have no capabilities.
- `dispatcher` has `task.write`, `vehicle.write`, `alert.resolve`, `map.edit` and `operators.write`.
- `yard_manager` has the dispatcher ones plus `settings.write`, `team.manage` and `security.manage`.
- `admin` has the manager ones plus `yard.switch`.

Components call `inject(AuthStore).can('task.write')` to hide or disable what a role cannot use. The comment in the code says it plainly: the server enforces the same rules and the panel only hides. A `roleGuard(capability)` that redirects to `/forbidden` exists in `auth.guard.ts` but no route uses it yet; the gating today is inside the pages.

#### The API client generated from the contract

The panel never builds a URL by hand. The OpenAPI file `backend/api/openapi.json` is the single contract, and `ng-openapi-gen` turns it into typed functions and models:

```mermaid
flowchart LR
  C["backend/api/openapi.json"] -->|"npm run generate:api"| G["ng-openapi-gen"]
  G --> M["core/api/generated/models: 216 files"]
  G --> F["core/api/generated/fn: one function per operation"]
  F --> S["stores call inject(Api).invoke(fn, params)"]
  C -->|"build_mocks.py"| K["backend/api/mocks"]
  C -->|"ADR-0055"| B["backend interfaces"]
  CI["CI Web"] -->|"regenerate and diff"| G
```

The client is generated by `ng-openapi-gen` from `backend/api/openapi.json` into `src/app/core/api/generated`, with enums as type aliases.

With `"services": false` there are no per-tag service classes, only standalone functions (one per operation, 124 operationIds in the contract) and one thin `Api` helper. A store calls `await inject(Api).invoke(listVehicles, { yardId })` and gets a typed result; failures become text with `toApiError(e)` (`core/api/problem.ts`, which understands the contract's Problem body). The generated folder carries a "DO NOT EDIT" header, and CI has a step "API client is up to date with the contract" that regenerates it and fails on a diff. This is also why a change that needs the API to change is only finished with the backend: contract first, then mocks, service and client.

#### Mock mode versus real services mode

Two environment files and two `angular.json` configurations decide where `/v1` goes:

| | `npm start` | `npm run start:backend` |
|---|---|---|
| Build configuration | `development` | `backend` |
| `environment.useMocks` | `true` | `false` |
| HTTP | `mockInterceptor` answers from `backend/api/mocks` | goes to the network; the dev server proxies `/v1` to `http://localhost:8080` (NGINX), WebSocket included (`proxy.conf.json`, `"ws": true`) |
| Live channel | `ReplayTransport` | `WebSocketTransport` |
| Sign in | any password is accepted | the backend checks it |

The dev server proxies `/v1`, WebSocket included, to `http://localhost:8080` when the panel runs against the real services.

**How the mocks work.** In development the files of `backend/api/mocks` are served as `/mocks/*` (an `assets` entry in the `development` configuration). At startup an app initializer loads `manifest.json` and aligns the `Clock` to its `asOf` date. The interceptor matches each request by method and path against the manifest (`matchOperation` in `mock-router.ts`), picks the response file for the operation (some are keyed by a path parameter, some depend on the persona), waits 120 ms to feel like a network, and returns it. Error variants (401, 404, ...) are files too. The mock files are read with `HttpBackend`, which skips interceptors, so the mock layer does not intercept itself. Writes return the example result and keep no state: the store applies the change optimistically, and a reload forgets it. An email that contains `admin` or `stone` gets the admin answers (with the yard switcher); anything else gets the dispatcher.

The manifest lists 124 operations, the same count as the contract, and the mocks are built from `openapi.json` by `build_mocks.py` and checked by `validate_mocks.py`, so the panel could be built, tested and designed without waiting for the backend.

#### Live updates over WebSocket

This is the part to read carefully. What exists is a complete **client** for the live channel `GET /v1/yards/{yardId}/live`:

- `LiveService` keeps a status signal (`connecting`, `live`, `paused`), the last sequence number and an `events$` stream. On a drop it reconnects with an exponential backoff of 1 s, 2 s, 4 s and so on, never more than 30 s, asking the server to replay what came after `since=<lastSeq>`.
- After a gap, or when the server sends `resync_required`, it emits `resync$` and the screens reload their snapshot.
- The shell starts the channel for the current yard and shows "Live" or "Live updates paused" with the time of the last event.
- `WebSocketTransport` opens `ws(s)://host/v1/yards/{id}/live?since=N&access_token=...`. Browsers cannot set headers on a WebSocket, so the token goes in the query string.
- The stores that follow it: dispatch applies `task.*` events to the board, the overview applies `porter.*` and `occupancy.zone`, alerts applies alert events, the nav counts follow `counts.updated`, and the notifications panel follows `notification.created`.

The transport is replaceable (an injection token, ADR-0037). In mock mode `ReplayTransport` plays the 14 recorded events of `backend/api/mocks/live/events.json` (types such as `porter.position`, `task.assigned`, `occupancy.zone`, `counts.updated`), one every 4 seconds, then stays quiet. Against the real backend the connection opens, but **the backend has no live publisher yet**, so the channel carries no events. The live behaviour is therefore proven by unit tests and by the replay, not by a real server. Porter positions are also designed to arrive in batches every five minutes, so the map shows a last known position with its time.

#### Tables and charts

**AG Grid Community** powers the two big tables: the vehicle inventory (`vehicle-grid.component.ts`) and the dispatch table view (`task-table.component.ts`). Cell renderers and column rules are plain functions in `grid-cells.ts` and `task-table.cells.ts`, tested without a browser, and the dispatch table view is loaded with `@defer`. On mobile the inventory and the tasks become cards instead (`vehicle-cards.component.ts`).

**ECharts** draws the Insights charts through one directive, `[ypChart]`, which takes a function from the theme palette to an ECharts option. The library is imported on first use (`import('echarts/core')`, only bar and line charts, grid, tooltip, mark line and the canvas renderer), so it is not in the main bundle, and the chart redraws when the theme changes (ADR-0035).

The **yard map** is not a chart library: the plan is SVG (zones, rows, spots, streets) projected over Google Maps satellite imagery (`@googlemaps/js-api-loader`, used only inside `shared/map`). Without a `GOOGLE_MAPS_API_KEY` in `web/.env`, the plan is drawn on a plain backdrop and a notice says so. `scripts/sync-env.mjs` writes the key into the git-ignored `src/environments/maps-key.ts` before start, build and test, because Angular does not read `.env` by itself.

### Responsive design: desktop, tablet and mobile web

There are three layouts and two themes. `BreakpointService` (CDK `BreakpointObserver`) exposes `size()` as a signal: **desktop** from 1280 px, **tablet** from 768 to 1279, **mobile** up to 767. The design was drawn at 1440, 768 and 390.

| | Desktop (1280+) | Tablet (768 to 1279) | Mobile web (up to 767) |
|---|---|---|---|
| Navigation | Sidebar 240 wide, always open, with the yard switcher for the admin | Icon rail 72 wide | Top bar with a menu button, search and a bell; the menu opens as a full-height sheet |
| Detail panels | Side panels (task, vehicle, porter, zone) next to the content | The same panels open over the content at 420 wide with a scrim | Full-screen pages with a back button |
| Tables | AG Grid | Fewer columns, the rest in the Columns menu | Cards: title, status chip, two or three fields |
| Dispatch board | Four columns plus the porters column | Two columns, the rest scrolls sideways | Tabs with a count each; one column at a time |
| Forms and dialogs | Modal | Modal | Full-screen page with a fixed footer; confirmations stay dialogs |
| Map editor | Full editor | Landscape only; portrait shows a "rotate the tablet" notice with a read-only map | A notice "Drawing zones and rows needs a desktop or a tablet in landscape", with a read-only map |
| Tap targets | Normal | 44 px | 44 px |

The **Tablet** and **Phone** tabs of the screen carousel in the panel section show these layouts on the same screens.

Honest note on the design file: the tablet and mobile frames for the list screens are short drafts with three sample rows, drawn to fix the layout rules, not the full desktop content. The built panel follows the rules, and `e2e/layout.spec.ts` checks it at all three widths.

**Light and dark.** `ThemeService` keeps the choice (`light`, `dark` or `system`) in `localStorage` and sets `data-theme` on `<html>`. All colours are CSS variables from `src/styles/_tokens.scss` (`--yp-background`, `--yp-surface`, `--yp-accent`, the success, warning, error and info families), taken from the "Color" collection of the design file with its Light and Dark modes. Components never use a literal colour, so the theme only swaps the variable values; the ECharts palette is read from the same variables. Layout does not change between themes. The screens in the carousel switch to their dark version when the blog is in dark mode: the layout is the same, only the token values change, status chips keep a tinted background with a readable text colour and the board columns keep their hue per status.

### Quality

**Test first.** ADR-0028 says no production code without a failing test first: write one small test, watch it fail for the right reason, write the least code, refactor green. Tests assert behaviour and stub only the edge (`Api`, `LIVE_TRANSPORT`, `BreakpointService`).

| Layer | Tool | Size | What it covers |
|---|---|---|---|
| Unit | Vitest through `ng test` (jsdom) | **165** `*.spec.ts` files, about 1,900 `it` and `test` cases (counted from the source, not from a run) | Pure logic (`*.logic.ts`: filtering, sorting, geometry, spot numbering, draft diffing), stores, guards, interceptors, the live service and its backoff, the mock router, capabilities, the theme, and components |
| End to end | Playwright on Chromium against the dev server with mocks, one worker | **5 spec files**, 10 `test` declarations (some run at three widths) | See below |

The five Playwright specs:

- `panel.spec.ts`: a signed-out visitor is sent to sign in and returns to the page they asked for; the last email is kept in a cookie and the session in `sessionStorage` with no token in a cookie; an unknown address shows the 404 inside the shell; the theme choice is saved and applied; every area (overview, dispatch, inventory, alerts, insights, map editor, porters, settings, account) opens with its data and **no console error** at 1440, 768 and 390; on mobile the menu opens as a sheet and a link closes it.
- `layout.spec.ts`: the repository rule "nothing overlaps another element in the same plane and no text is cut off". `layout-probe.ts` measures every element on 11 routes at the three widths and fails with a list of overlaps and clipped text.
- `sign-in.spec.ts`: the sign-in page and its help desk and legal dialogs, with no overlap at three widths.
- `font.spec.ts`: the panel loads its own Inter in the four weights it uses.
- `favicon.spec.ts`: every icon link is served and the vector one is the pin.

**Gates.** `bash scripts/verify.sh` runs the layer check, `prettier --check`, `tsc --noEmit` and the whole unit suite, one after the other, and stops at the first failure. `scripts/test.sh` wraps `ng test` and `tsc` in a machine-wide lock with a memory cap, because the development laptop has 16 GB and froze when several heavy processes ran together (ADR-0039). The **CI Web** workflow runs on pull requests: install, regenerate the API client and diff it, format check, type check, unit tests, layer boundaries, a production build with budgets, a summary comment, and an OSV scan of `package-lock.json`. Playwright has its own workflow (`ci-web-e2e.yml`).

**Accessibility.** There is no automated axe-style scan in the repository. What exists is a set of written rules, checked by unit and e2e tests: every control has a name, icons beside text are decorative, state is never colour only, focus is visible, dialogs and drawers trap focus and close on Esc, every overlay has a scrim, route changes move focus to `<main>` and announce the new title in a visually hidden live region, and the keyboard shortcuts have their own page. It would be wrong to call this a certified accessible panel.

### Key decisions and trade-offs

- **Contract first, generated client (ADR-0030).** The panel was built against the OpenAPI file and its mocks, without waiting for the backend. The price: every change to the API is a change to the contract, the mocks, the service and the client together, and CI fails when the client drifts.
- **Mocks as an HTTP interceptor (ADR-0032).** The same code path (generated functions, `HttpClient`) runs in both modes, so switching to the backend is a configuration, not a rewrite. The trade-off is that mocks keep no state, so a flow such as "add a vehicle, then find it" cannot be demonstrated end to end on mocks.
- **Feature folders with one-way dependencies (ADR-0029)**, enforced by a script instead of by convention. Some duplication is accepted to keep features independent.
- **Signals and small stores (ADR-0031)** instead of a state library: less ceremony, enough for screens that load a snapshot and patch it from live events.
- **A replaceable live transport (ADR-0037).** The channel could be tested and demonstrated before a publisher existed.
- **The session in `sessionStorage` (ADR-0036)** and a planned move to an httpOnly cookie for the refresh token (ADR-0048). The panel does not refresh tokens yet, so sessions are short.
- **The plan as SVG over Google Maps (ADR-0040)** replaced an earlier SVG-only map (ADR-0033). It needs a restricted browser key and degrades to the plain plan without one.
- **AG Grid Community and lazy ECharts (ADR-0034, ADR-0035)**: a mature grid for thousands of rows with column state, and a chart library kept out of the first bundle.
- **The design file is the truth (ADR-0038).** The PNG exports in `design/screens/` are stale; the live FigCraft file is what the panel is compared against, and every popover has a scrim.
- **The map editor is desktop and landscape tablet only**, by decision: precise drawing on a phone is a poor experience, so mobile gets a read-only map.

### Honest status: what is mocked

| Piece | State |
|---|---|
| All areas W00 to W12, three layouts, two themes | Built and covered by tests |
| Data in `npm start` | Mock files; writes are accepted and forgotten on reload; any password signs in |
| Generated client for 124 operations | Real, in sync with the contract (checked by CI) |
| `npm run start:backend` | Wired (proxy, no mocks), but **not run against the backend as a whole**; some services answer with seeded or simplified data (occupancy, insights, notifications) |
| Live channel | Client complete; replay of 14 recorded events in mock mode; **no publisher on the backend**, so no events in real mode |
| Alerts | Resolution is real; only field reports create alerts, late, offline and full-zone alerts are seeded |
| Photos | The panel sends none to a store; the backend has no object storage yet |
| SSO | Simulated by the backend |
| Token refresh | Not in the panel yet |
| Google imagery | Needs a Google Maps key; without it, a plain plan with a notice |
| Roles | Hidden in the UI by `can()`, enforced by the server; the `roleGuard` is defined but not yet applied to routes |
| Small known gaps | `?zone=` is sent to the editor but not read; map presets are saved in the browser, not shared; charts offer only the three ranges; "Preview in app" of a draft has no backend |

The full status matrix of the system is in the section [How it is built and verified](#how-it-is-built-and-verified), and what the backend still owes the panel is in `docs/backend-contract-gaps.md`.

## The landing page

**Status first, so nothing here is read as more than it is: the landing page is designed and documented, not built.** It exists as two pages of the FigCraft file (`Landing Page - Light Mode` and `Landing Page - Dark Mode`) and in `design/landing.md`. I searched the whole repository for `landing`, `hero` and `marketing`, including `web/src`, `backend/`, `mobile/lib`, `database/` and the sibling `YardPilot-ci` copy. There is no marketing site, no Angular route and no component for it. The only hits in code are unrelated (a search spec, mock text, iOS project files). The endpoint the demo form needs, `POST /v1/public/demo-requests`, is described in `design/changes-data.md` but is not in `backend/api/openapi.json` or in the mocks. Everything below describes a design, with its words and decisions, and the images are exports of that design.

### Purpose and audience

The page is the public face of the product: it has to explain in one screen what YardPilot is and push a visitor to **Book a demo**. The audience is the person who runs a vehicle yard (a dealer group, a reconditioning lot, a rental or fleet yard, an impound or salvage lot, the four segments of the Solutions page) and who judges a tool by whether it replaces radios, clipboards and spreadsheets. The product is a phone app for porters and a web panel for the office, so the page speaks to both: the manager who buys and the porter who has to use it.

The structure was based on two real products, Limble and Fleetio: a nav with a demo button, a hero with one promise and two buttons, feature rows that pair a screenshot with a short text, outcome blocks, a block per role, a closing call to action and a footer with link columns. The design notes record that the first version copied only the structure and was judged plain. The second version gave it a point of view, described below.

### What exists in the design

The light page holds 23 landing frames plus two shared components. Each desktop page has its own layout on purpose, because the design notes ask for no repeated layouts.

| Frame | Size | Content |
|---|---|---|
| L01 Home | 1440 x 5698 | the main page, described section by section below |
| L02 Pricing | 1440 | three plans, comparison table, billing questions |
| L03 Solutions | 1440 | dealer groups, reconditioning lots, rental and fleet yards, impound and salvage |
| L04 Contact, L05 Book a demo, L06 Demo requested | 1440 | message form; demo form (name, work email, yard name, vehicles per day); confirmation |
| L07 Live yard map, L08 Porter app, L09 Dispatch board | 1440 | one product page each |
| L10 About, L11 Resources | 1440 | manifesto, values and team; search, featured article, six article cards, release list |
| L12 to L22 | 390 | one-column mobile versions of the pages above (L12 is the home) |
| L23 Home Tablet | 768 | a draft of the home at tablet width |

The header and footer are two components, `Landing / Header` and `Landing / Footer`, and every page and every dark twin holds an instance, so the menu or the footer links change in one place. The dark page mirrors the frames: desktop twins L01 to L11 and mobile twins L12 to L22, plus a dark tablet L23 (the notes say it does not exist, but the file has it).

### Information architecture of the home page

The home (L01) has eleven blocks. The order is the argument of the page.

| # | Section | What it says | Why it is there |
|---|---|---|---|
| 1 | Header | Product, Solutions, Pricing, Resources, Company, Sign in, **Book a demo** | Sign in sends existing users to the panel; the pink button is the one action of the site |
| 2 | Hero | "Know where every car is. Before anyone asks." A phone app that never stops working plus a live map for the office. Buttons: Book a demo, See how it works. Under them: "Android and iOS", "Web panel for the office", "No hardware to install" | One promise, two buttons, and the real Operations overview with floating cards (a moving car, an offline porter, a late task) |
| 3 | The three questions every yard asks all day | "Where is the 2019 Camry?", "Who is moving what, and are they late?", "Did that phone sync?" | The copy starts from the visitor's daily pain, and each question maps to a feature (search and map, tasks and alerts, offline sync) |
| 4 | One platform, three ways to work the yard | Tabs: Porter app, Dispatch board, Live map, Alerts and insights, with the dispatch board and the phone composed from real screens | The tour, with a link "Explore the porter app" |
| 5 | A day in the yard | Six steps from 7:00 AM check-in to 5:30 PM "See how the day went" | Shows the product as a story instead of a feature list |
| 6 | Offline first | "A lot with no signal is still a lot with no lost cars": saved on the phone first, sent when the signal is back, the office always knows | The strongest technical promise, with the real offline drive screen |
| 7 | Radios, clipboards and spreadsheets, or YardPilot | A seven-row table (finding a car, handing off a move, proof of condition, where the keys are, dead zones, late work, history of a car) | Names the competitor the visitor actually has |
| 8 | Built for everyone who touches a car | Porters (phone), Dispatchers, Yard managers, Viewers (web panel) | Mirrors the four roles of the product |
| 9 | Questions we hear | Six FAQ items (offline, hardware or tags, drawing the yard, who sees what, export, time to start) | Removes objections before the call to action |
| 10 | Closing band | "See your yard live in 30 minutes": a sample of the visitor's vehicles is loaded and walked through the map, the app and the board | One more Book a demo, on the full pink |
| 11 | Footer | Four link columns, tagline "Every car, every spot, live." | Shared component |

![Full home page of the landing, light theme, 1440 px wide](/images/projects/yardpilot/landing/home-desktop-light.webp)

*L01 Home, light: hero, the three questions, the tour, a day in the yard, offline, the comparison table, roles, FAQ and the closing band.*

![Full home page of the landing, dark theme](/images/projects/yardpilot/landing/home-desktop-dark.webp)

*L01 Home, dark twin: same layout with the Dark mode of the colour variables.*

### Section close-ups

![Hero with the product overview and floating cards](/images/projects/yardpilot/landing/section-hero.webp)

*The hero: one promise, two buttons, and the real Operations overview with floating cards.*

![The product tour with the dispatch board and the phone app](/images/projects/yardpilot/landing/section-tour.webp)

*The tour: dispatch board and phone app composed from the real W01, W02 and app screens.*

![A day in the yard in six steps](/images/projects/yardpilot/landing/section-day-in-the-yard.webp)

*A day in the yard, from the first truck at the gate to the last exit of the evening.*

![Offline first block with the offline drive screen](/images/projects/yardpilot/landing/section-offline.webp)

*Offline first: three numbered promises beside the real offline navigation screen.*

![Comparison table of today's tools against YardPilot](/images/projects/yardpilot/landing/section-comparison.webp)

*Radios, clipboards and spreadsheets against YardPilot, one row per daily problem.*

### Copy and tone

The copy is short, plain and concrete. Headlines are full sentences or questions in the voice of the yard ("Know where every car is. Before anyone asks.", "Colors that say where the next car goes", "Three taps from the gate to the spot"). The vocabulary matches the product: spots, rows, zones, "Exit area" (the design rule that auction is only a vehicle status). The porter card on the Porter app page is written in the first person ("I see my tasks and my yard, not the whole company").

The page is also careful about what it does not claim. The design notes list the placeholders to replace before a launch: the segment images and team photos (grey blocks), the customer story card (no customer is named in the product docs), and prices. The three plans say "Talk to us" because no price was given, and no number of customers or cars is claimed anywhere. The demo figures that do appear (1,284 vehicles, an older figure of the mock data that the mocks later replaced with 924, and a Camry in C-R4-S17) are the mock data of the product screens, not marketing claims.

### Visual language

- **Colour.** The site's primary colour is the pink `color/accent` (`#E41665`, decision of 2026-12-19), not the navy of the product: buttons, links, the closing band, and the footer in the pressed pink. Navy (`#093352`) keeps the text and the dark bands, and headlines stay in the dark text colour. Hero backgrounds alternate between a pale pink tint, white, light grey and navy.
- **Type.** Inter throughout, the same family as the app and the panel.
- **Imagery.** The product pictures are scaled copies of real frames (W01, W02 and the app's Tasks and Move screens), so the page shows the solution as it is. Illustration is limited to icons and the pink step circles.
- **Light and dark.** Every desktop page has a dark twin, built by setting the `Color` variable collection to Dark on the frame. The dark home swaps the pale pink hero for a deep maroon and the grey bands for near-black, keeping the pink closing band.
- **Responsive.** The rule is: from 1024 up the desktop pages, below 1024 the one-column pages. The mobile frames (390) stack the sections, put the nav in a drawer (a "Menu" link in the frame) and cut the home to hero, the three questions, three ways to work, the closing band and a short footer. The tablet frame (768) is explicitly a draft: it is the mobile page widened, with cards at phone width sitting to the left; a developer would cap the column at 560 and centre it.

![Home page at 390 px wide](/images/projects/yardpilot/landing/home-mobile-light.webp)

*L12 Home, mobile: one column, menu link, three cards and the closing band.*

![Home page at 768 px wide](/images/projects/yardpilot/landing/home-tablet-light.webp)

*L23 Home, tablet draft: the mobile page widened, content still at phone width on the left.*

### The product pages

![Live yard map page](/images/projects/yardpilot/landing/live-yard-map-light.webp)

*L07 Live yard map: a navy hero with a full-width map, three occupancy colour bands (under 60%, 60 to 89%, 90% and over) and the yard map editor.*

![Live yard map page, dark](/images/projects/yardpilot/landing/live-yard-map-dark.webp)

*L07, dark twin.*

![Porter app page](/images/projects/yardpilot/landing/porter-app-light.webp)

*L08 Porter app: three phones (scan the VIN, follow the route, confirm the spot), a navy offline strip and four detail cards.*

![Pricing page](/images/projects/yardpilot/landing/pricing-light.webp)

*L02 Pricing: Starter, Yard (most chosen) and Enterprise, all "Talk to us", then a comparison table and billing questions.*

The pricing page says "Up to 5 porters" for Starter and "Up to 3 yards" for Yard, and that the plan follows team size and yard count, not cars. Those limits are copy in the design and are not enforced by any code. The other pages follow the same pattern: Dispatch board has a kanban beside the headline, the table on a dark band and three numbered steps; About has a manifesto in display type, four numbered values and a pink call to action.

### How it connects to the product

- **Book a demo** appears in the header, the hero, the closing band and on each product page. It leads to L05, whose form asks for name, work email, yard name and vehicles per day, and then to L06, which says the reply comes within one business day.
- **Sign in** in the header is the only link into the product itself, the panel's sign-in.
- The form needs a public endpoint that does not exist: `POST /v1/public/demo-requests`, no sign-in, rate limited, `201` on success and `422 validation_failed` with the field on error. The change list names the mock files `createDemoRequest.json` and `createDemoRequest.422.json`, but they are not in the repo's mocks.
- The page reuses the product's real screens, so a change to the panel or the app screens flows into the pictures.

### Decisions and trade-offs

| Decision | Choice and reason |
|---|---|
| Primary colour | Pink for the marketing site, navy kept for text and bands, to set the site apart from the product UI |
| Pink on navy bands (2026-12-19) | Use the accent tint (`color/accent-tint`) instead of the accent pink, for contrast |
| Header and footer | One component each, shared by all pages, as the design notes ask |
| Layouts | Every page differs in structure, not only in text, as the design notes ask |
| Prices and numbers | None invented: "Talk to us", no customer counts |
| Tablet | A written rule plus one draft frame; the other pages follow the same widening |

Known gaps that the docs record or the exports show:

- In the dark theme the pink used as text on `#1E1E1E`, `#0A0A0A`, `#31302F` and `#3A0D20` reaches only 2.9 to 4.3 to 1, under the WCAG AA 4.5 to 1, in 45 places on the landing. A lighter pink for dark text is proposed but not applied, because it also touches the app's dark screens.
- The same low contrast is visible in the light exports: pink pill labels and card titles on navy ("Offline first", the three questions) are weak.
- Segment images, team photos and logos are not drawn; some detail cards on the Porter app page use emoji as icons.
- A cleanup of 37 clipped frames on the landing pages was done and the scan now reports none.

## The backend (Kotlin and Spring Boot)

The backend is the part of YardPilot that the phone app and the office panel are meant to share: **five Spring Boot services written in Kotlin, in one Gradle build, behind one NGINX address, on PostgreSQL with PostGIS**.

It implements the whole OpenAPI contract, all **124 operations**, and it has **77 integration tests that run on a real PostGIS** in a container.

It is also, honestly, a backend that has not met its clients yet: the app runs on fake repositories, the panel runs on mocks by default, and inside the backend the services do not talk to each other, nothing publishes to the live channel, and several answers are seeded or simplified.

This section explains how it is built, what is real, and what is not.

The stack, read from the build files: **Kotlin, Java and Spring Boot** (Spring MVC, Spring Security as an OAuth2 resource server, JDBC, Actuator, Bean Validation), Jackson for JSON, **Flyway** for the schema, **OpenAPI Generator** for the API, **PostgreSQL with PostGIS** for the data, NGINX as the gateway, and Testcontainers for the tests.

It is about 4,000 lines of Kotlin in `main` and about 1,400 in the tests.

### The five services

The services live in one Gradle project, one folder per service, plus three libraries (`backend/settings.gradle.kts`): `contract`, `platform` and `test-support` under `libs/`, and `identity`, `yard`, `operations`, `notify` and `insights` under `services/`.

I counted the operations by matching every `operationId` of `backend/api/openapi.json` with the `override fun` that implements it.

The numbers add up to 124, and they differ from the planning table in `docs/architecture.md` (35, 23, 47, 4 and 4, which add up to 113), written before the code.

| Service | Port | Responsibility | Operations | Web / app / both |
|---|---|---|---|---|
| `identity` | 8081 | Accounts, sign-in (password, Employee ID, simulated SSO), tokens and the JWKS, sessions, security settings, profile and preferences, the team (office users), support and legal texts | 36 | 23 / 7 / 6 |
| `yard` | 8082 | The yard, the published map versions and packages, the map editor (draft, validate, diff, publish), yard and tasks-and-alerts settings | 28 | 25 / 0 / 3 |
| `operations` | 8083 | Vehicles, check-in lookups, spots and occupancy, tasks, alerts, porters, devices and positions, sync, the overview and counts | 52 | 34 / 6 / 12 |
| `notify` | 8084 | The notifications of the office user and the live WebSocket channel | 4 | 4 / 0 / 0 |
| `insights` | 8085 | The three KPI tabs and the CSV export | 4 | 4 / 0 / 0 |

Across the contract, 90 operations are for the web panel only, 13 for the app only and 21 for both.

**How the split was decided.**

`docs/architecture.md` gives one rule: a porter's sync batch should be applied in one database transaction, so everything a sync touches (vehicles, tasks, alerts, spots) lives in `operations`, and the rest is split by who owns the data.

Each service has its **own database and its own PostgreSQL user** in one server: `database/init/01-databases.sql` creates five roles, five databases, and revokes `connect` from `public`, so a service cannot even open another service's database.

Read plainly, five programs were not needed for a project of this size.

The split was chosen as a study of microservices and it has costs, which the last sections list.

**One address.**

The clients know only `http://localhost:8080`.

NGINX is generated, not written by hand: `backend/scripts/gen_nginx.py` reads the paths of the contract, finds which service implements each operation by searching for `override fun <operationId>`, and fails if one path would go to two services.

CI regenerates the file and fails if it differs from what is committed.

NGINX is the one entrance (`backend/infra/nginx/nginx.conf`, generated from the contract). In plain terms:

- It listens on port 80 and forwards to the five services on ports 8081 (`identity`), 8082 (`yard`), 8083 (`operations`), 8084 (`notify`) and 8085 (`insights`).
- Each group of contract paths has one rule that sends exactly those paths to the service that owns them.
- `/health` answers `ok` by itself, and `/.well-known/jwks.json` goes to `identity`.
- The upgrade headers are passed on and the read timeout is one hour, because the live channel stays open.
- Any other path gets a `404` with a `problem+json` body and the code `not_found`.

The 98 paths of the contract are split 29 to `identity`, 18 to `yard`, 43 to `operations`, 4 to `notify` and 4 to `insights`.

NGINX does not check tokens: each service checks the JWT itself.

```mermaid
flowchart LR
  App["Flutter app"] --> N["NGINX :8080"]
  Web["Angular panel"] --> N
  N --> ID["identity :8081"]
  N --> YD["yard :8082"]
  N --> OP["operations :8083"]
  N --> NT["notify :8084"]
  N --> IN["insights :8085"]
  ID --> D1[("identity db")]
  YD --> D2[("yard db")]
  OP --> D3[("operations db + PostGIS")]
  NT --> D4[("notify db")]
  IN --> D5[("insights db")]
  YD -. "JWKS" .-> ID
  OP -. "JWKS" .-> ID
  OP -.-> MQ["RabbitMQ, planned"]
  OP -.-> S3["Object storage, planned"]
```

Solid lines run today.

The only runtime call between services is the dashed JWKS one: `yard`, `operations`, `notify` and `insights` read the public key of `identity` from `jwk-set-uri` (`http://localhost:8081/.well-known/jwks.json`) to verify tokens.

Every other dashed line is planned, not built.

#### Shared modules and conventions

Three libraries are shared, and a service never reads another service's database or imports another service's code.

- **`libs/contract`** generates the API from `api/openapi.json` at build time (`kotlin-spring` generator, `interfaceOnly`, for Spring Boot and Jackson).

  The spec is split by the `x-clients` field into three interface groups, `api.web`, `api.app` and `api.shared`, so the split between panel and phone is in the code, not only in a table.

It also generates `ContractRegistry`, a list of every operation with its method, path, clients, roles and whether it is public, read from the contract's own text (`**Roles:** M, D.` and `security: []`).
- **`libs/platform`** is what every service needs and has no business rule: the document store, the `problem+json` errors, the JWT security, the role interceptor, CORS and the seed loader.
- **`libs/test-support`** is a PostGIS Testcontainers configuration and a JWT factory for tests.

The conventions of the backend: the contract decides (change `openapi.json` first, then the mocks, then the code); a controller implements an interface of exactly one group (`web`, `app` or `shared`); **no role check inside a controller**; a service owns its data; a new resource needs a table and a test that asks the database to break each rule.

### How a service is built

All five services have the same shape, so I describe it once and then the parts that differ.

**Packages.**

For `operations`: `app.yardpilot.operations` holds the application class, the services (`Vehicles`, `Tasks`, `Sync`, `Geo`, `Ops`), the table definitions and the seed; its subpackages `web`, `app` and `shared` hold the controllers that implement the generated interfaces, for example `web/WebTasksController.kt`, `app/AppSyncController.kt` and `shared/SharedVehiclesController.kt`.

**Layers.**

The layering is controller, service, store, with one difference from a typical Spring project: there are no JPA entities or Spring Data repositories.

The store is `Documents` in `libs/platform`.

A resource is saved as JSON in the shape of the contract (a `jsonb` column), and a **`TableSpec`** copies the fields that the database must enforce or index into real columns on every write, plus child tables for lists (the activity of a task, the damages of a vehicle).

The constraints, foreign keys and indexes live in the Flyway migrations, which another part of this case study covers; here it matters only that the controllers see maps and generated models, and the database refuses what the code could forget.

A `TableSpec` describes one resource table: the `collection` name, the `table` name (the collection with underscores instead of dashes by default), the `columns` copied out of the JSON so they can be queried (for example `status`), the `scopeColumn` (`yard_id` by default) and the child tables.

**How the contract is implemented.**

A controller is a few lines that implement a generated interface; the Spring annotations, the paths and the validation constraints come from the interface.

Take `assignTask`. Its interface is generated into `libs/contract/build/generated/...` (it is never edited) and carries the HTTP method, the path, the content types and the return type. Its registry row carries the operation id, the method, the path, the caller (`web`) and the roles allowed to write and to read (M and D).

A contract change that a service does not follow breaks the build, because the interface changes and the `override` stops matching.

#### Validation and the error model

Errors are `application/problem+json` with a stable `code`, built in `libs/platform/.../Problems.kt`.

`ProblemException` carries the status and the code of the contract (`not_found`, `forbidden_role`, `stale_version`, `validation_failed`, `invalid_credentials`, `account_locked`, `vin_in_yard`, `porter_offline`, `max_open_tasks`, `map_invalid` and others), and one `@RestControllerAdvice` turns every failure into the same body:

- Bean Validation on the generated request models becomes **400 `validation_failed`** with a `fields` map.
- An unreadable body or a wrong parameter type is also a 400.
- The business rules throw `ProblemException` (a bad VIN is `ProblemException.invalid("vin" to "A VIN has 17 letters and digits, with no I, O or Q.")`).
- A unique key the database refuses becomes **409**, and a foreign key or check becomes 400 with the name of the constraint, so a rule of the schema reaches the client as a clean problem and not as a 500.
- The security filters, which run before any controller, write the same problem body for 401 and 403.

The lockout adds data to the problem, as the contract asks: `attemptsLeft` on a wrong password and `lockedUntil` on a locked account.

**Optimistic concurrency.**

Every row has a `version`, and `Documents.put` makes the check part of the `update` itself, so two requests that read the same version cannot both win. The update adds 1 to `version` and matches only when the stored version equals the one sent; when no row is updated, the answer is `412 stale_version`.

`PATCH` operations read `If-Match` and answer with an `ETag`.

Not every write carries a version: for instance `assignTask` has none.

#### Auth, roles and what is seeded

**Real.** `identity` signs access tokens with **RS256**, 900 seconds of life, with the claims `sub`, `name`, `kind` (office or porter), `role`, `yardId` and `sid` (the session).

The RSA key is generated once and stored in the database (`SigningKeyConfig`), and the public half is served at `/.well-known/jwks.json`.

Passwords are hashed with **BCrypt**.

Refresh tokens are 32 random bytes; only their SHA-256 hash is stored, and they **rotate**: a refresh token works once and the answer carries the next one.

Sign-out revokes the session, and "sign out other sessions" revokes every session of the user except the current one.

The lockout is real: the yard's security settings give the attempts (default 5) and the minutes (default 15); a wrong password answers `401 invalid_credentials` with `attemptsLeft`, and the last one answers `423 account_locked` with `lockedUntil`.

Every sign-in attempt, good or bad, is written to the sign-in history.

**Roles come from the contract.**

The contract describes the roles of each operation in text (`**Roles:** M, D.`).

`ContractRegistry` turns that into data, and one interceptor in `libs/platform` applies it to every request, with two rules. When the operation lists roles, the caller's role letter must be among them (the read roles for a `GET`, the write roles otherwise), unless the caller is the admin, and a porter is never allowed. And a path with `{yardId}` must be the caller's own yard, unless the caller is the admin. Otherwise the answer is `403 forbidden`.

The letters are M (yard manager), D (dispatcher), V (viewer) and A (admin).

A viewer can call every `GET` and nothing else, an admin counts as every letter, and a porter has no letter, so a porter token is refused on every office operation.

Public operations (`security: []`) are opened in the security chain by reading the same registry.

The WebSocket is the only path that may carry the token as `?access_token=`, because a browser cannot set a header on a socket.

**Seeded or simplified.**

Every seeded person has the same development password (`yardpilot-dev`).

The seed creates five office users (manager R. Patel, dispatcher Lee Park, viewer C. Wu who is "invited", viewer S. Grant and admin Avery Stone, who can open every yard) and the porters of the mock scenario, including `por_10418` Jordan Miles, who signs in with Employee ID `10418`.

**SSO is simulated.**

`officeSsoStart` finds the linked domain in the security settings, but the callback does not check a SAML signature: the "assertion" is the base64 of an email, and anyone who sends one is signed in.

The code says so in a comment.

That is fine for trying the flow and would be a hole in production.

Also, the role check only looks at paths with `{yardId}`: a resource addressed by its own id, like `/v1/tasks/{taskId}`, is not compared with the caller's yard (the seed has one yard, so nothing shows it yet).

### The data the services start with

Every service has a `Seed` that runs at start when `yardpilot.seed.enabled` is on and its tables are empty.

The seed reads **the same mock responses the clients use** (`backend/api/mocks/responses`, packed into the jar), so the panel and the app see the scenario of the mocks on the real API: the yard **Orlando · Longwood** (`yrd_0412`), map version 214, **924 vehicles, 49 tasks, 10 alerts, 9 porters with phones, 7 zones and 1,200 spots**.

The mocks are dated 2026-12-10; `Mocks` moves every date-time by the number of whole days between that day and today, keeping the time of day, so "due today" is today on the day the database is seeded.

That is also why the data is a scenario and not a simulation: it stays still until someone writes to it.

### The operations service in detail

`operations` is the largest service (52 operations), so the interesting flows are here.

#### Check-in, the sync batch and idempotency

All the app's writes go through one endpoint, `POST /v1/sync/changes`: a batch of typed changes the phone saved first, each with a `clientChangeId` (a UUID) and the time it happened.

`AppSyncController` accepts at most 100 changes and gives **each change its own result**, so one bad change never fails the batch.

`Sync.apply` first looks up the `clientChangeId` in a store of results, and a repeat returns the first result without applying the change again. A change that breaks a rule is stored as a `failed` result with a code and `retryable` false, so the result of every change is saved under its `clientChangeId`.

The handler knows **12 change types**: `check_in`, `task_started`, `task_progress`, `task_late_reason`, `vehicle_parked`, `vehicle_status_changed`, `vehicle_seen`, `photos_added`, `vehicle_rechecked_in`, `vehicle_reported_missing`, `vehicle_found_elsewhere` and `spot_taken`.

The three field reports open an alert (`applied_with_alert`).

A `check_in` creates the vehicle with the tag code `YP-<vin>`, status `in_triage`, no spot yet and a history line, or returns the vehicle that already has that VIN.

`vehicle_parked` resolves the destination (a spot, an exit area or an area), sets the vehicle to `parked` or `staged`, closes the task and writes the history.

```mermaid
sequenceDiagram
  participant P as Porter app
  participant N as NGINX
  participant O as operations
  participant D as operations db
  P->>N: POST /v1/sync/changes (Bearer, 2 changes)
  N->>O: forward
  O->>O: check the JWT
  loop each change, in order
    O->>D: find change-result by clientChangeId
    alt already applied
      D-->>O: first result
    else new
      O->>D: write vehicle, task, history and alert
      O->>D: save the result
    end
  end
  O-->>P: 200 results, applied, applied_with_alert or failed
```

Two limits.

**The batch is not atomic**: each write is its own small transaction, not one for the whole batch, which is the opposite of the reason the architecture gave for putting sync in `operations`.

And the conflict rule of the README (a record the porter touched keeps the phone's data) is **not implemented**: a change simply overwrites the fields it names.

`Idempotency-Key` is honored on a few creates (`createTask`, `createVehicle`, `createPorter` and the office invitation store the first answer under the key), not on every write.

`GET /v1/sync/pull` returns the porter's open tasks and the vehicles on them, with a cursor that is a timestamp; there is no delta by time yet, the whole open set is sent each time.

#### The task board and the assignment logic

The panel creates, edits, assigns and cancels tasks through `WebTasksController` and the rules in `Tasks.kt`.

`createTask` refuses a removed vehicle, refuses a second open task on the same vehicle (409), resolves the destination (`spot`, `exit_area` or `area`), and, if a porter is chosen, checks that porter.

The task gets a code (`T-1001` and up), a default due time of one hour, and the vehicle gets an `open_task` badge and a history line `move_requested`.

**Who may take a task** is one check: the porter must exist, must be `online` or `idle` (otherwise `422 porter_offline`), and must have fewer open tasks than the maximum (otherwise `422 max_open_tasks`).

`MAX_OPEN` is the constant 5.

The yard service has a `maxOpenTasksPerPorter` setting, but `operations` does not read it, so changing the setting does not change the limit.

`assignTask` refuses a task that is closed or already in progress (422) and accepts a `porterId`, or `nearest: true`, or neither (which unassigns the task).

**"Nearest" is not nearest.**

The contract and the panel say "nearest free porter", but `leastLoadedPorter` picks the online or idle porter with the **fewest open tasks**.

`suggestPorters` returns the five least loaded with `distanceM: null`.

The PostGIS distance code exists, but only for spots (below); it is not used for porters yet.

The bulk endpoint supports `split_evenly` (round robin over the chosen porters), `nearest_first` (the same least-loaded rule) and `set_due`, `set_priority` and `cancel`, and reports for every skipped task why (`task_closed`, `in_progress`, `porter_offline`, `max_open_tasks`).

```mermaid
sequenceDiagram
  participant W as Dispatcher (panel)
  participant O as operations
  participant D as operations db
  W->>O: POST /v1/yards/yrd_0412/tasks (Idempotency-Key)
  O->>D: vehicle exists, no open task on it
  O->>O: destination, then checkPorter
  O->>D: save task T-10xx and update the vehicle badge and history
  O-->>W: 201 task (pending or assigned)
  W->>O: POST /v1/tasks/{id}/assign {nearest: true}
  O->>D: read the porters online or idle
  O->>O: pick the fewest open tasks, 422 if offline or 5 tasks
  O->>D: save assignee, status assigned, assignedAt
  O-->>W: 200 task
```

#### Spots, occupancy and PostGIS

`operations` keeps its own copy of the yard's zones and spots as **PostGIS geometry** (`zone.geom`, `spot.geom` and `spot.center`, SRID 4326), loaded by `Geo.replaceMap` from the published map package; a GiST index covers the zones and the spot centers.

PostGIS answers three questions in the code:

1. **Which zone is a porter in?**

   On a heartbeat the last position is checked with `st_covers`, and the answer is stored as `lastZone`, or null when the point is outside every zone.

2. **Which free spot is closest to an exit area?**

   `suggestSpot` takes the free spots, orders them with the index-friendly distance operator and measures the real distance in meters on the geography type.

The first result is the suggestion and the next three are the alternatives, with a reason such as "Closest free spot to <exit area>: <n> m away."

Without an exit area the suggestion is the free spot of the zone with the most room.
3. **Do two zones overlap, and is a row inside its zone?**

   That is in the `yard` service's map validation (below).

**Occupancy is seeded.**

`getOccupancy`, `getZoneDetail`, `getRowSpots` and the list of free spots read documents loaded from the mocks, with only `computedAt` refreshed.

Parking a car through a sync change does not change them, so the occupancy numbers are a snapshot, not a count.

The free-spot list that `suggestSpot` reads is the same snapshot.

#### Alerts

The office reads alerts grouped as field reports, overdue tasks, sync and yard, with counts.

Resolution is implemented: `resolveAlert` closes a review alert, `markVehicleFound` checks the chosen spot is free, moves the vehicle to `parked`, writes the history, resumes the task and closes the alert, and `resolveVinDuplicate` settles a duplicate VIN.

What creates alerts is limited: only the three field reports in the sync handler open one, and they **copy an existing alert of the same type as a template**.

Alerts for lateness, an offline phone or a full zone exist only in the seed, because there is no timer or rule that raises them.

`askPorterToCheck` builds the message and the recipient but sends nothing: there is no push.

### The other services

**`identity`** (36 operations) is the most complete service.

Besides the flows above, it implements the profile and column preferences, notification preferences, the team (invite with an idempotency key, edit with `If-Match`, remove with an impact preview, restore within 30 days, reset password with a 12-character temporary password and `mustChangePassword`), the security settings, the sign-in history, and the public help-desk request.

It also owns the `signing-key` and the refresh sessions.

**`yard`** (28 operations) owns the map and the **map editor**.

The panel creates one draft per yard from the published version, edits it piece by piece (zones, rows, exit areas, areas, streets, obstacles, gates, outline), asks for a validation and a diff, and publishes.

A zone code is made from the name and kept unique in the yard (`EAS` taken gives `EA2`), and the spots of a zone are numbered linearly across its rows.

Validation finds duplicate letters and codes, empty zones, fewer spots than parked cars, repeated spot numbers, a zone outside the outline, a row that leaves its zone, and **overlapping zones**, which it asks PostGIS with `st_intersection` and `st_covers` on valid geometry.

Publishing is one transaction. It is refused as stale when the draft is not based on the current version, and with `422 map_invalid` when validation has errors. Otherwise it stores the package, the version and the rollout, updates the yard's `currentMapVersion`, writes an outbox event `map.published` and deletes the draft.

```mermaid
sequenceDiagram
  participant W as Manager (panel)
  participant Y as yard
  participant D as yard db
  W->>Y: POST /maps/draft/validate
  Y->>D: PostGIS, overlap and containment checks
  Y-->>W: valid, or a list of problems
  W->>Y: POST /maps/draft/publish (basedOnVersion 214)
  Y->>Y: validate again, 412 if the base is old
  Note over Y,D: one transaction
  Y->>D: package, version, rollout, yard and outbox event map.published
  Y->>D: delete the draft
  Y-->>W: 200 version 215 and rollout
```

A test (`a publish that fails half way leaves nothing behind, not even the event`) checks the all-or-nothing part on the real database.

The **outbox pattern is half built**: the event is written in the same transaction as the data, which is the safe part, but **nothing reads the outbox table**, so `operations` never learns about version 215 and keeps the zones it was seeded with.

That is the clearest example of why the missing broker matters.

**`notify`** (4 operations) lists and marks the notifications of the signed-in user, and owns the **live channel**, a WebSocket at `/v1/yards/{yardId}/live` mapped before the controllers.

`LiveHub` keeps, per yard, a growing `seq` and a buffer of the last 500 events.

A panel that reconnects with `?since=<seq>` receives what it missed, or a `resync_required` event when it missed more than the buffer holds, and then reloads over REST.

Only the office of the same yard (or an admin) may listen, the origin is checked against the CORS list, and a plain GET gets `426 Upgrade Required`.

**Nothing calls `LiveHub.publish` outside the tests**, so a real panel connects, stays open and receives no events.

The notifications themselves are seed rows, one copy per seeded office user, and none is created by an event.

**`insights`** (4 operations) returns the three KPI tabs (yard, tasks, porters) and a CSV export.

The data is the mock scenario stored as read models, refreshed only in `computedAt`; `range` and `zone` are accepted and ignored.

It is meant to be fed by events and is not.

### Running it locally

The script `scripts/run.sh` starts the database, NGINX, the build and the five services. Its sub-commands `status`, `stop` and `down` show which service answers on which port, stop the services but keep the database, and stop everything and free the VM's memory.

`run.sh` does three steps.

First `scripts/infra.sh up` starts **Colima** (a Linux VM, 2 CPUs, 3 GB, 20 GB disk) if it is not running, then `docker compose` starts PostgreSQL with PostGIS and NGINX.

Second it builds the jars with `scripts/gradle.sh bootJar`, then stops the Gradle daemon to give its memory back.

Third it starts each service as a plain jar with `java -Xmx320m -jar`, and waits up to two minutes per service for `/actuator/health` to report `UP`.

The services run on the host and NGINX reaches them through `host.docker.internal`, because Colima's default network does not route to the Mac; that is why the compose file uses `network_mode: bridge` for NGINX.

RabbitMQ is in the compose file behind a `messaging` profile and no service uses it.

**Memory is a design constraint.**

The author's laptop has 16 GB and froze once, so the limits are written down (ADR 0053): the PostgreSQL container has 512 MB (`shared_buffers=96MB`, 60 connections), NGINX 64 MB, the Testcontainers PostGIS 512 MB, Gradle `-Xmx1g` with two workers, the test JVM 512 MB with one fork, and each service about 300 MB.

That is roughly 1.5 GB for the five JVMs.

`scripts/gradle.sh` also holds a machine-wide lock so two heavy Gradle processes cannot run together.

**Flyway at start.**

The migrations live in the repository's `database/` folder, not in the services.

At build time Gradle copies `database/common/migrations` and `database/<service>/migrations` into each jar under `db/migration`, and Flyway applies them when the service starts.

`database/init/01-databases.sql` runs once, when the Postgres volume is created: roles, databases, and the PostGIS extension, which a normal user cannot create, in the databases that need it.

The seed then fills an empty database.

**What the panel can do against it** (checked in the tests, not in a recorded session of the panel): sign in as any of the seeded office users with `yardpilot-dev`; list, filter, search and export the 924 vehicles; add a vehicle (a repeated VIN is a `409 vin_in_yard`); create, edit, assign, bulk-edit and cancel tasks; read and resolve alerts; manage porters and the team; edit the settings; draft, validate, diff and publish a map as version 215; read the insights tabs; and open the live socket, which stays silent.

### Tests

The tests are **integration tests on a real database**.

`libs/test-support` starts one PostGIS container from the **same image** as `compose.yaml` (a PostGIS image, with a 512 MB limit) and connects the service to it with `@ServiceConnection`, so no URL is written in a test.

A service test is a `@SpringBootTest` with `MockMvc`: Flyway runs every migration, the seed loads the scenario, and the requests go through the real security chain with tokens made by `TestJwt` (a throwaway RSA key; the services under test accept it instead of calling `identity`).

| Service | Tests | What they cover |
|---|---|---|
| `identity` | 24 | Sign-in and the lockout countdown, refresh rotation, sign-out, 401 problem body, roles (viewer cannot edit, stale version refused), invitation idempotency, SSO flow, CORS, help desk, the database refusing bad data |
| `yard` | 15 | The map, validation that finds the real overlap of the scenario, publish refused with 422, stale base, zones with cars cannot be deleted, zone codes and numbering, a clean draft published as 215, an all-or-nothing publish |
| `operations` | 24 | Vehicles and filters, VIN rules, the task lifecycle, bulk actions, alerts, porters, devices and heartbeat, sync applied once with a repeat, exports, PostGIS (7 zones, 1,200 spots, valid polygons, every spot inside its zone), the zone of a heartbeat, the nearest free spot with the distance PostGIS computes |
| `notify` | 8 | Notifications, a growing `seq`, reconnect with `since` and `resync_required`, refusal of a plain request, another yard and a porter, origins |
| `insights` | 6 | The three tabs, CSV, another yard refused, no token refused |

That is **77 test functions** (24 + 15 + 24 + 8 + 6); the last results saved in the build folder show 77 tests, none failed or skipped.

Other documents say 75 and 78; the code and the saved results say 77, and I did not run them again for this text.

Every service also has two **schema tests**: the old shared `document` table is gone, and **no table floats alone**, meaning each one has a foreign key in or out except the plumbing (`flyway_schema_history`, the outbox tables, `spatial_ref_sys`).

Several tests ask the database to break a rule on purpose (a task with no vehicle, a repeated VIN, a status that does not exist) and assert that it refuses.

GitHub Actions (`ci-backend.yml`) runs on the JVM: the mocks must match the contract, `nginx.conf` must match what `gen_nginx.py` writes, then `gradle build` with the tests.

### What is simplified, seeded or missing

| Area | State |
|---|---|
| Services talking to each other | Only the JWKS fetch. No HTTP call, no event, no RabbitMQ client. The broker is in the compose file behind a profile |
| Outbox | Written in the same transaction as the data (the `yard` publish), but no relay reads it |
| Live channel | `LiveHub` is real and tested, but nothing publishes into it |
| Push notifications | None. "Ask the porter" and "task assigned" send nothing, and the app has no FCM yet |
| Photos and object storage | `createUpload` returns a made-up `localhost:9000` URL; no storage runs, and the server never sees a photo |
| VIN decode | NHTSA vPIC is not called. The year comes from the tenth character of the VIN, and make and model come from a car already in the yard, or are `Unknown` |
| VIN tag | An SVG with the tag code and the VIN as text; the QR code and the barcode are not drawn |
| Occupancy and zone detail | Seeded snapshots, not recomputed when a car is parked |
| Nearest porter | The least loaded porter, not the closest by distance |
| Alerts | Created by three sync change types only; no rule for late, offline or full zone |
| Sync | Not atomic as a batch; the README's conflict rule is not implemented |
| Insights | Seeded read models |
| SSO | Simulated: the assertion is a base64 email |
| Single yard | `yrd_0412` is written in several places in `operations` (sync, devices, alerts), so a second yard would need work there |
| Deploy | No Dockerfile, no image and no production configuration; it runs on a laptop |
| Wiring to the clients | The app and the panel have not run end to end against it in a recorded session |

**Planned evolution**, from `docs/architecture.md` and the ADRs, none of it built: RabbitMQ with a relay for the outbox and idempotent consumers, so `notify` and `insights` are fed by events and `operations` learns about new maps; object storage (MinIO locally, S3 later) with signed upload URLs; FCM and APNs push; the real VIN decode; an HttpOnly cookie session for the panel (ADR 0048); observability with Micrometer and OpenTelemetry; Docker images, a local Kubernetes cluster, and AWS (EKS, RDS, S3) later, created and destroyed with Terraform.

### Decisions and trade-offs

- **Contract first, server last.** The clients were built against mocks and the server was generated from the same OpenAPI file, so a contract change breaks the build and CI keeps the mocks and the routing honest. The price is that the server was proven only by its own tests and the clients only by mocks: the join between them is the missing proof.
- **Five services instead of one.** It follows the architecture study and gives separate databases, ports and roles. It costs five JVMs, a generated routing file and glue that does not exist yet: today the data the services share has already drifted (the map copy in `operations`, the porter limit in `yard`). A modular monolith with five packages would have given the one-transaction rule for free. The project's own verdict on this choice is "debatable".
- **Documents plus real columns.** Resources are stored as contract-shaped JSON, with the fields that matter copied into columns and constrained by the database. This made 124 operations fast to implement and kept the JSON equal to the contract, at the cost of typed entities: the services pass maps around and filter in memory. The ADR moved from a single `document` table to one table per collection, with foreign keys, and tests that fail if a table has no relation.
- **Roles from the contract, in one place.** A role change is a contract change, and no controller can forget a check. The limit is that the yard check only sees `{yardId}` in the path.
- **Seed from the mocks.** The panel and the app see the same scenario on the real API, with dates moved to today. It makes the demo easy and makes it easy to mistake a snapshot for a computation, which is why this section lists every seeded answer.
- **Tests on the real image.** Testcontainers on the same PostGIS as the compose file catches what an in-memory database would hide (partial unique indexes, GiST indexes, `st_covers`). The cost is Docker in every test run, which on a 16 GB laptop means one Gradle process at a time.

## Data model and API contract

YardPilot is built contract first: the API is described in one OpenAPI file, the database in numbered SQL migrations, and everything else (mocks, the Angular client, the Kotlin interfaces) is derived from those two sources. This part covers both. It is honest about one thing up front: the database and all 124 operations exist and are covered by integration tests on a real PostGIS, but the phone app and the panel do not call them yet by default (they run on mocks), and the services do not exchange events yet.

### The database: five databases, one server

One PostgreSQL server with PostGIS holds **five databases**, one per backend service, each with its own login role. The init script `database/init/01-databases.sql` runs once when the volume is created, creates the five roles and databases, and revokes `connect` from `public`, so a service cannot even open another service's database.

| Database | Owner service | What it holds | PostGIS |
|---|---|---|---|
| `identity` | identity | accounts (office users and porters), yards the person may open, refresh sessions (hash only), security settings, sign-in history, preferences, legal terms accepted, help, feedback, support requests, the RSA `signing_key` | no |
| `yard` | yard | the yard, published map packages and their history, the map draft (one per yard), rollout counters, yard settings and task/alert settings | extension enabled |
| `operations` | operations | vehicles, tasks, alerts, porters, devices, the results of phone changes, idempotency keys, zones and spots as geometry, and the read models (occupancy, overview) | **used** |
| `notify` | notify | notification recipients and notifications | no |
| `insights` | insights | the numbers of the three Insights tabs (yard, tasks, porters) | no |

Why separate: the architecture gives each service its own data, so no service can read another's tables, and a foreign key never crosses a database. The price is real and visible in the schema: `operations` keeps its own `yard` table (copied from the `yard` service), `notify` keeps a `recipient` table instead of linking to `identity.account`, and `insights` keeps its own `yard`. The porter in `operations` and the account in `identity` are meant to be tied by events, not by a key; no event is exchanged today.

```mermaid
flowchart TB
  subgraph PG["PostgreSQL + PostGIS :5432"]
    DI[("identity")]
    DY[("yard")]
    DO[("operations")]
    DN[("notify")]
    DX[("insights")]
  end
  INIT["init/01-databases.sql"] -->|"once, as postgres"| PG
  MIG["database/service/migrations"] -->|"Flyway at service start"| PG
  CHK["check_database.py"] -->|"lint, immutable, apply"| MIG
  ER["er_diagram.py"] -->|"reads the catalog"| PNG["diagrams/*.png"]
```

### Flyway migrations

The migrations live in `database/<service>/migrations/` plus `database/common/migrations/`, which every service applies. The Gradle build of each service copies `common` and its own folder into its jar and Flyway applies what is new at start; the tests apply the same files to a PostGIS started by Testcontainers. There are 22 files in total.

| Number | What it is |
|---|---|
| `V1` | `outbox_event` and `processed_event`, identical in every database |
| `V2` | `create extension if not exists postgis` (yard and operations only; the init script already created it as superuser) |
| `V3`, `V4` | the old shared `document` table (one JSON document per row) and its removal |
| `V10` | the relational tables of the service, with keys, constraints and indexes (ADR-0066) |
| `V11` and up | per service: identity `V11` terms accepted, `V12` foreign keys, `V13` support requests; operations `V11` list tables, `V12` zones and spots in PostGIS, `V13` foreign keys; notify `V11` recipient; insights `V11` yard; yard has none |

The rule is numbers by range: common takes `V3` to `V9`, a service starts its own tables at `V10`, so the numbers never clash. A migration that already ran is never edited, because Flyway keeps a checksum and refuses to start; a change is a new `V<n>`.

#### The outbox, even though nothing publishes yet

Every database has the transactional outbox pair, written in the same transaction as the data, so a relay can later send events to a broker (ADR-0054). In each database, `outbox_event` has `id`, `aggregate_type`, `aggregate_id`, `event_type`, `payload` (JSON), `created_at` and `published_at`, which stays null until a relay sends the event, with an index on the unpublished rows. `processed_event` has `event_id` and `processed_at`, so a consumer can ignore an event it already handled.

The backend README states that the outbox has no relay yet and nothing is published to the live channel. The tables and the idempotent consumer table are ready; the relay is not built.

### Conventions of the schema

These come from the V10 migrations and ADR-0066 (and its predecessor ADR-0056, which stored each resource as a JSON document in one table).

| Convention | What the migrations do |
|---|---|
| Ids | `text` primary keys that are the contract's own ids with a readable prefix (`veh_48213`, `tsk_1032`, `por_10418`, `spt_C79`, `zn_C`, `yrd_0412`); the outbox uses `uuid` |
| Hybrid rows | every resource table has `id`, a scope column (`yard_id`; `user_id` in notify), `data jsonb` with the whole resource in the shape of the contract, `version bigint default 1` and `updated_at timestamptz default now()`, plus real columns for what the database enforces or filters |
| Columns copied from JSON | a Kotlin `TableSpec` per service lists the columns and the JSON path each comes from; `Documents.put` writes row and columns in one statement. A column is also in `data`, so a hand-written `update` would desynchronize them (README warns about it) |
| Optimistic locking | `version` grows with every write; `PATCH` with `If-Match` compares it and a stale save is `412 stale_version` |
| Timestamps | always `timestamptz`; the API speaks UTC and the yard's time zone comes from settings |
| Enums | `text` columns with a `check (... in (...))` list, not PostgreSQL enum types, so adding a value is a one-line migration |
| Soft delete | by status or a timestamp, not by deleting: `vehicle.status = 'removed'`, `account.removed_at`; uniqueness ignores removed rows through partial indexes |
| Audit | `created_at`, `completed_at`, `resolved_at`, `by_id` on history rows, and child tables `history_entry`, `task_activity`, `alert_timeline` (one row per event, with `position`); `sign_in_entry` records each sign-in attempt |
| Child tables | lists worth querying are kept as rows (`vehicle_damage`, `account_yard`, `account_legal`) with `on delete cascade`, rebuilt from the JSON on every write |
| Rules in the database | unique and partial unique indexes, checks, and foreign keys (the ERD file counts 59 across the five databases) |

Rules the database itself refuses, from the migrations:

- An email is used once, ignoring case, among accounts that were not removed (`identity`, `V10`).
- An Employee ID is used once per yard (`identity`, `V10`).
- A VIN is used once per yard among vehicles that were not removed (`operations`, `V10`).
- The lists of tasks by assignee have an index for the open states `pending`, `assigned` and `in_progress`.

An `account` also carries two table checks (`office_has_email`, `porter_has_employee_id`) and the lockout counters (`failed_attempts`, `locked_until`) that stay private to identity. Because `operations` takes the answer shape from the contract, the integration tests map a duplicate key to `409 validation_failed` and a foreign key, check or not-null violation to `400 validation_failed`.

### PostGIS: zones and spots as geometry

Only `yard` and `operations` enable PostGIS. In `operations`, migration `V12__zones_and_spots.sql` makes the shape of the yard queryable (ADR-0067):

| Table | Columns | Rules |
|---|---|---|
| `zone` | `id`, `yard_id`, `letter`, `code`, `name`, `geom` (a polygon, SRID 4326) | `letter` and `code` are unique per yard; a GiST index on `geom` |
| `spot` | `id`, `zone_id` (deleted with its zone), `row_number`, `number`, `code`, `geom` (a polygon), `center` (a point) | row and number at least 1; `number` unique per zone; a GiST index on `center` |

Coordinates are `[longitude, latitude]` in SRID 4326, the order of PostGIS and of the contract's polygons. The class `Geo.kt` in the operations service has four methods, and the seed loads the published map (version 214) into these tables through `replaceMap`:

| Method | SQL idea | Used by |
|---|---|---|
| `replaceMap` | deletes the yard's zones and inserts zones with `st_geomfromtext(..., 4326)` and spots with `st_centroid` as `center` | `Seed.kt` |
| `zoneAt` | `st_covers(geom, st_setsrid(st_makepoint(lng, lat), 4326))` on `zone` | the device heartbeat, to set `lastZone` of a phone |
| `nearest` | `order by center <-> point limit n`, with `st_distance(center::geography, point::geography)` for meters | `suggestSpot` in `SharedVehiclesController`: the 4 free spots nearest to the target exit area (without an exit area it takes the least full zones instead) |
| `facts` | joins `spot` and `zone` to rebuild a `SpotRef` (zone, row, number, code) | answers that carry a spot |

The `<->` operator is the one a GiST index can serve, which is why `spot.center` is a `Point` with its own index and the distance in meters is computed only for the rows kept. A limit stated in the README: the zones and spots are filled by the seed, and a newly published version does not reach them until the services exchange events.

The spot id is `spt_` plus the zone letter and the number, and the number is **linear in the zone** (row 1 takes 1..n, row 2 continues), a decision of ADR-0041. The visible code is `<zone code>-<number>`, where the zone code is the first three letters and digits of the name (`North Lot` gives `NOR`, a spot `NOR-27`).

### The checker: `check_database.py`

One Python script (187 lines, standard library only) runs the same checks locally and in the workflow `.github/workflows/ci-database.yml`, which also runs the script's own unit tests (`test_check_database.py`).

| Command | What it checks |
|---|---|
| `lint` | file names match `^V(\d+)__([a-z0-9]+(?:_[a-z0-9]+)*)\.sql$` (lower case, two underscores); a version is not used twice among `common` plus the service folder; `V1` (the outbox) exists for every service; only `.sql` files sit in a migrations folder |
| `immutable --base REF` | `git diff --name-status` against the base branch: any migration modified, deleted, renamed or type-changed fails ("add a new `V<n>` instead") |
| `apply --scratch` | creates throwaway databases `ci_<service>`, applies every migration in numeric order, then runs the structure checks and drops them |
| `apply --init` | on a fresh server, runs the real init script and then connects as each service's own user, as the services do |

The structure checks after applying are three queries on the catalog: no table in `public` without a primary key (except `spatial_ref_sys`), no table with no foreign key in or out (so a forgotten relation is caught), and the old `document` table must not exist again. The plumbing allowed to float is an explicit list: `outbox_event`, `processed_event`, `spatial_ref_sys`, and `signing_key` in identity. `lint` passes on the current tree.

### ER diagrams

The relations below are taken from `database/ERD.md` and the migrations. Every table also has `id`, `data`, `version` and `updated_at`, left out to keep the drawings readable. The repository also has a PNG per database in `database/diagrams/`, drawn from the live catalog by `er_diagram.py` (it needs the infrastructure up and Graphviz).

#### identity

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
        text id PK
        text kind "office or porter"
        text email "unique, ignoring case"
        text employee_id "unique per yard"
        text role "5 values"
        text status "active, invited, deactivated"
        int failed_attempts
        timestamptz locked_until
        timestamptz removed_at
    }
    refresh_session {
        text token_hash "unique, hash only"
        timestamptz expires_at
        boolean revoked
    }
    security_settings {
        int session_hours "1 to 720"
        int lockout_attempts "1 to 20"
        int lockout_minutes "1 to 1440"
    }
```

Also in identity: the preferences (`prefs_inventory`, `prefs_tasks`, `notification_preferences`, keyed by the person), `help_article`, `help_feedback`, `feedback`, `problem_report`, `support`, `idempotency` and the standalone `signing_key`.

#### yard

```mermaid
erDiagram
    yard ||--o{ map_package : "published packages"
    yard ||--o{ map_version : history
    yard ||--o{ map_rollout : rollouts
    yard ||--o| map_draft : "at most one"
    yard ||--|| settings_yard : has
    yard ||--|| settings_tasks_alerts : has
    yard {
        text id PK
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

#### operations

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
        geometry geom "Polygon 4326, GiST"
    }
    spot {
        int row_number
        int number "unique per zone"
        geometry geom "Polygon 4326"
        geometry center "Point 4326, GiST"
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

The read models (`overview`, `occupancy`, `yard_spots`, `zone_detail`, `row_spots`) are one JSON row each, tied to the yard or the zone with `on delete cascade`. `change_result` stores the result of each phone change under its `clientChangeId`; `idempotency` stores the answers kept under an `Idempotency-Key`.

#### notify and insights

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

#### The enums that matter

| Where | Column | Values |
|---|---|---|
| `vehicle` | `status` (14) | `expected`, `parked`, `staged` (in an exit area), `ready_to_leave`, `missing`, `removed`, `in_triage`, `ready_to_park`, `ready_for_auction`, `at_auction`, `sold`, `not_sold`, `in_workshop`, `ready_to_return` |
| `task` | `status` | `pending`, `assigned`, `in_progress`, `done`, `cancelled` |
| `task` | `priority` | `normal`, `high` |
| `alert` | `type` (7) | `reported_missing`, `found_elsewhere`, `spot_taken`, `vin_duplicate`, `task_overdue`, `phone_offline_pending`, `zone_almost_full` |
| `alert` | `alert_group` | `field_reports`, `overdue_tasks`, `sync`, `yard` |
| `porter` | `status` | `online`, `offline`, `idle`, `signed_out`, `invited` |
| `change_result` | `result` | `applied`, `applied_with_alert`, `failed` |
| `account` | `role` | `porter`, `yard_manager`, `dispatcher`, `viewer`, `admin` |
| `account` | `status`, `sign_in_method` | `active`, `invited`, `deactivated`; `password`, `sso` |
| `support_request` | `topic` | `password_reset`, `account_access`, `bug`, `other` |

The vehicle statuses after `ready_to_leave` are set only by the server at the end of a simulated step (ADR-0016): the arrival check-in ends in `in_triage`; the design (ADR-0016 and ADR-0017, both proposed) has the server end the step and create the move to a spot, but no such job exists.

### The API contract

The contract is `backend/api/openapi.json`, **OpenAPI**, title "YardPilot API", version **`0.2.1-proposal`** (the description still calls the paths a proposal). Servers are `https://api.yardpilot.app` (marked as a placeholder) and `http://localhost:8080`. I counted with a script that loads the file and walks `paths`: **98 paths, 124 operations** (`get`, `post`, `put`, `patch`, `delete` keys), 216 schemas in `components`, and 19 tags. By the `x-clients` extension each operation names who calls it (`app`, `web`), and the description lists the web roles allowed (M manager, D dispatcher, V viewer, A admin).

| Group (tag) | Operations | Group (tag) | Operations |
|---|---|---|---|
| Map editor | 21 | Alerts | 6 |
| User | 12 | Auth | 6 |
| Vehicles | 12 | Security | 4 |
| Tasks | 10 | Insights | 4 |
| Operators | 10 | Settings | 4 |
| Yard & map | 8 | Devices | 3 |
| Support | 7 | Notifications | 3 |
| Team | 7 | Sync | 3 |
| Overview | 2 | Live | 1 |
| Check-in | 1 | **Total** | **124** |

#### Conventions

| Topic | What the contract says |
|---|---|
| Authentication | one scheme, `bearerAuth` (HTTP bearer, JWT), applied globally. Seven operations override it as public: `porterSignIn`, `officeSignIn`, `officeSsoStart`, `officeSsoCallback`, `refreshToken`, `getLegalDocument`, `createSupportRequest`. Porter tokens come from `/v1/auth/porter/sign-in`, office tokens from `/v1/auth/office/sign-in` or SSO. The WebSocket takes `access_token` as a query parameter because browsers cannot set headers on it |
| One yard per user | the yard comes from the token; only an admin opens others (`GET /v1/me/yards`, `PUT /v1/me/current-yard`) |
| Paths | base `/v1`; yard data under `/v1/yards/{yardId}/...`; items with a global id can also be read by id (`/v1/tasks/{taskId}`) |
| Pagination | cursor: `cursor` and `limit` query parameters, answer `{ items, nextCursor }` (`VehicleList` also has `counts` per status tab and `total`). Under the mocks lists come whole with `nextCursor: null` and the client filters |
| Filtering and sorting | `q`, `status`, `statusGroup`, `zone`, `minDays`, `checkedInFrom/To`, `checkedInBy` (a porter id or `me`), `keys`, `hasOpenTask`, `sort` and `order`; `listVehicles` alone has 14 query parameters |
| Errors | `application/problem+json` (RFC 9457) with a stable `code` the screens switch on: `max_open_tasks`, `porter_offline`, `no_published_map`, `invalid_credentials` (with `attemptsLeft`), `account_locked` (with `lockedUntil`), `sso_required`, `sso_not_linked`, `session_expired`, `vin_in_yard` (with `existingVehicle`), `employee_id_taken`, `map_invalid` (with `problems`), `forbidden_role`, `stale_version`, `validation_failed` (with `fields`), `not_found`, `unauthorized`, `sso_managed`. `errorRef` is a reference to show the user |
| Idempotency | web creates (`createTask`, `createVehicle`, `createPorter`, `inviteOfficeUser`) take an optional `Idempotency-Key` header; the phone uses a `clientChangeId` UUID per change |
| Edit conflicts | 7 of the 8 `PATCH` operations require `If-Match` with the ETag of the last `GET`; `412` if someone saved first |
| Timestamps | ISO 8601 in UTC (`date-time`); each change from the phone carries `occurredAt`, the server adds `receivedAt` |
| Ids | opaque strings with a prefix: `veh_`, `tsk_`, `por_`, `usr_`, `spt_`, `zn_`, `yrd_`, `dev_`, `alr_`, `upl_`, `ara_`, `gt_`; the human codes are separate fields (`T-1032`, `NOR-27`, `stockNumber`) |
| Live channel | `GET /v1/yards/{yardId}/live` is a WebSocket; OpenAPI cannot describe frames, so a `LiveEvent` schema documents them: `seq` (increasing per yard, reconnect with `since`), `type` (17 values such as `task.updated`, `occupancy.zone`, `resync_required`), `at`, `data` |

#### Seven schemas, trimmed

**Vehicle** (`VehicleSummary` is the same shape for lists; 31 required keys, here the main ones):

| Field | Type | Notes |
|---|---|---|
| `id`, `vin`, `stockNumber`, `tagCode` | string | `tagCode` is `YP-<vin>`, what the QR code of the tag is meant to encode |
| `year`, `make`, `model`, `trim`, `color`, `plate`, `mileage` | mixed, several nullable | |
| `status` | enum of 14 | see the table above |
| `location` | `SpotRef` or null | last recorded spot, kept while `missing`, null while `staged` |
| `exitArea`, `area`, `reservedSpot` | objects or null | set while staged, in an area, or when a spot is kept for the car's return |
| `keys` | `Keys` | `box`, `hook`, `set`, `inBox`, optional `location` (`box`, `with_vehicle`, `with_porter`) |
| `checkedInAt`, `daysOnLot`, `lastMovedAt`, `lastMovedBy`, `lastSeen`, `parkedAt`, `parkedBy`, `checkedInBy` | audit fields | `PersonRef` has `id`, `name` and `source` (`app`, `office`, `system`) |
| `badges`, `damages`, `openTask`, `photoCount`, `notes` | | `openTask` is a `TaskSummary` |

**SpotRef** and **Zone**. A `SpotRef` has `spotId`, `zone` (the letter), `zoneName`, `row`, `spot` and `code` (for example `EAS-79`).

`Zone` has `id`, `letter`, `code` (first 3 characters of the name, unique per yard), `name`, `polygon` (closed ring of `[lng, lat]`) and `rows` (`RowLayout`, with the spots and their four `corners`).

**Task** (`code`, `type` always `move` for now, `status`, `priority`, `vehicle` as `VehicleMini`, `from` as `SpotRef` or null, `to` as `TaskDestination`, `dueAt`, `overdue`, `minutesLate`, `assignee`, `reason`, `fieldReport`, `activity`):

| Field | Values |
|---|---|
| `status` | `pending`, `assigned`, `in_progress`, `done`, `cancelled` |
| `reason` | `rotation`, `adjustment`, `to_workshop`, `back_from_workshop`, `to_auction`, `back_from_auction`, `to_triage`, `to_pickup`, `park_after_triage`, `other` (the office may only pick some; the server sets the rest on the moves it creates) |
| `to.kind` | `spot`, `exit_area`, `area`, a `oneOf` with a discriminator |

**Alert** (`type`, `group`, `status`, `openedAt`, `vehicle`, `task`, `reportedBy`, `note`, `timeline`, `resolvedAt`, `resolution`) carries `details`, a `oneOf` of seven shapes discriminated by `kind` equal to the alert type (for example `AlertDetails_VinDuplicate` has `existing` and `newScan`).

**Porter** (`employeeId`, `firstName`, `lastName`, `displayName`, `mobile`, `shift`, `startsOn`, `usualArea`, `permissions`, `status`, `active`, `tasksDoneTotal`) and **Me** (`kind` `porter` or `office`, `role`, `permissions`, `monthActivity`, `currentYardId`, `yards`, `acceptedLegal`).

**Problem** (the error body, shown in full in the examples below).

**SyncRequest** and its changes (next section).

#### The sync batch and its twelve change types

The phone writes everything through `POST /v1/sync/changes`, online or offline, as a FIFO queue. The request is `{ deviceId, changes[] }`; each change has a `clientChangeId` (UUID made on the phone), a `type`, `occurredAt` and a `payload`. `Change` is a `oneOf` with discriminator `type`:

| `type` | Payload carries |
|---|---|
| `check_in` | `vin`, `decoded` (VIN decode), `stockNumber`, `gateId`, `color`, `mileage`, `plate`, `keys`, four `photos` by angle (upload ids), `damages`, `checkedInAt`, `vinDuplicateAcknowledged`, `triageAreaId` |
| `task_started`, `task_progress`, `task_late_reason` | the task id, progress or the reason given for lateness |
| `vehicle_parked` | `vehicleId`, `taskId`, `destination` (spot, exit area or area), optional `keys` |
| `vehicle_status_changed`, `vehicle_seen`, `vehicle_rechecked_in` | the vehicle and what changed |
| `vehicle_reported_missing`, `vehicle_found_elsewhere`, `spot_taken` | field reports that open alerts |
| `photos_added` | upload ids for a vehicle |

The answer has one `ChangeResult` per change: `applied`, `applied_with_alert` (applied, but something no longer fits, so an alert is opened for the office) or `failed` with a `ChangeError` (`server_error`, `validation_failed`, `not_found`, `forbidden`, `conflict`) and `retryable`. The contract says the server processes the first `maxBatchSize` changes and never answers 413, but the backend (ADR-0063) refuses a batch of more than 100 changes with a `400`, so the phone must cut batches at 100. ADR-0063 also stores the result of a `clientChangeId`, so a repeated change returns the first result. Contract rule (ADR-0078, not implemented by the backend yet): Conflicts: if the porter already interacted with a record, the phone wins and the web change is discarded; there is no conflict screen for the porter. `GET /v1/sync/pull?cursor=` returns `tasks`, `vehicles`, `occupancy` and `map` with `upserted` and `removedIds`, plus `cursor` and `hasMore`.

#### Real examples from the mocks

**Check-in and a sync batch.** There is no `POST /check-in`: a check-in is the `check_in` change of the batch. The example in `openapi.json` (and the mock `responses/uploadChanges.json`) is a batch from the device `dev_jm14` with three changes: a `check_in` (VIN, decoded year, make, model and trim, stock number, gate, color, mileage, keys, photos, damages, check-in time and triage area), a `vehicle_parked` (vehicle, task and destination spot) and a `vehicle_seen` (vehicle and spot). Each change has its own `clientChangeId` (a UUID made on the phone), its `type`, the time it happened (`occurredAt`) and a `payload`.

The mock response has `receivedAt`, one result per change (`clientChangeId`, `result`, which is `applied` in the example, `entityId`, `alertId`, `retryAfterSec` and `error`) and `maxBatchSize`, which is 100.

**Creating a task.** `POST /v1/yards/{yardId}/tasks`, with an `Idempotency-Key` header, roles M and D. The body has the `type` (`move`), `vehicleId`, `priority`, `dueAt`, `assigneeId`, `notes`, the `destination` (a spot or an area), the `reason` (for example `rotation`) and `returnSpotId`.

The `201` answer (`responses/createTask.json`) is the whole `Task`, with the vehicle, both ends of the move and the activity already written: the `id` and `code` (`T-1045`), the `status` (`assigned`), the `priority`, the vehicle summary, `from`, `to`, `dueAt`, `overdue`, the assignee and the creator (each with a `source`, `app` or `office`) and the `activity` list (created, assigned).

**An error.** `errors/createTask.409.json` is the stable-code body the screen switches on: `status` 409, `code` `validation_failed`, a title ("Spot is no longer free") and `fields`, which names the field and the reason (here the `destination`: the spot was taken a moment ago).

### Contract first: mocks, validation and generated clients

The contract is the only source, and four things are derived from it.

```mermaid
flowchart LR
  C["openapi.json"] --> B["build_mocks.py"]
  B --> M["mocks: 124 operations"]
  M --> V["validate_mocks.py"]
  C --> V
  M --> A["app: fake repositories"]
  M --> W["panel: dev interceptor"]
  C --> N["ng-openapi-gen: Angular types"]
  C --> K["libs/contract: Kotlin interfaces"]
  K --> S["five Spring Boot services"]
```

**Building the mocks.** `backend/api/mocks/build_mocks.py` (about 1,900 lines, standard library) reads the contract and writes everything under `mocks/`: `responses/` (a success body for 113 operations, 117 files with the persona variants), `errors/` (288 error bodies such as `errors/porterSignIn.401.json`), `live/events.json` (a short WebSocket sequence starting after the overview's `liveSeq`) and `manifest.json`. The manifest has 124 entries; 36 bodies are built from a data set, 77 come from the example in `openapi.json` with people, vehicles, spots and tasks replaced by the data set's own, and 11 have no body. The build is deterministic and the JSON is never edited by hand. `yard_plan.py` holds the streets, rows, zones and obstacles in pixels of the satellite photo and checks the plan by itself (a spot on a street or on another spot is named).

All the data describes one scenario: **Orlando, Longwood (`yrd_0412`), on 2026-12-10 at 15:52 UTC**, with map version 214, 7 zones (A to G), 1,200 spots, 924 vehicles, 9 porters, 49 tasks of the day and 7 open alerts, plus named stories (T-1032 is overdue, T-1040 is paused because a car was reported missing, alert `alr_897` is a duplicate VIN at the gate, one porter is offline with two changes not synced). Write operations return the example result and keep no state.

**Validating.** `validate_mocks.py` checks every body in the manifest against its response schema in `openapi.json` (with `jsonschema` when installed, otherwise a built-in validator that handles `$ref`, type arrays, `const`, `enum`, `required`, `additionalProperties`, `items`, `allOf`, `anyOf` and `oneOf` with discriminator; `format` is not checked). Then `check_story` checks that the answers agree with each other: the same zone has the same figures in every file, the three answers about spots agree, the spot numbers are linear per zone, the draft, its diff and the published map add up, and every role matches. Exit code 0 or 1.

**How the clients consume it.**

- The phone app reads the mock files as assets through fake repositories, picked by the manifest. `mobile/scripts/sync_mocks.sh` copies the files it needs from `backend/api/mocks/responses` (Flutter cannot bundle files from outside the project) and a test fails if a copy differs from its source. Going to the real API means registering another repository in the dependency injection.
- The web panel has an HTTP interceptor in development that answers each request from the manifest, and a fake WebSocket that replays `live/events.json`.
- The Angular client is generated, not written: `npm run generate:api` runs `ng-openapi-gen -c ng-openapi-gen.json` with input `../backend/api/openapi.json` and output `src/app/core/api/generated`, with `services: false` (only the types; the panel's own services make the calls), `enumStyle: "alias"` and `skipJsonSuffix`.
- The backend generates Kotlin from the same file. `backend/libs/contract` uses the OpenAPI Generator Gradle plugin to produce the models once and the interfaces in three packages by `x-clients`: `api.web`, `api.app` and `api.shared` (ADR-0055). A field renamed in the contract breaks the build. A prepare step makes copies of the spec that turn constant discriminators into plain strings (the generator cannot compile them) and gives five operations of the "Yard & map" tag their own tag, because a generated interface cannot belong to two services (ADR-0058). `openapi.json` is never edited.

By the backend README, all 124 operations are implemented (90 only for the web, 13 only for the app, 21 shared) by five services with 77 integration tests on a real PostGIS (the backend README still says 75). What is not real yet: the services do not exchange events, nothing reaches the live channel from the outbox, some answers are simplified, and the development database is seeded from the mocks moved to today (ADR-0065).

### What the contract still owes

`docs/backend-contract-gaps.md` lists what the panel needed that the contract or the data model do not give, checked against `openapi.json` on 2026-12-20. It has 30 numbered gaps (G01 to G30) plus a section for the sign-in help desk added on 2026-12-22 (ADR-0069, `createSupportRequest`). Each row says who must change: contract, mocks, backend, app, or panel.

| Area | Examples from the list |
|---|---|
| Map and yard plan (G01 to G10, G24 to G30) | spot code `<zone code>-<number>` is in the contract but the backend must derive it, enforce uniqueness and number spots on publish (G01); no endpoint for shared map presets (G02) or rows as resources (G04); `SpotPlace` has no stable id (G05); no vehicle per spot in the occupancy read (G06); no "preview on phone" (G07); obstacles, gates and area kinds lack the fields the editor draws (G03, G26 to G30) |
| Settings, account, session (G11 to G17) | no `officePhone` (G11), no `task_due_soon` event (G12), the panel hardcodes the 15 minute lockout instead of reading `lockedUntil` (G13), tokens in the body today and an `HttpOnly` cookie planned (G14, ADR-0048), no forgot-password endpoint (G15), no phone or language in `Me` (G16), shift options invented (G17) |
| Vehicles, tasks, alerts (G18 to G22) | `VehicleUpdate` has no `status` (G18), the duplicate-VIN alert lacks the VIN (G19), `VehicleMini` lacks keys and status (G20), a task has no `cancelledAt` (G21), insights lack "moves by reason" (G22) |
| Live channel (G23) | the replay in the mocks sends one event every 4 seconds; the real server is not load-tested and the rules for `resync_required` are not documented |

The same file also records the phone app impact of the spot code: about 60 files in `mobile/lib` and `mobile/test` still use the old `C·R4·S17` form. The file says the app's mock copies differ from the backend ones, but today the copies are identical (the sync test passes), so the app was deliberately not changed and will need a new sync when the spot code changes.

### Key decisions and trade-offs

| Decision | Why | What it costs |
|---|---|---|
| One OpenAPI file as the single source (ADR-0055) | mocks, Angular types and Kotlin interfaces cannot drift; a rename breaks a build | the contract is large (216 schemas) and still labelled a proposal; a generator limit forced the prepared spec copies |
| Mocks first, from the contract | app and panel were built before any backend existed, and the mocks are validated against the schemas | the mocks keep no state, and the app keeps its own copy that must be synced by script |
| Hybrid tables: real columns plus `data jsonb` (ADR-0066, after ADR-0056) | the database refuses duplicate emails and VINs, bad statuses and orphan tasks, while 124 controllers keep returning the contract's shape | a column lives twice (column and JSON), kept equal only by `Documents.put` |
| Five databases, five roles | no service reads another's tables; init revokes `connect` | copies of the yard and the people (`yard`, `recipient`, `porter`), and links across databases are events, which are not wired yet |
| `text` plus `check` instead of enum types | a new status is a one-line migration | the list is duplicated in the contract and in SQL, so the contract and the migrations must be changed together |
| PostGIS only in `yard` and `operations`, with GiST on `spot.center` | the two real spatial questions (which zone, nearest free spot) are answered by the database | the spots reach the tables through the seed, not yet by a published-map event |
| Every phone write is one sync batch, applied one by one and once (ADR-0063) | one code path for online and offline; a failed change does not block the others | the phone must keep a queue and the server must store each `clientChangeId` result |
| Lint and immutability checks on migrations in CI | a migration that ran can never be rewritten; every table must have a key and a relation | `--base` needs git history in CI, and the plumbing list of allowed standalone tables is maintained by hand |

Some numbers in the repository disagree with each other. The older ADRs and some README lines mention 123 operations, 1,284 vehicles and 1,808 spots, while `openapi.json` has 124 operations and the mocks have 924 vehicles and 1,200 spots. ADR-0066 says 68 tables; a count of `create table` statements in the current migrations gives 66 once the `document` table is excluded. This case study follows the code and the mocks, which win over the prose.

## How it is built and verified

YardPilot is one repository with one folder per part. This section describes how it is built and checked: the architecture rules each part follows, the scripts that check them, the pipelines that run on every pull request, the tests and how I counted them, and an honest status of what works. Facts come from the repository state of 2026-12-22. I read the workflows, scripts and configs; I did not run the pipelines.

### One repository, one stack per part

| Folder | Stack | Pipeline |
|---|---|---|
| `mobile/` | Flutter, Bloc, Clean Architecture | CI Mobile |
| `web/` | Angular, signals, Vitest, Playwright | CI Web, CI Web E2E |
| `backend/` | Kotlin, Spring Boot, five services | CI Backend |
| `database/` | PostgreSQL + PostGIS, Flyway migrations | CI Database |
| `design/`, `docs/` | FigCraft file, Markdown | none |

The rules that matter most:

- **Contract first.** App and web are built against `backend/api/openapi.json` and its mocks, and the backend implements the same file.
- **One change, every part it touches** (rule of 2026-12-22). A web or app fix that needs the API to change is not finished until the contract, mocks, service, migration, tests, generated clients and docs are changed too.
- **Test first.** On the web, no production code is written without a failing test first (a rule dated 2026-12-20), and a test is never weakened to pass. The backend follows ADR-0001 ("write the test before the code").
- **Memory first** in the backend: Gradle only through `bash scripts/gradle.sh`, never two heavy processes together, because the 16 GB laptop froze once (ADR-0039 and ADR-0053).

The app adds its own architecture rules: layers (`domain` is pure Dart, `presentation` never imports `data`, features never import each other), Bloc for all state (no Cubit, provider or ChangeNotifier), usecases return `Result<T>` and never throw, hand-written `fromJson` and `toJson` with no code generation, and no string, colour, spacing or asset literals in widgets.

### Commit conventions

Commits are `type(scope): message`, in English, imperative, with one scope per commit.

### Automated architecture checks

Small Python scripts, using only the standard library, check the rules mechanically. They exit 0 when clean, 1 on findings and 2 on a usage error.

| Checker | What it enforces | Where it runs |
|---|---|---|
| `check_layers.py` | Clean Architecture boundaries in `mobile/lib`: `domain` imports only `equatable` and `meta` and no `dart:ui`; `core/` never imports features except `core/di` (allowed in `check-layers.json` with a reason) | CI Mobile |
| `audit_rules.py` | Nine rule ids: `no-cubit`, `no-json-codegen`, `no-provider-changenotifier`, `no-forbidden-import` (HTTP, storage, maps and similar packages only behind `core/`), `no-literal-user-strings`, `no-colour-literals`, `no-spacing-literals`, `no-radius-literals`, `decimal-fields-not-double` | CI Mobile |
| `check_web_layers.py` | A feature never imports another feature; `core` and `shared` never import `features` | CI Web, `web/scripts/verify.sh` |
| `check_database.py` | `lint` (migration names `V<n>__what_it_does.sql`, no repeated number, every service has the outbox migration), `immutable --base REF` (no existing migration edited or deleted), `apply` (applies every migration on a fresh PostGIS and checks that each table has a key and a relation) | CI Database |
| `build_mocks.py`, `validate_mocks.py`, `gen_nginx.py` | The mocks and the NGINX routing are generated from the contract, and the generated files must equal what is committed | CI Backend |

Most checkers have unit tests next to them (`test_check_layers.py`, `test_audit_rules.py`, `database/test_check_database.py`, and others). The reason for this design is that people forget and a script does not: a rule that can be checked mechanically is moved from prose to a script and then to CI.

### Decisions are written down

91 ADRs in `docs/adr/` (0001 to 0091) record the decisions, and `docs/open-questions.md` holds the ones not yet taken. Some ADRs are accepted but not built, or are contradicted by the code. Of the 91, 70 are accepted, 16 are proposed and 5 are superseded.

### CI/CD: ten workflow files

The main repository has ten files in `.github/workflows/`: four pipelines, their comment workflows, a Playwright pipeline and the release.

| Workflow | Trigger | Checks |
|---|---|---|
| `ci.yml` (CI Mobile) | pull request, push to `main` or `homolog` | Job `checks`: `dart format`, `flutter analyze`, `flutter test --coverage`, `check_layers`, `audit_rules`, and the unit tests of the checkers. Jobs `secrets` (gitleaks, full history) and `osv-scan` (`mobile/pubspec.lock`) |
| `ci-web.yml` (CI Web) | same | Job `checks`: the generated API client equals the contract (`npm run generate:api` then `git diff --exit-code`), `prettier --check`, `tsc --noEmit`, `ng test`, `check_web_layers`, production build with budgets. Job `osv-scan` (`package-lock.json`) |
| `ci-web-e2e.yml` (CI Web E2E) | same | Playwright in Chromium against the dev server on port 4300 with the mocks, 30 minute timeout; failure screenshots are kept as an artifact |
| `ci-backend.yml` (CI Backend) | same | Mocks equal what the contract builds (`build_mocks.py`, `validate_mocks.py`, then no diff), NGINX config equals `gen_nginx.py`, `gradle build` on a Temurin JDK with 45 minute timeout, which compiles and runs the tests against a real PostGIS container. A step counts the tests from the JUnit XML |
| `ci-database.yml` (CI Database) | same | A PostGIS service container: `lint`, unit tests of the checks, `immutable` (pull requests only, against the base branch), `apply --init` which runs `init/01-databases.sql` and every migration as each service's own user |
| `ci-comment.yml`, `ci-web-comment.yml`, `ci-backend-comment.yml`, `ci-database-comment.yml` | `workflow_run` of the matching CI | Download the `comment.md` artifact and post a sticky pull request comment |
| `release.yml` | push to `homolog`, `main` or a `v*.*.*` tag; manual run | Job `plan` picks the tag; `build-android` builds the APK; `release` publishes a GitHub Release |

```mermaid
flowchart LR
  PR["Pull request or push to main, homolog"] --> M["CI Mobile"]
  PR --> W["CI Web"]
  PR --> E["CI Web E2E"]
  PR --> B["CI Backend"]
  PR --> D["CI Database"]
  M --> C["Comment workflows"]
  W --> C
  B --> C
  D --> C
  C --> S["Sticky PR comment"]
  H["Push to homolog or main"] --> R["Release workflow"]
  R --> A["Signed or debug APK"]
  A --> G["GitHub pre-release or release"]
```

Design choices that repeat in every pipeline:

- **Every gate runs to the end.** Each check has `continue-on-error: true`, and a last step fails the job if any outcome was not `success`. The summary comment therefore lists every gate, not only the first failure.
- **Read-only token for pull request code.** The pipeline has `permissions: contents: read` because it runs code from pull requests, including forks. The comment is posted by a separate `workflow_run` workflow that runs the default branch's trusted file and holds `pull-requests: write`.
- **Pinned actions.** Every `uses:` is pinned to a commit SHA. `dependabot.yml` updates `pub`, `npm`, `gradle` and `github-actions` weekly in groups; it holds back a major TypeScript upgrade because the Angular build tooling does not accept it yet.
- **Concurrency.** A new push cancels the run in flight for the same ref.
- **Coverage is reported, not gated** (mobile): no arbitrary threshold.
- **Release flow** (`docs/release-flow.md`): `feature/*` branches into `homolog` (pre-release tag `v<version>-rc.<run>`), `homolog` into `main` (tag `v<version>`, skipped if the tag exists), the version read from `mobile/pubspec.yaml`, release notes cut from the matching section of `mobile/CHANGELOG.md`, the APK checksummed in `SHA256SUMS.txt`. It is signed with the project's own key only if four `ANDROID_KEYSTORE_*` secrets exist, otherwise with the debug key, "fine for testers, never for a store". Branch protection could not be set because GitHub refused it for a private repository on a free account, so the flow is a convention. There is no image build, no deploy and no web release.

#### The sibling `YardPilot-ci` repository

`/YardPilot-ci` is a copy used to build the CI. It is on branch `ci/homolog-release` with 801 commits (the main repository has 1,396) and its last commit is dated 2026-12-19. It has only three workflows: `ci.yml` (named "CI", the mobile checks), `ci-comment.yml` and `release.yml`, plus a `dependabot.yml` with only some of the ecosystems. It shows where the pipeline started: mobile only, with older pinned action SHAs (for example the OSV-Scanner action). Web, backend, database and the Playwright pipeline were added in the main repository afterwards, with the rule in each workflow header that a pull request into `main` must show all four pipelines.

### Testing strategy across the parts

Counts are from the repository state of 2026-12-22 and I did not run the suites. **How I counted:** test files by `find`, cases by a `grep` of declarations (`test(`, `testWidgets(`, `blocTest(`, `testBothThemes(` in Dart; `it(` and `test(` in the panel specs; `@Test` in Kotlin; `def test_` in Python). A grep counts declarations, not executions, so parameterized and looped tests run more times than they are counted.

| Part | Kind | Files | Cases (declared) | Notes |
|---|---|---|---|---|
| `mobile/test/` | unit, Bloc, widget, app flow | 249 `*_test.dart` | about 1,630 | Mirrors `lib/`; both themes via `testBothThemes`; real DI with in-memory storage |
| `web/src/` | unit and component (Vitest through `ng test`) | 165 `*.spec.ts` | about 1,910 | Stubs only the edge (`Api`, `LIVE_TRANSPORT`, `BreakpointService`); pure logic in plain `.ts` |
| `web/e2e/` | Playwright | 5 spec files | 10 declarations | Several loop over 1440, 768 and 390 px |
| `backend/services/*/src/test` | integration on a real PostGIS | 5 | 77 | identity 24, operations 24, yard 15, notify 8, insights 6 |
| `database/` | Python unit tests of the checker | 1 | 9 | Plus the CI `apply` against a fresh server |
| `tool/` and the checker folders | Python unit tests of the checkers | 8 | with the database ones, 102 `def test_` in total | Run by CI Mobile |

All the counts come from the source, not from a run of the suites. The backend has 77 integration tests, which is also what the results saved in the build folders show (none failed); the backend README says 75, so it is slightly stale. The mobile app has about 1,630 declared cases in 249 files and the panel about 1,910 in 165 specs. The per-part decisions:

- **Mobile.** Unit tests per layer, `bloc_test` for Bloc, widget tests in both themes, helpers in `test/helpers/` (`pumpApp`, `testBothThemes`, in-memory secure storage, outbox and preferences). A test is never weakened to pass. There is no `integration_test/` folder, so there are no automated device tests.
- **Web.** TDD is the rule. `e2e/layout.spec.ts` runs a layout probe (`layout-probe.ts`) in a real browser that finds two kinds of defect the design never allows: overlapping elements in the same plane and clipped text, at three widths. `panel.spec.ts` checks that every area opens with data and no console error, the sign-in redirect, that no token is stored in a cookie, the 404, the theme and the mobile sheet menu. Separate specs check the font and the favicon.
- **Backend.** Each service has one integration test class (`<Service>ApplicationTests`) using `@ServiceConnection` Testcontainers with the same PostGIS image as `infra/compose.yaml`, limited to 512 MB, and a `TestJwt` helper in `libs/test-support`. Test names state behaviour: "a zone that still has cars cannot be deleted", "the database refuses a second package for a version, a version of zero, a limit of zero and a yard that does not exist", "no table of the service floats alone, every one has a relation except the plumbing". Flyway runs every migration in these tests, so the schema is verified twice: here and by CI Database.
- **The mock builder and the mock validator.** `build_mocks.py` and `validate_mocks.py` generate and check the mocks for one scenario; see the section [Data model and API contract](#data-model-and-api-contract) for the details. The app copies the ones it needs with `mobile/scripts/sync_mocks.sh`, and a test fails if a copy differs from its source.
- **What no test does.** No test crosses two parts. The contract keeps the parts aligned in shape, and generation checks catch drift of the generated client, mocks and routing, but a phone payload is never sent to the real server in a test.

### The honest status matrix

This is the condensed status of the project. In it, "Real" means code does the job against real storage, a "Stub" accepts everything, a "Seed" is data loaded once from the mocks and returned as if computed.

| Part | Working today | Mocked | Missing |
|---|---|---|---|
| Phone app | Real screens for check-in, tasks, move, map and sync tab; a real local outbox, tested; VIN scan and check-digit rules on the device (decoding is a mock) | Every repository is a fake over bundled mock files (24 operations with bundled mocks); the sync sender is a stub; porter sign-in accepts any ID | Token refresh, any call to the backend, polling or push for tasks |
| Web panel | Real calls in backend mode for sign-in, inventory, task board (create, assign, cancel, bulk), alerts, settings, team, map editor, help desk; 92 operations imported by non-test code | By default it runs on the mocks; the live channel replays a file in development; presets, area kinds and block parameters stay in `localStorage` | Token refresh, a live publisher to listen to, an inbox for support requests, a deploy path |
| Backend | All 124 operations implemented over seeded PostgreSQL databases; BCrypt sign-in with lockout and tokens; role matrix from the contract; sync endpoint with repeats; PostGIS spot queries; 77 integration tests | Occupancy, overview, insights, notifications and most alerts are seeded rows; SSO is simulated and signs in anyone by base64 email; photos return a made-up `localhost:9000` URL; VIN decode is borrowed | No push, no live publisher, no timers or rules for alerts, no object storage, no multi-yard (the literal `"yrd_0412"` appears in 34 lines outside the seed), `Idempotency-Key` honored on only a few creates, sync not atomic |
| Database | Five databases on one PostGIS server, one per service; Flyway migrations (`V10` tables, `V11` to `V13` per service); 59 foreign keys; outbox and processed event tables | Seed data loaded from the mocks at first start | The outbox has no reader: a map publish writes a row nobody consumes |
| Across parts | Panel to services for plain reads and writes; each part's own tests | | Phone to server (all of sync), server to phone (task delivery), server to panel live, map publish to phones; zero tests that cross two parts; deploy, TLS, backups, observability |

What a demo can truthfully show, the panel on mocks, the panel against the real services (the strongest honest demo), the phone on mocks, and the server alone with its tests. What it cannot show: a phone change appearing in the panel, a task reaching a phone, a live event from a real action, a published map reaching a phone. Two other mismatches are called out: the phone's outbox and the server's sync endpoint disagree on ids, the batch shape, one change type and two payloads; and several ADRs are accepted but not built.

### Contract gaps and the roadmap

`docs/backend-contract-gaps.md` is the running list of what the panel needed that the contract or data model did not give (G01 to G30, checked against `openapi.json` on 2026-12-20). A row is deleted when the contract closes it. Samples:

| Id | Gap | Who changes |
|---|---|---|
| G01 | Spot code `<zone code>-<number>` (NOR-27): the contract describes it, the backend must still derive the code, enforce uniqueness per yard and number spots on publish | B, M, A |
| G02 | Map presets shared by the team: no endpoint, kept in the browser | C, M, B, W |
| G13 | The sign-in lock time is a constant in the panel, while the API already sends `lockedUntil` and `lockout.minutes` | W, M |
| G14 | Tokens in the response body and session storage today; an `HttpOnly` cookie planned (ADR-0048) | B, W |
| G15 | No forgot-password endpoint, no sign in again in place | C, M, B, W |
| G21 | `Task` has no cancel time or reason | C, M, B |
| G29 | The yard's own kinds of service area: `Area.kind` is a fixed enum of four values | W, M, B |

The last section covers the sign-in help desk of 2026-12-22 (ADR-0069): `createSupportRequest` (`POST /v1/support/requests`, public) stores the request in a `support_request` table, with no email sent and no inbox for managers yet.

The next steps, ordered by integration value and not by screen:

```mermaid
flowchart TD
  A["1 Contract test of phone payloads"] --> B["2 One slice: check_in to inventory row"]
  B --> C["3 Refresh tokens in both clients"]
  C --> D["4 Safe sync: one transaction per change"]
  D --> E["5 Services publish live events"]
  E --> F["6 Tasks reach phones: pull, then push"]
  F --> G["7 Fix cross-service copies"]
  G --> H["8 Security and deploy readiness"]
```

A larger yard would break a few things (collections filtered in memory, `pullChanges` re-sending every open task, one in-memory live hub, and a second yard needs this (take the yard from the token in one place and filter every query by it). A broker such as RabbitMQ is left out on purpose: for one yard a direct call or `LISTEN/NOTIFY` is enough, and the outbox tables exist for the day it is not.

### Lessons and trade-offs visible in the history

The repository has 1,396 commits between 2026-12-10 and 2026-12-22, thirteen calendar days with eleven active ones (no commits on 12-13 and 12-14), with a peak of 287 commits on 2026-12-19. By type the history is `feat` 540, `docs` 448, `fix` 217, `refactor` 67, `build` 43, `chore` 36, `test` 17, `ci` 5. The most frequent scopes are `design` (299), `web` (146), `widgets` (77), `adr` (75), `yard_map` (66), `core` (64), `mobile` (57) and `backend` (44). I read these counts with `git log` only.

- **Documentation is almost a third of the commits.** 448 `docs` commits plus the ADR scope show the spec-and-record habit the rules ask for. It also costs: a number written once goes stale (the backend README counts 75 integration tests, the code has 77).
- **Design came first, and it is the largest scope.** 299 commits on `design` against 44 on `backend`. The panel and the app are faithful to a design file, which is also why the web rules include a no-overlap probe.
- **Contract first, integrate last.** Clients and server were built in parallel from one file. This is debatable: everything is close to working and nothing has been proven together. A walking skeleton, one slice through all parts, would have exposed the sync mismatch earlier.
- **Seeded read models make screens look alive** and hide what is not computed. That is weak unless the demo labels them.
- **Counts are real, and no test crosses a part.** 77 + about 1,630 + about 1,910 declared cases are quoted together with the sentence that none of them crosses two parts.
- **Microservices for one yard was a study choice,** not a need. A modular monolith would have been enough, and the rule behind the choice (a sync batch in one transaction) is not implemented. What is worth keeping is the contract and the generated routing.
- **Written is not enforced.** The rule "one change, every part it touches" has no mechanical check. The pipelines are the part that does not rely on memory, which is why the repository keeps moving rules into scripts and then into CI.
