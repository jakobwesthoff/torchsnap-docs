---
title: "Retake window screenshots for native title bars"
kind: docs
component: docs
origin: discussion
tags: [gpui-rewrite]
---
# Retake window screenshots for native title bars

The pictures of the developer console, the install reviews, the Settings windows, the update window and the welcome window are retaken as framed macOS windows (2026-12-04), and their `alt` texts and widths are checked. What remains is the prose around them.

In the rewritten Torchsnap every window except the launcher has a native macOS title bar. Every window exists only while it is shown, and the old hide behaviour (`order-out`) is deleted.

## What is left

- Check the prose that describes how to close or move a window, such as the Settings page's "Press Cmd+W to close it".
- Check every sentence that implies a window is kept hidden in the background.
- The title texts of the windows are settled by the pictures: "Software Update", "Welcome to Torchsnap" and "Developer Tools". The Settings and install review pictures show no title text, as the title bar is transparent there. Check that the prose uses these titles where it names a window.

## Relations

- Relates to: [Retake the Settings window screenshots for the native GPUI look](01M7G84WSETVTZX28BVPNMCQQS-retake-the-settings-window-screenshots-for-the-native-gpui-look.md)
