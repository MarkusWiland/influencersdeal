# File structure notes

## Component organization

- `src/components/forms/` contains shared form inputs and buttons (e.g. loading button, password input).
- `src/components/layout/` contains layout-level UI like the mode toggle.
- `src/components/user/` contains user-focused UI such as avatar and dropdown.
- Dashboard-only components live under `src/app/(main)/dashboard/_components/`.

## Cleanup

The following unused components were removed during cleanup:

- `src/components/dropzone.tsx`
- `src/components/pricing-modal.tsx`
- `src/components/status-badge.tsx`
