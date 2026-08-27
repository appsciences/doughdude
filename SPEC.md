# DoughDude balance widget specification

## Goal

A private, single-owner Flutter app and home-screen widget showing total available cash and its account-level breakdown across Schwab, Mercury, and PayPal.

## Data and security

- The mobile app calls a project-owned HTTPS endpoint; it never receives Plaid credentials or access tokens.
- The backend calls Plaid for each institution connection and returns all accounts.
- `available` is preferred; `current` is the fallback. Unavailable accounts are excluded from the total.
- Every response includes `asOf`; the UI and widget display freshness.
- Initial private builds authenticate with a long bearer token. App Check and user authentication are required before wider distribution.

## Refresh behavior

- App launch, pull-to-refresh, and the refresh action fetch immediately and update widget storage.
- Native widget scheduling is best-effort and the platform may delay it.
- A five-minute or real-time guarantee is out of scope because mobile OS and institution/Plaid freshness constraints make it unreliable.

## Platforms

- Flutter application: Android and iOS.
- Android: committed AppWidget provider and layout.
- iOS: committed WidgetKit implementation; the developer must create/sign the extension target and shared App Group in Xcode.
