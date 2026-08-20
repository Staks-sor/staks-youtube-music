# Changelog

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
