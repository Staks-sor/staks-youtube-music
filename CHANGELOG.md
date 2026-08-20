# Changelog

## 0.7.1

- Fixed uninstall when the installer is launched directly from a Steam Workshop subscription.
- Kept subscribed Workshop files under Steam control instead of deleting them locally.

## 0.7.0

- Added a clean, allowlisted Steam Workshop package.
- Added Workshop-aware Bridge autostart without creating a duplicate local mod.
- Added in-game and README setup instructions for Workshop users on macOS and Windows.
- Kept Search, Popular, New Releases and Liked Music as separate real YouTube Music sources.

## 0.6.1

- Liked items are verified against YouTube Music metadata.
- Shorts, podcasts, ordinary videos, and unplayable entries are excluded from every music collection.

## 0.6.0 — public release

- Added automatic installers and uninstallers for macOS and Windows.
- Added safe `app.asar` backup, compatibility checks, and rollback on patch failure.
- Added bridge autostart on both supported operating systems.
- Restricted browser access to the localhost bridge.
- Validated browser names, video IDs, and command body size.
- Fixed the hidden Windows launcher remaining open after Hackhub exits.
- Added installer and bridge HTTP tests.
- Added music-only Popular, New releases, and Liked collections.

## 0.5.3

- Fixed Hackhub CSP access to the localhost bridge.
- Fixed search submission inside the in-game `srcdoc` application.
- Added automatic bridge startup and browser-session authorization.
