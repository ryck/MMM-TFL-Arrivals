# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.6.1] - 2026-12-11

### Fixed

- A stray `%` in the request URL (e.g. a mistyped secret) could throw outside the error handling and crash MagicMirror².
- An empty or POSIX-style `locale` (e.g. `""`, `"en_GB"`) made the timestamp throw and left the module stuck loading; it now falls back to `language`.

## [1.6.0] - 2026-12-11

### Changed

- `app_id` is gone (TfL no longer uses it) and `app_key` is optional: the API works without a key, a key only raises the rate limit ([#5](https://github.com/ryck/MMM-TFL-Arrivals/issues/5)).
- Your configured `header` is now used; the stop name is only shown when no `header` is set.
- Replaced the core-provided `moment` with the built-in `Intl` date formatting.
- README screenshots updated.
- README: Update section, "Find your StopPoint id" and "Keep your key secret" sections, corrected option types and links, MagicMirror² branding.
- `package.json`: `type`, removed the empty `dependencies` field; `package-lock.json` is now committed.

### Added

- [Lucide](https://lucide.dev) icons (bundled, no Font Awesome needed) for every TfL mode: bus, tube, tram, DLR, Overground, Elizabeth line, National Rail, river bus and cable car. Previously only bus and tube had an icon.
- Support for MagicMirror² secrets: `app_key: "${SECRET_TFL_APP_KEY}"` with the key in `config/config.env` (MagicMirror² 2.35.0+).
- ESLint setup (`node --run lint`), CHANGELOG and CODE_OF_CONDUCT.

### Fixed

- Errors are shown instead of "No data returned": invalid key, unknown stop, missing secret and network errors each get a clear message, and an empty list shows "No arrivals at the moment".
- The first load no longer fetches twice, and `initialLoadDelay` now works.
- The fade now spreads over the rows shown (`limit`) instead of every arrival returned.
- The setup messages no longer print `undefined`.
- Styles are scoped to the module, so other modules' `.late` / `.due` rules no longer change its colors (and its rules don't leak out).
- The API key is no longer logged; with `debug: true` the request URL is logged with the key redacted.

## [1.5.0] - 2025-11-21

### Changed

- Modernized JavaScript syntax and replaced axios with native `fetch`.

[1.6.1]: https://github.com/ryck/MMM-TFL-Arrivals/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/ryck/MMM-TFL-Arrivals/compare/ac04fe9...v1.6.0
[1.5.0]: https://github.com/ryck/MMM-TFL-Arrivals/commit/f5ecfa4
