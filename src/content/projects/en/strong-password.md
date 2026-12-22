---
title: "Strong Password"
order: 6
featured: false
category: "Mobile"
icon: "lock"
description: "Tells users whether their password is strong or weak, with field validation and clear error messages."
year: 2023
type: "Personal project"
stack: ["Flutter","Form validation"]
cover: "/images/projects/strong-password-banner.png"
linkGithub: "https://github.com/Anderson-Andre-P/strong_password"
---

## Overview

A small app that shows, in a friendly way, whether a password is strong or weak, instead of rejecting it with a generic error.

## What the app does

- **Password strength feedback** that tells the user whether their password is strong or weak.
- **Field validation** on email and password:
  - valid email format;
  - password requirements;
  - clear error messages.

<Screenshots
  images={[
    {
      src: '/images/projects/strong-password/screens/weak.webp',
      alt: 'Weak password',
      width: 540,
      height: 1170,
    },
    {
      src: '/images/projects/strong-password/screens/strong.webp',
      alt: 'Strong password',
      width: 540,
      height: 1170,
    },
  ]}
/>

## Technical decisions

- Built with plain **Flutter**, keeping the validation rules simple and easy to test.
