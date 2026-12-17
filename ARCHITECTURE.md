# Bluewhale Architecture

This document maps the Bluewhale monorepo: how `spec/` drives every SDK, how the conformance runner enforces cross-language parity, and where each package's boundaries lie.

## Repository Map

```mermaid
graph TD
    SPEC["spec/ (contracts, vectors, schemas)"]

    subgraph Packages
        CORE_TS["packages/core-ts"]
        CORE_GO["packages/core-go"]
        CORE_DART["packages/core-dart"]
        UI["packages/bluewhale (React UI)"]
    end

    subgraph Scripts
        CONFORMANCE["scripts/conformance/"]
        DIFF_FUZZ["scripts/differential-fuzz.js"]
    end

    subgraph Examples
        EX_TS["examples/* (React, TS)"]
        EX_GO["examples/* (Go)"]
        EX_DART["examples/* (Flutter)"]
        EX_DJANGO["examples/* (Django)"]
        EX_RUST["examples/prism-core (Rust)"]
        EX_FUZZ["examples/rust-address-fuzzer (Rust)"]
    end

    SPEC --> CORE_TS
    SPEC --> CORE_GO
    SPEC --> CORE_DART
    SPEC --> CONFORMANCE
    SPEC --> DIFF_FUZZ

    CORE_TS --> UI
    CORE_TS --> EX_TS
    CORE_GO --> EX_GO
    CORE_DART --> EX_DART
    CORE_TS --> EX_DJANGO

    CONFORMANCE --> CORE_TS
    CONFORMANCE --> CORE_GO
    CONFORMANCE --> CORE_DART
    DIFF_FUZZ --> CORE_TS
    DIFF_FUZZ --> CORE_GO
    DIFF_FUZZ --> CORE_DART

    EX_RUST --> SPEC
    EX_FUZZ --> SPEC
```

## Packages

| Package | Language | Role |
| --- | --- | --- |
| `packages/core-ts` | TypeScript | Reference SDK for address parsing, routing, and checksum validation. |
| `packages/core-go` | Go | Go SDK implementing the same spec contracts. |
| `packages/core-dart` | Dart | Dart SDK implementing the same spec contracts. |
| `packages/bluewhale` | React | UI consuming `core-ts` for interactive address inspection. |
| `spec/` | JSON / Schema | Source of truth: vectors, schemas, and canonical contracts. |

## Spec Contracts

`spec/` is the single source of truth. It contains the test vectors (`spec/vectors.json`), JSON schemas, and canonical output definitions. Every SDK must pass the same vectors, and `pnpm spec:validate` checks the vectors against the schema.

## Conformance Runner & Parity

- `scripts/conformance/` runs the shared vectors against each SDK to verify cross-language parity.
- `scripts/differential-fuzz.js` generates randomized inputs and compares SDK outputs to catch divergence.
- `Dockerfile.conformance` provides a reproducible environment for running the conformance suite in CI.

## Example Applications

Examples demonstrate each SDK in its native ecosystem:

- **TypeScript / React** — browser and Node usage of `core-ts`.
- **Go** — server-side usage of `core-go`.
- **Flutter** — mobile usage of `core-dart`.
- **Django** — Python integration example.
- **Rust** — `prism-core` and `rust-address-fuzzer` for independent parsing and fuzzing against `spec/`.

## Invariants

- **Zero-throw routing policy** — routing functions return structured results rather than throwing on malformed input.
- **64-bit uint64 string wire format** — 64-bit identifiers are serialized as strings to avoid precision loss in JSON/JS.
- **Zero-dependency core packages** — `core-ts`, `core-go`, and `core-dart` must not add runtime dependencies.
- **Constant-time checksums** — checksum comparisons use constant-time equality to avoid timing side channels.
