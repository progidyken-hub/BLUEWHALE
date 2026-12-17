# Storybook Setup

`packages/bluewhale` uses **Storybook** as its single component workshop and test runner.

## Running Storybook

```bash
pnpm storybook
```

## Building and testing stories

```bash
pnpm build-storybook
pnpm test-storybook
```

CI runs `build-storybook` and `test-storybook` via `.github/workflows/ci-storybook.yml`, with `@storybook/addon-a11y` accessibility checks enabled.

## Stories location

All stories live under `src/stories/`. The canonical `AddressInput` stories are in `src/stories/AddressInput.stories.tsx` and cover:

- default and filled states
- dark mode
- i18n / localized labels
- invalid checksum validation
- M-address + memo conflict
- `TruncatedAddress` rendering

## Ladle removed

The previous Ladle setup (`.ladle/`, `src/AddressInput.stories.tsx`, and the `@ladle/react` dependency) has been removed to avoid duplicate, drifting story files. Use Storybook for all component development and testing.
