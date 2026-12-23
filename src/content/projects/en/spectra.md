---
title: "SPECTRA"
order: 11
featured: true
category: "Mobile"
icon: "signal"
description: "An Android app that shows what is inside your phone: real hardware and system readings from Android, drawn as live charts, plus a suite of interactive hardware tests. No account and no backend."
year: 2026
type: "Personal project"
stack: ["Flutter","Kotlin","BLoC","Clean Architecture","fl_chart","go_router","get_it"]
previewScreens: ["/images/projects/spectra/screens/home-top.webp","/images/projects/spectra/screens/battery.webp","/images/projects/spectra/screens/tests-top.webp"]
cover: "/images/covers/project-spectra.webp"
banner: "/images/banners/spectra.webp"
linkGithub: "https://github.com/Anderson-Andre-P/spectra"
---

## Overview

Spectra shows what is inside your phone. It reads the hardware and the system straight from Android, in detail, and draws the live values as charts: CPU and its cores, GPU, memory, storage, battery, display, cameras, thermal state, sensors, network, wireless and the installed apps.

**At a glance**

- **Platform:** Android, built with Flutter and a native Kotlin layer. iOS has no native side yet.
- **Real readings:** a Kotlin collector asks Android for each value. When the phone does not give one, the app shows "—" instead of inventing a number.
- **Live dashboard:** charts over a 1 min, 5 min, 30 min or 1 h period.
- **Background history:** an Android foreground service keeps the history while the app is closed.
- **Hardware tests:** interactive tests for the screen, sound, buttons, sensors, connectivity, camera and security.
- **Languages and themes:** Portuguese (Brazil), English (US) and Spanish, with light and dark themes.
- **Privacy:** no account and no backend. Nothing leaves the phone.

## How it works

The app opens on a branded splash, then four tabs: **Dashboard** with the live charts, **Hardware** with the components of the phone, **Sensors** with the sensors updated live, and **System** with the software, network and checks.

The Dart side never calls Android directly. A single platform channel is the only door, and its contract with the Kotlin side is written down: native sends raw numbers, booleans and short strings, and Dart formats the units and the copy. Each area of the phone has its own collector (CPU, battery, camera and so on) and a live stream feeds the sensors.

Use cases never throw: they return a `Result`, and the repository turns exceptions into typed failures that the Bloc shows.

```mermaid
flowchart LR
  A[Bloc in the app] --> B[Usecase<br/>returns a Result]
  B --> C[DeviceRepository]
  C --> D[DeviceChannel<br/>MethodChannel]
  D --> E[Kotlin collectors]
  E --> F[Android APIs]
  G[HistoryService<br/>foreground service] --> H[HistoryStore]
  H --> D
```

## What it does

- **Dashboard:** a device card with CPU, RAM and battery, a CPU load chart and cards for temperature, storage, GPU, network, display and motion.
- **Hardware:** CPU and its cores, GPU, memory, storage, battery, display, cameras and thermal state, each with its own detail screen.
- **Sensors:** the phone's sensors, updated live.
- **System:** software, device, network, wireless, installed apps and capability checks.
- **Hardware tests:** the System tab lists more than twenty tests in groups (screen, sound, buttons, sensors, connectivity, camera and security), with a "Test all" button and a pass count. Some end when you confirm, others decide on their own.
- **History in the background:** a foreground service keeps the readings while the app is closed. It is turned on and off in the settings, and its notification has a stop button.
- **Settings:** theme (light, dark or system), language, background history, terms, privacy, a help center with a searchable FAQ and an about page.

![Home](/images/projects/spectra/screens/home.webp)
![Hardware](/images/projects/spectra/screens/hardware.webp)
![CPU](/images/projects/spectra/screens/cpu.webp)
![Battery](/images/projects/spectra/screens/battery.webp)
![Thermal](/images/projects/spectra/screens/thermal.webp)
![System](/images/projects/spectra/screens/system.webp)
![Hardware tests](/images/projects/spectra/screens/tests.webp)
![Multi-touch test](/images/projects/spectra/screens/multi-touch-test.webp)

The dark theme follows the same layout:

![Home, dark](/images/projects/spectra/screens/dark/home.webp)
![CPU, dark](/images/projects/spectra/screens/dark/cpu.webp)
![Battery, dark](/images/projects/spectra/screens/dark/battery.webp)
![Hardware tests, dark](/images/projects/spectra/screens/dark/tests.webp)

## Technical highlights

- **No invented data:** a value the device cannot give is `null` across the channel and "—" on screen, never a made-up number.
- **CPU load without `/proc/stat`:** Android 8 and newer deny that file to apps, so the collector falls back to an estimate from the core frequencies, and says which source it used.
- **A native contract in writing:** units are fixed (bytes, kHz, °C, mV, µA, ms) and each section of the channel is documented, so both sides stay in step.
- **Cheap reads:** reads are kept under 50 ms, except the apps, camera and GPU sections, which Dart calls once and caches.
- **Permissions asked from Dart,** never from native code, and a value that needs a permission that was not granted is simply unavailable.

## Architecture and quality

- **Feature-first Clean Architecture,** with `domain`, `data`, `application` and `presentation` per feature. The domain is pure Dart.
- **Bloc is the only state manager,** with `get_it` for dependency injection and `go_router` for navigation.
- **Rules checked by scripts:** the layer boundaries and the project's golden rules are verified by Python scripts, and the analyzer and the tests run through helper scripts.
- **180 test files** with `flutter_test`, `bloc_test` and `mocktail`.
- **Typed copy per language:** the strings of each feature live in their own files, one per language, never straight in a widget.

## Good to know

- **Android only for now.** On iOS the app shows the unavailable state and has no background history.
- **Some values are unavailable on some phones.** On recent Android versions SELinux blocks some sysfs files.
- **The background history has gaps** when Android puts the phone in Doze or the screen is off.
- **Not on a store yet.** The history service is a `specialUse` foreground service, which needs a declaration in Google Play before a release, and the Kotlin side still needs checks on real phones.
