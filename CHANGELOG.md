# Changelog

All notable changes to this project will be documented in this file.

## [0.2.4] - 2026-09-24

### Fixed
- Improved listbox keyboard navigation and item selection handling.
- Enhanced trigger label resolution for custom and async option values.

## [0.2.3] - 2026-08-03

### Added

- `onBlur` prop on trigger for react-hook-form integration
- `fieldError` / `fieldErrorText` for field-level validation (distinct from async fetch errors)
- `label` and `required` props with label styling
- Trigger `aria-invalid`, `aria-required`, and error border (`apna-select-trigger--error`)

## [0.2.2] - 2026-08-01

### Fixed

- `DismissableLayerBranch` on portaled popover — works inside Radix Dialog / ApnaModal
- `pointer-events: auto` on popover for Dialog body scroll-lock compatibility
- `@radix-ui/react-dismissable-layer` added as explicit dependency

## [0.2.1] - 2026-08-01

### Fixed

- Popover z-index uses `--apna-overlay-nested-z-popover` for ApnaModal compatibility

## [0.2.0] - 2026-07-31

### Added

- `clearable` prop with clear button
- `multipleDisplay="badges"` for chip-style multi-select
- Option groups via `group` field on options
- `resolveLabel` for controlled server-search values
- `minSearchText` for async server search prompt state
- Selected label cache for async server search
- Keyboard, scroll, and async UX fixes

## [0.1.0] - 2026-07-30

### Added

- Initial release
- Single/multi select with search
- Async API loading (`url`, `loadOptions`, `useApnaSelectOptions`)
- CSS variables for theming
- Customizable via `className`, `classNames`, and CSS variables
- Keyboard navigation and accessibility improvements
