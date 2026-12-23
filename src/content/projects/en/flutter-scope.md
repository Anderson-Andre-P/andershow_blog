---
title: "Flutter Scope"
order: 11
featured: false
category: "Mobile"
icon: "signal"
description: "An Android app that looks inside the apps installed on your phone and tells you which ones were built with Flutter, with which Dart and Flutter version and what evidence proves it, all read from the APK files on the device."
year: 2026
type: "Personal project"
stack: ["Flutter","Dart","Kotlin","Bloc","Clean Architecture","GetIt","go_router","Design system"]
previewScreens: ["/images/projects/flutter-scope/screens/apps-flutter.webp","/images/projects/flutter-scope/screens/detail-evidence.webp","/images/projects/flutter-scope/screens/insights.webp"]
cover: "/images/covers/project-flutter-scope.webp"
linkGithub: "https://github.com/Anderson-Andre-P/flutter_Scope"
---

## Overview

You install dozens of apps and have no idea what they are made with. Flutter Scope looks inside them and tells you which ones were built with Flutter, with which Dart and Flutter version, and what is in each one. It also shows how many of your apps use Flutter, the packages they share and the versions they run.

Everything is read from the APK files on your own phone. The app has no account and no backend, and nothing is uploaded.

**At a glance**

- **Platform:** Android for the detection, built with Flutter and a native Kotlin layer. On iOS the app runs, but iOS does not let an app read what else is installed, so it scans a pretend device.
- **Detection:** Flutter, React Native or native, decided from marks found inside each APK.
- **Screens:** Apps, Scanning, App details, Insights, Share and Settings, in a light and a dark theme.
- **Privacy:** no account, no backend, nothing leaves the device.
- **Quality:** 85 test files, with the detection rules tested in pure Dart without a device.

![Apps](/images/projects/flutter-scope/screens/apps-flutter.webp)
![All apps](/images/projects/flutter-scope/screens/apps-all.webp)
![Scanning](/images/projects/flutter-scope/screens/scanning.webp)

## How it works

1. **Scan.** The app lists your installed apps and opens each APK to look for the marks a framework leaves behind. Nothing is changed in this step.
2. **Detect.** `libflutter.so` and the Flutter assets mean Flutter, and the Dart version is read from the engine itself. React Native is found by its bundle and runtime. Anything else is native.
3. **Explore.** Open an app to see the versions, the packages and the evidence that proves each result, file by file.

| Signal | What it is | Where it comes from |
|---|---|---|
| Engine | `libflutter.so` | The APK |
| Dart snapshot | `libapp.so` (release builds) | The APK |
| Assets | `assets/flutter_assets/` | The APK |
| Dart version | Text inside the engine | `libflutter.so` |
| Flutter version | The stable that ships that Dart | A table in the code |

## What it does

| Section | What it does |
|---|---|
| Apps | The installed apps with their icon and framework, a summary, search and the Flutter, All and Other filters. Pull down to scan again |
| Scanning | Progress of the scan, with the Flutter apps found so far. It can be stopped |
| App details | Overview (versions, target SDK, ABI, where it was installed from), Packages and Evidence, with the confidence of the result |
| Insights | How many apps use Flutter, the most used packages and the Flutter versions. It refreshes when you come back to the tab |
| Share | The list of Flutter apps as CSV, JSON or text, through the system share sheet, with the name, the package name and the Flutter version |
| Settings | Include system apps, detect other frameworks and the theme: System, Dark or Light |

![Overview](/images/projects/flutter-scope/screens/detail-overview.webp)
![Packages](/images/projects/flutter-scope/screens/detail-packages.webp)
![Evidence](/images/projects/flutter-scope/screens/detail-evidence.webp)
![Insights](/images/projects/flutter-scope/screens/insights.webp)
![Share list](/images/projects/flutter-scope/screens/share-list.webp)
![Settings](/images/projects/flutter-scope/screens/settings.webp)

## Architecture

The project follows a feature-first Clean Architecture: the domain is pure Dart, the interface is Flutter, and Kotlin is used only for what Dart cannot do, which is listing the installed apps and reading their APKs. State is managed with Bloc, dependencies are wired with GetIt and navigation uses go_router.

`MainActivity` lists the apps and reports facts about each APK over a method channel, and `AppClassifier`, written in pure Dart, decides what each app was built with. Everywhere else, and in tests, a fake repository scans a pretend device, so the rules can be tested without a phone. Preferences are kept with shared_preferences.

The Flutter version comes from a table in the code that needs a new line for each new stable release.

## Honest limits

- **The Flutter version is a range.** The APK only keeps the Dart version, so `3.22.x` is shown, never `3.22.2`. A Dart version that is not in the table is shown as unknown instead of guessed.
- **Packages are partial.** The `pubspec.lock` is not inside an APK, so the app lists the packages that bundle assets and the native plugins it finds, without versions.
- **One other framework.** Only React Native is detected besides Flutter. The rest counts as native.
- **Play Store.** Seeing every installed app uses `QUERY_ALL_PACKAGES`, which Google Play restricts, so a Play release needs that declaration.
- **Not active yet.** "Scan on launch" and the notification switches are saved but do nothing yet.

## Design

I designed the screens in FigCraft with a light and a dark theme. The dark one reaches AA contrast on every checked pair.

![Apps, dark theme](/images/projects/flutter-scope/screens/dark/apps-flutter.webp)
![App details, dark theme](/images/projects/flutter-scope/screens/dark/detail-overview.webp)
![Insights, dark theme](/images/projects/flutter-scope/screens/dark/insights.webp)
![Settings, dark theme](/images/projects/flutter-scope/screens/dark/settings.webp)

## What is next

Package versions, iOS support and a first public release are still open.
