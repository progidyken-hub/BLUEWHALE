const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const VERIFY = process.argv.includes("--verify") || process.argv.includes("--dry-run");

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), "utf8"));
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function run(cmd, opts = {}) {
  return execSync(cmd, { cwd: ROOT, stdio: opts.stdio || "pipe", encoding: "utf8" });
}

function verify() {
  const failures = [];
  const fail = (msg, remediation) => {
    failures.push({ msg, remediation });
    console.error(`  ✗ ${msg}`);
    if (remediation) console.error(`    → ${remediation}`);
  };
  const ok = (msg) => console.log(`  ✓ ${msg}`);

  console.log("Running release verification (dry-run, no writes)...");

  // 1. Clean git tree
  console.log("\n[1/7] Checking git working tree...");
  try {
    const status = run("git status --porcelain").trim();
    if (status) {
      fail(
        "Git working tree is not clean.",
        "Commit or stash changes before releasing: git status"
      );
    } else {
      ok("Git working tree is clean.");
    }
  } catch (e) {
    fail("Unable to run git status.", "Ensure git is installed and this is a git repository.");
  }

  // 2. Spec version alignment
  console.log("\n[2/7] Checking spec version alignment...");
  let specVersion = null;
  try {
    specVersion = readJson("spec/version.json").version;
    ok(`spec/version.json version: ${specVersion}`);
  } catch (e) {
    fail("Could not read spec/version.json.", "Ensure spec/version.json exists and is valid JSON.");
  }

  if (specVersion) {
    const checks = [
      { file: "packages/spec/package.json", get: (j) => j.version },
      { file: "packages/core-ts/package.json", get: (j) => j.version },
    ];
    for (const c of checks) {
      try {
        const v = c.get(readJson(c.file));
        if (v !== specVersion) {
          fail(
            `${c.file} version (${v}) does not match spec/version.json (${specVersion}).`,
            `Update ${c.file} "version" to "${specVersion}" (or run changeset version).`
          );
        } else {
          ok(`${c.file} version matches (${v}).`);
        }
      } catch (e) {
        fail(`Could not read ${c.file}.`, `Ensure ${c.file} exists and is valid JSON.`);
      }
    }

    // Dart pubspec spec_version
    try {
      const pubspec = readText("packages/core-dart/pubspec.yaml");
      const m = pubspec.match(/^\s*spec_version:\s*["']?([^"'\s]+)["']?/m);
      if (!m) {
        fail(
          "packages/core-dart/pubspec.yaml is missing spec_version.",
          `Add "spec_version: ${specVersion}" to packages/core-dart/pubspec.yaml.`
        );
      } else if (m[1] !== specVersion) {
        fail(
          `packages/core-dart/pubspec.yaml spec_version (${m[1]}) does not match spec/version.json (${specVersion}).`,
          `Update spec_version in packages/core-dart/pubspec.yaml to "${specVersion}".`
        );
      } else {
        ok(`packages/core-dart/pubspec.yaml spec_version matches (${m[1]}).`);
      }
    } catch (e) {
      fail("Could not read packages/core-dart/pubspec.yaml.", "Ensure the Dart package pubspec exists.");
    }
  }

  // 3. Go tag version alignment
  console.log("\n[3/7] Checking Go module tag alignment...");
  try {
    const tags = run("git tag --list 'go/*' --sort=-v:refname").trim().split("\n").filter(Boolean);
    if (tags.length === 0) {
      console.log("  ℹ No Go module tags found (go/*); skipping tag comparison.");
    } else {
      const latest = tags[0].replace(/^go\//, "").replace(/^v/, "");
      if (specVersion && latest !== specVersion) {
        fail(
          `Latest Go tag (${tags[0]}) does not match spec/version.json (${specVersion}).`,
          `Tag the Go module as go/v${specVersion} after release, or verify the intended version.`
        );
      } else {
        ok(`Latest Go tag (${tags[0]}) aligns with spec version.`);
      }
    }
  } catch (e) {
    fail("Unable to list Go tags.", "Ensure git tags are available locally (git fetch --tags).");
  }

  // 4. CHANGELOG entries
  console.log("\n[4/7] Checking CHANGELOG.md entries...");
  try {
    const changelog = readText("CHANGELOG.md");
    if (specVersion && !changelog.includes(specVersion)) {
      fail(
        `CHANGELOG.md does not contain an entry for version ${specVersion}.`,
        `Add a "## ${specVersion}" section to CHANGELOG.md (or run changeset version).`
      );
    } else {
      ok("CHANGELOG.md contains the current version entry.");
    }
  } catch (e) {
    fail("Could not read CHANGELOG.md.", "Ensure CHANGELOG.md exists at the repository root.");
  }

  // 5. attw dual-package types
  console.log("\n[5/7] Checking dual-package types with attw...");
  try {
    run("npx --no-install attw --pack packages/core-ts", { stdio: "pipe" });
    ok("attw dual-package types check passed.");
  } catch (e) {
    fail(
      "attw dual-package types check failed for packages/core-ts.",
      "Run `npx attw --pack packages/core-ts` locally and fix reported type issues."
    );
  }

  // 6. dart pub publish --dry-run
  console.log("\n[6/7] Running dart pub publish --dry-run...");
  try {
    run("dart pub publish --dry-run", { stdio: "pipe" });
    ok("dart pub publish --dry-run passed.");
  } catch (e) {
    fail(
      "dart pub publish --dry-run failed.",
      "Run `dart pub publish --dry-run` in packages/core-dart and resolve warnings."
    );
  }

  // 7. go vet ./...
  console.log("\n[7/7] Running go vet ./...");
  try {
    run("go vet ./...", { stdio: "pipe" });
    ok("go vet ./... passed.");
  } catch (e) {
    fail(
      "go vet ./... reported issues.",
      "Run `go vet ./...` and fix reported problems before releasing."
    );
  }

  if (failures.length > 0) {
    console.error(`\nRelease verification failed with ${failures.length} issue(s).`);
    process.exit(1);
  }
  console.log("\nRelease verification passed. No writes, tags, or publishes were performed.");
}

if (VERIFY) {
  verify();
} else {
  console.log("Starting coordinated release sequence...");

  try {
    // 1. Validate spec
    console.log("Validating specification...");
    execSync("npm run spec:validate", { stdio: "inherit" });

    // 2. Check synchronization
    console.log("Checking package version synchronization...");
    execSync("npm run spec:sync-check", { stdio: "inherit" });

    // 3. Run all tests
    console.log("Running cross-language test suites...");
    execSync("pnpm -r test", { stdio: "inherit" });

    // 4. Changeset versioning (if in a real changeset flow)
    // console.log('Applying changesets...');
    // execSync('pnpm changeset version', { stdio: 'inherit' });

    console.log("Release sequence completed successfully.");
  } catch (error) {
    console.error("Release sequence failed at some stage.");
    process.exit(1);
  }
}
