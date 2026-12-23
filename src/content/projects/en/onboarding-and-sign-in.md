---
title: "Onboarding and Sign In"
order: 5
featured: false
category: "Mobile"
icon: "lock"
description: "An onboarding flow followed by a sign-in screen, with email and password validation and clear error messages."
year: 2023
type: "Personal project"
stack: ["Flutter","Form validation"]
cover: "/images/covers/project-onboarding-and-sign-in.webp"
banner: "/images/banners/onboarding-and-sign-in.webp"
linkGithub: "https://github.com/Anderson-Andre-P/onboarding_and_signin"
---

## Overview

A Flutter app focused on the first minutes of a user's experience: an onboarding that introduces the product, followed by a sign-in screen with clear validation. These two flows appear in almost every app, so getting them right is worth practicing on their own.

## What the app does

- **Onboarding presentation** introducing the app and its main features.
- **Navigation to sign in** once onboarding is complete.
- **Field validation** on email and password:
  - valid email format;
  - password requirements;
  - clear error messages pointing to what needs fixing.

![Onboarding](/images/projects/onboarding-and-sign-in/screens/onboarding.webp)
![Sign in](/images/projects/onboarding-and-sign-in/screens/sign-in.webp)
![Sign in with validation](/images/projects/onboarding-and-sign-in/screens/sign-in-validation.webp)

## Technical decisions

- Built with plain **Flutter** and no extra dependencies, to keep the focus on layout, navigation and validation logic.
- Written following Clean Code principles, with a user-friendly design as a goal from the start.
