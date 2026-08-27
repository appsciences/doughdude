# DoughDude

DoughDude is a private Flutter balance dashboard centered on a glanceable home-screen widget. It reads Schwab, Mercury, and PayPal account balances from a Firebase HTTPS function backed by Plaid. Plaid credentials and access tokens never ship in the mobile app.

## What works

- Total available cash (falling back to current balance when Plaid has no `available` value)
- Every account returned by each institution connection
- Partial-failure states and an exact source timestamp
- Pull-to-refresh and a refresh button
- Android home-screen widget, updated whenever the app refreshes
- WidgetKit source for an iOS widget extension

The OS controls widget scheduling. Android's periodic widget update floor is 30 minutes, and iOS dynamically budgets WidgetKit refreshes; neither platform guarantees five-minute polling. Opening or refreshing the app updates the widget immediately. Plaid freshness also depends on each institution.

## Architecture

```text
Plaid connections → Firebase `balances` HTTPS function → Flutter app → shared widget cache
```

ChatGPT connector authorization is scoped to ChatGPT and is not an embeddable application API. Use access tokens issued for your own Plaid application.

## Backend setup

1. Copy `.env.example` to `.env` and add the Plaid access tokens.
2. Generate a long random `BALANCES_API_TOKEN`. Store it with the backend secrets and supply the same value to private app builds.
3. Run `cd functions && npm ci && npm test`.
4. The repository is bound to Firebase project `doughdude`. Deploy with
   `firebase deploy --only functions:balances` after configuring its secrets.
   Cloud Functions requires the project to use Firebase's Blaze billing plan.

Email/password Firebase Authentication is configured as code in `firebase.json`.
Deploy Auth and the static project landing page with
`firebase deploy --only auth,hosting`. The Hosting URL is
<https://doughdude.web.app>.

The bearer token is suitable only for a single-owner prototype. Before distribution, replace it with Firebase App Check plus user authentication and keep Plaid tokens in Secret Manager.

## Mobile setup

```sh
cd mobile
flutter pub get
flutter run \
  --dart-define=BALANCES_API_URL=https://REGION-PROJECT.cloudfunctions.net/balances \
  --dart-define=BALANCES_API_TOKEN=YOUR_PRIVATE_TOKEN
```

On Android, install the app and add **DoughDude** from the widget picker.

For iOS, open `mobile/ios/Runner.xcworkspace`, add a Widget Extension named `DoughDudeWidget`, replace its generated Swift file with `ios/DoughDudeWidget/DoughDudeWidget.swift`, and enable the `group.com.appsciences.doughdude` App Group for both targets. Apple requires your development team and provisioning profiles, so signing cannot be committed generically.

## Validation

```sh
cd functions && npm test
cd mobile && flutter analyze && flutter test
cd mobile && flutter build apk --debug
```
