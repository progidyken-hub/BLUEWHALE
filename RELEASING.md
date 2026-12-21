# Releasing

This repository publishes to multiple registries (npm, pub.dev, and Go module tags) and keeps a shared spec version in `spec/version.json`. Use this checklist to keep every artifact in sync.

## Version sources of truth

Before cutting a release, these files must agree on the spec version:

- `spec/version.json` — canonical spec version
- `packages/spec/package.json` — `spec_version` / package version
- `packages/core-ts/package.json` — TypeScript runtime version
- `packages/core-dart/pubspec.yaml` — `spec_version` field
- Go module tags (`packages/core-go` / `go.mod` module path) — tag must match the released version

## Pre-release verification

Run the preflight check before tagging or publishing:

```bash
node scripts/release.js --verify
```

The `--verify` mode is a dry run: it performs **zero writes, tags, or registry publishes**. It checks:

1. **Clean git tree** — no uncommitted or untracked changes.
2. **Spec version alignment** — `spec/version.json` matches `packages/spec/package.json`, `packages/core-ts/package.json`, and `packages/core-dart/pubspec.yaml` (`spec_version`).
3. **Go tag alignment** — the Go module tag matches the released version.
4. **CHANGELOG entries** — `CHANGELOG.md` has an entry for the version being released.
5. **Dual-package types** — `attw` (Are The Types Wrong) passes for the npm packages.
6. **Dart publish dry run** — `dart pub publish --dry-run` succeeds for `packages/core-dart`.
7. **Go vet** — `go vet ./...` passes for the Go module.

If any check fails, the script exits non-zero and prints an actionable remediation message (for example, which file drifted from `spec/version.json`). Fix the reported mismatch and re-run `--verify` until it passes.

## Changesets

Changesets under `.changeset/` describe pending changes (e.g. `address-predicates.md`, `core-ts-runtimes-crc16.md`). Before releasing:

1. Ensure every pending change has a changeset with the correct bump level.
2. Run the Changesets version step to consume changesets and update package versions and changelogs.
3. Confirm `spec/version.json` and the Dart `spec_version` were updated to match.

## Release procedure

1. **Verify** — `node scripts/release.js --verify` passes with a clean tree.
2. **npm** — publish the TypeScript packages via the `release` / `publish` workflows (or `scripts/release.js`). Confirm `attw` passes for dual-package types.
3. **pub.dev** — publish `packages/core-dart` via the `publish-dart` workflow after `dart pub publish --dry-run` succeeds.
4. **Go module tags** — push the version tag for the Go module so consumers can resolve it.
5. **Confirm** — verify each registry shows the new version and that `spec/version.json` matches the published artifacts.

## Rollback / drift

If a registry drifts (for example, `packages/core-dart/pubspec.yaml` still reports an older `spec_version`), do not publish further artifacts until `node scripts/release.js --verify` reports alignment across all version sources.
