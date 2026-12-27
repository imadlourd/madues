<div align="center">

<img src="docs/readme/icon.png" alt="maDues icon" width="96">

# maDues

**Every subscription. Every due date. One calendar.**

<a href="https://github.com/imadlourd/madues/releases/latest"><img src="https://img.shields.io/github/v/release/imadlourd/madues?label=release&style=flat-square&labelColor=121413&color=F0715A" alt="Latest release"></a>
<a href="https://github.com/imadlourd/madues/releases"><img src="https://img.shields.io/github/downloads/imadlourd/madues/total?label=downloads&style=flat-square&labelColor=121413&color=F0715A" alt="Downloads"></a>
<img src="https://img.shields.io/badge/Android-8.0%2B-F0715A?style=flat-square&labelColor=121413&logo=android&logoColor=white" alt="Android 8.0+">
<img src="https://img.shields.io/badge/ads-none-5BC08A?style=flat-square&labelColor=121413" alt="No ads">
<img src="https://img.shields.io/badge/account-not%20needed-5BC08A?style=flat-square&labelColor=121413" alt="No account">

<a href="https://github.com/imadlourd/madues/releases/latest/download/maDues.apk"><img src="https://img.shields.io/badge/Download-APK-F0715A?style=for-the-badge&logo=android&logoColor=white&labelColor=121413" alt="Download the Android APK" height="40"></a>

[Website](https://madues.pages.dev) · [Releases](https://github.com/imadlourd/madues/releases) · [Install guide](#install) · [Build from source](#build-from-source)

<br>

<a href="docs/readme/madues-launch.mp4"><img src="docs/readme/demo.gif" alt="maDues in 10 seconds: add a subscription, see it on the calendar, upcoming payments and stats" width="100%"></a>

<sub>Click the animation for the full-quality video.</sub>

</div>

## Why maDues

Subscriptions are easy to start and easy to forget. A free trial turns into a charge, a price goes up
by 11% without a word, and the phone plan, the gym and three streaming apps all land in the same week.

maDues puts every one of them on a calendar, with the service's logo on the day it charges you, and
reminds you before each payment. Tap **Paid** from the notification and it moves to next month.

It's a small, free Android app. No account, no ads, no tracking: everything stays on your phone.

## Features

**Calendar and reminders**

- Every payment on a month calendar, with the service's logo on its day. Tap a day to see what's due.
- A reminder before each payment, on the day and at the time you choose. Answer **Paid** right from
  the notification.
- **Renewal check**, off by default: 7 and 3 days before a renewal, maDues asks "still using it?"
  with **Keep it** / **Cancel it**.
- A checklist of popular services to tick the ones you forgot you pay for, then fill them in later.

**Money**

- What's left to pay this month, the monthly and yearly totals, and a breakdown by payment method.
- **Free trials** show when they turn paid. **Shared plans** count only your share. A **↑ badge**
  flags a price rise.
- A **monthly budget** with a warning at 90%.
- **Stats**: twelve months of spending by month, the next three months planned, and spending by
  category.
- **Total spent**: add the month an old subscription started and see everything you've paid since.
- Any currency per subscription, totals in yours, with free daily exchange rates or rates you set.

**On the home screen**

- Two widgets: **Next up** (the next payments) and **Left to pay** this month. Tap one to open that
  subscription.

**Your data**

- Stored only on the phone. Export a backup file any time, or turn on the **weekly automatic
  backup** to a folder you pick (the newest four are kept).
- English, French and Arabic (right to left), light and dark themes.

<div align="center">
<img src="docs/readme/home.png" width="19%" alt="Home: left to pay and the calendar">
<img src="docs/readme/upcoming.png" width="19%" alt="Upcoming payments and totals">
<img src="docs/readme/all.png" width="19%" alt="All subscriptions with a price rise badge">
<img src="docs/readme/stats.png" width="19%" alt="Stats by month and category">
<img src="docs/readme/spent.png" width="19%" alt="Total spent and price history">
</div>

## Install

maDues isn't on Google Play; you install the APK from this repo. Needs **Android 8.0 or newer**.

1. On your phone, open the [latest release](https://github.com/imadlourd/madues/releases/latest) and
   tap **maDues.apk**.
2. If the browser warns that the file might be harmful, tap **Download anyway**.
3. Open the file. Android asks to allow installs from your browser or Files app: tap **Settings**,
   turn on **Allow from this source**, and go back.
4. Tap **Install**. If Play Protect says the developer is unknown, tap **More details → Install
   anyway**.
5. Open maDues and allow notifications so the reminders can reach you.

**Updating:** install the newer `maDues.apk` over the old one and your data is kept. Don't uninstall
first, that deletes your subscriptions. Export a backup before big changes (Settings → Backup).

## Privacy

There's no account and no server. Your subscriptions never leave the phone unless you export a
backup yourself. The app makes two kinds of requests, neither with anything about you in it:

- **Logos**: fetched by the service's web address through Google's public favicon service.
- **Exchange rates**: once a day from the free [currency-api](https://github.com/fawazahmed0/exchange-api),
  only if you keep automatic rates on.

## Build from source

You need [bun](https://bun.sh), Node 22+, and the Android SDK with a phone (USB debugging on) or an
emulator.

```bash
git clone https://github.com/imadlourd/madues.git
cd madues
bun install
bun run prebuild:android   # generates android/
bunx expo run:android      # builds the dev app and installs it
```

After the first build, `bunx expo start --dev-client` reloads code changes on the phone.
Tests: `bun test`.

**Release APK**

```bash
bun run prebuild:android
cd android && ./gradlew app:assembleRelease
```

Release builds are signed with the key named in `~/.gradle/gradle.properties` (`MADUES_UPLOAD_STORE_FILE`,
`MADUES_UPLOAD_KEY_ALIAS`, `MADUES_UPLOAD_STORE_PASSWORD`, `MADUES_UPLOAD_KEY_PASSWORD`). Without them they
fall back to the debug key, which is fine for testing but not for sharing.

The file lands in `android/app/build/outputs/apk/release/`. Attach it to a GitHub release as
**`maDues.apk`**: the website and the Download button link to `releases/latest/download/maDues.apk`.

## How it's built

maDues is an [Expo](https://expo.dev) (React Native) app.

| Part                          | Library                                  |
| ----------------------------- | ---------------------------------------- |
| Navigation                    | expo-router                              |
| Styling and themes            | react-native-unistyles                   |
| State, saved on the phone     | Legend State + MMKV                      |
| Exchange rates                | TanStack Query                           |
| Lists                         | Legend List                              |
| Native controls               | @expo/ui (Jetpack Compose)               |
| Widgets                       | expo-widgets (Glance)                    |
| Reminders and background work | expo-notifications, expo-background-task |

```
src/
  app/          screens (expo-router routes)
  components/   one folder per screen; ui/ holds shared pieces
  modules/      billing maths, backup, widgets, services catalog, i18n (en, fr, ar)
  stores/       saved state: subscriptions and settings
  api/          exchange-rate requests
app.config.ts   app config and native plugins (widget backgrounds)
patches/        a small Metro fix, applied on install
```

## Feedback

Found a bug or want a feature? [Open an issue](https://github.com/imadlourd/madues/issues).
