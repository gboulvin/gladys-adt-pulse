# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- An ADT Pulse server that never answers no longer blocks the integration for up to five minutes: every request now gives up after 15 seconds.

## [1.1.0] - 2026-12-02

### Added

- ADT Pulse cloud client (sign in, read the alarm state and sensors, arm / disarm).
- Devices: the ADT alarm (mode feature, readable and writable) and one read-only device per sensor.
- Scene triggers (alarm mode changed, alarm triggered, sensor state changed), scene actions (set the alarm mode, refresh the status) and the Alarm dashboard widget.
- Descriptions and texts in English, French, German and Spanish; the integration is declared for the US and Canada (`countries`), cloud transport only.

### Changed

- SDK checked: `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Fixed

- Manifest: the username field now uses the `string` type (`text` is rejected by the store).

### Removed

- The template's demo devices, weather driver, demo scene entries and demo widget.

[Unreleased]: https://github.com/gboulvin/gladys-adt-pulse/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-adt-pulse/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-adt-pulse/releases/tag/v1.1.0
