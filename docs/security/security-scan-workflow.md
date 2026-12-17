# Automated Security Scan Workflow (`.github/workflows/security-scan.yml`)

The `.github/workflows/security-scan.yml` workflow enforces automated supply-chain and static security verification across all Bluewhale workspace packages:

1. **TypeScript / npm (`audit-npm`)**: Runs `pnpm audit --audit-level=high` across `@redishfish/bluewhale-core` and `@redishfish/bluewhale`.
2. **Go (`audit-go`)**: Runs `govulncheck ./...` inside `packages/core-go`.
3. **Rust (`audit-rust-prism` & `audit-rust-fuzzer`)**: Runs `cargo audit` on `examples/prism-core` and `examples/rust-address-fuzzer`.
4. **Cross-Language Error & Warning Parity (`#240`, `#241`, `#242`, `#243`)**:
   - Ensures identical warning code enum serialization across TypeScript, Go, and Dart (`#242`).
   - Harmonizes base32 StrKey error message formatting (`#243`) and accessible `aria-invalid` error state styling in `AddressInput` (`#240`, `#241`).

## Custom Semgrep Rules (`.semgrep.yml`)

`.semgrep.yml` defines Bluewhale-specific security rules that are validated with `semgrep --test .semgrep.yml` (positive `ruleid:` and negative `ok:` annotations) and executed by `.github/workflows/semgrep.yml`:

- **Unsafe numeric casts on Stellar identifiers (TypeScript)**: Flags `Number(...)` and `parseInt(...)` applied to `routingId`, `muxedId`, or `memoId` identifiers, which can silently truncate 64-bit values. Use `BigInt` or string handling instead.
- **Unvalidated SEP-0029 URL formatting (Go)**: Flags `fmt.Sprintf("https://%s/...", ...)` in `sep0029` code paths where the host is interpolated without prior domain validation, preventing SSRF regressions.
- **Unsafe HTML injection (React / `packages/bluewhale`)**: Flags `dangerouslySetInnerHTML` and direct `innerHTML` assignments in UI code to prevent XSS and secret-seed reflection into rendered markup.
- **HTTP clients without timeout/SSRF transport (Go, `packages/core-go/sep0029`)**: Flags `http.Client{}` literals that omit a timeout or a hardened SSRF-safe transport.
