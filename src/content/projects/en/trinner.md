---
title: "Trinner"
order: 10
featured: true
category: "Mobile"
icon: "pin"
description: "A Flutter trip-planning app: pick the places, and it builds a day-by-day itinerary grouped by neighbourhood, with real street routes, opening hours and a live trip mode that follows you during the trip."
year: 2026
type: "Personal project"
stack: ["Flutter","Dart","BLoC","Clean Architecture","drift","Google Maps","OSRM","Nominatim","go_router","get_it"]
previewScreens: ["/images/projects/trinner/screens/my-trips.webp","/images/projects/trinner/screens/trip-overview-top.webp","/images/projects/trinner/screens/live-trip.webp"]
cover: "/images/covers/project-trinner.webp"
banner: "/images/banners/trinner.webp"
linkGithub: "https://github.com/Anderson-Andre-P/trinner"
---

## Overview

Trinner ("Plan. Travel. Enjoy.") is a trip-planning app for Android and iOS, built with Flutter. You create a trip, pick the places you want, and the app builds a day-by-day itinerary with real street routes. During the trip it follows you live: it shows the next stop, tells you when you are late and suggests nearby places planned for other days.

**At a glance**

- **Platforms:** Android and iOS.
- **Planning:** an eight-step new-trip flow, then an itinerary generated on the device.
- **Routes:** real street routes from OSRM, with a persistent cache and an offline fallback.
- **Live trip:** next stop, delay card, nearby suggestions and a route from the current position.
- **Data:** everything the user creates is stored on the device, with no account server and no telemetry.
- **Languages and themes:** Portuguese and English, light and dark.
- **Quality:** more than 900 automated test cases.
- **Status:** in development. There is no backend yet: sign-in, the itinerary generator, the Trip Pass purchase and the help reports are fakes behind ports, ready to be swapped for real services.

## The problem

Planning a city trip usually means a list of places in one app, a map in another and a lot of guessing about what fits in one day. The result is days that cross the city back and forth and visits that arrive after the place has closed.

The goal was to join the three: a trip, a map and a plan that is computed, not just listed. Places are grouped by neighbourhood so a day never goes back to an area already visited, each day is ordered to shorten travel, and opening hours, lunch and the start and end of the day are taken into account.

## How it works

The trip goes through a fixed set of states: it starts as a draft, moves to generating when you ask for the itinerary and becomes ready once the days are spread and routed. A failed generation returns the trip to its previous status, and a trip counts as completed when it is marked so or when its last day is over.

```mermaid
stateDiagram-v2
  [*] --> draft: New trip flow (8 steps)
  draft --> generating: Generate itinerary
  generating --> ready: Days spread and routed
  generating --> draft: Error (back to the previous status)
  ready --> generating: Regenerate
  ready --> completed: Marked done, or last day is over
```

![My trips](/images/projects/trinner/screens/my-trips.webp)
![Trip destination](/images/projects/trinner/screens/new-trip-destination.webp)
![Trip dates](/images/projects/trinner/screens/new-trip-dates.webp)
![Itinerary preferences](/images/projects/trinner/screens/new-trip-preferences.webp)
![Choose places](/images/projects/trinner/screens/new-trip-places.webp)
![Review](/images/projects/trinner/screens/new-trip-review.webp)

## What it does

### Creating a trip

- **Eight guided steps:** destination, travellers, dates, stay, preferences, budget, places and review.
- **Preferences:** transport mode, pace, the start and end of the day (09:00 to 19:00 by default), an optional lunch break (12:30 for 60 minutes by default) and interests such as museums, food, beaches, nature, landmarks and hiking.
- **Place search** through Nominatim and a map picker for the stay.
- **Skipping the places step** uses the whole catalogue of the destination, ranked by interests, budget and who is travelling.

### The itinerary

- **Grouped by neighbourhood:** the places are split into one group per day with k-means (farthest-point initialisation, so there is no randomness), and a day never goes back to an area already visited.
- **Ordered to shorten travel:** days that hold must-see places come first, and inside a day the stops follow nearest neighbour followed by 2-opt.
- **Pace and time:** the pace sets the stops per day (relaxed 2-3, moderate 3-4, packed 5-6), limited by the minutes left after lunch.
- **Opening hours:** weekly windows that may run past midnight, with a warning for a stop that is closed on arrival or closes before the visit ends.
- **Editing:** add, remove, move to another day and reorder, plus trip settings and regenerate. When moving a stop, the app shows how much travel the source day saves and whether the target day is packed, balanced or has time to spare.
- **Re-optimising a day** with real travel times from the OSRM table service, keeping pinned stops in place and weighing must-sees and closed stops.

![Trip overview](/images/projects/trinner/screens/trip-overview.webp)

### Street routes, online and offline

- **Real routes from OSRM**, using the foot profile for walking and mixed, the bike profile for cycling and the car profile for driving and transit (OSRM has no public transport data, so transit times are optimistic).
- **A persistent cache** in memory and in the database, so a known route is drawn on the first frame, and a running request is shared instead of repeated.
- **Offline fallback:** a straight line with an estimated time, marked as estimated and retried later.
- **Polite with public servers:** one request at a time, at least 400 ms apart, with a `User-Agent`.

### Live trip

- **Next stop** with the travel time and the arrival time.
- **A "you are behind" card** when the arrival is 15 minutes or more late.
- **"Near you" suggestions:** the closest stop planned for another day, within 1.5 km.
- **Route from here:** the route to the next stop is requested again after 100 m of movement, and the rest of the day can be re-planned from the current position.
- **Google Maps directions** with at most nine waypoints. The progress survives leaving the screen.

![Live trip mode](/images/projects/trinner/screens/live-trip.webp)

### Explore and the rest of the app

- **Explore:** destinations, explore by type, best time to go grouped by season and popular places.
- **Articles, Today and Saved:** travel articles, the day of the trip in progress (or the ready trips still ahead) and saved places, destinations and articles.
- **Trips:** recommended sample itineraries that can be copied, plus duplicating or deleting a trip and setting a cover photo.
- **Profile and help:** theme, language, notifications, a Trip Pass (a fake purchase today), a help centre, contact, report a problem, terms and privacy.

![Explore](/images/projects/trinner/screens/explore.webp)
![Destination detail](/images/projects/trinner/screens/destination-detail.webp)

## Technical highlights

- **A planning algorithm, not a list:** place ranking, clustering, day ordering, timing and the day optimizer are pure Dart in the domain layer, so they are tested without the framework.
- **A deterministic ranking:** each place gets a score from interests, budget and travellers, and ties keep the catalogue order, so the same trip always gives the same result.
- **A day cost function:** the optimizer adds the travel time, a large penalty for a must-see visited after an ordinary stop and smaller ones for stops that are closed or close too early, and keeps any change that lowers it.
- **One map widget:** Google Maps sits behind a single `AppMap` widget, and a plain Flutter surface draws the same pins, lines and gestures for widget tests.
- **A local drift database** for trips, places, articles, saved items, the profile and the route cache. The design catalogue is written on first launch only, and user data is never overwritten afterwards.

## Architecture and quality

- **Feature-first Clean Architecture,** with `domain`, `data`, `application` and `presentation`. The domain imports only the Dart SDK and a few pure `core` files, and no feature imports another.
- **BLoC is the only state manager,** with `get_it` for dependency injection, `go_router` for navigation and a `Result` in the use cases instead of exceptions.
- **Rules checked by scripts:** the layer boundaries and the project's golden rules are verified by Python scripts before work is handed back.
- **More than 900 test cases** across about 180 test files that mirror the `lib` folder, using `flutter_test`, `bloc_test` and `mocktail`.
- **Design first:** every screen was designed in a light and a dark version, including loading, empty, offline and error states.

## Good to know

- **In development:** there is no backend yet, and the sign-in flow is switched off (`AppFlow.loginEnabled` is `false`). Database migrations are not there either, so a table change needs a reinstall.
- **Only Android and iOS** are supported. The web and desktop folders exist because Flutter created them, but they are not configured.
- **The map needs a Google Maps API key,** which is never committed. Without it the map area stays blank and everything else works. OSRM and Nominatim need no key.
- **Public servers have limits,** and the app respects them with a debounce on the search and a pause between route requests.
