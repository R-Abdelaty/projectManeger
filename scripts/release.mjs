// Ships an update: npm run release 0.1.1
// Sets the version, commits it, tags v0.1.1 and pushes. GitHub then builds both apps
// (.github/workflows/release.yml) and the installed apps offer the update.
import { execSync } from "node:child_process";

const version = process.argv[2];
const run = (cmd) => execSync(cmd, { stdio: "inherit" });

if (execSync("git status --porcelain").toString().trim()) {
  console.error("Commit or stash your changes first, so the release contains exactly what you mean.");
  process.exit(1);
}
run(`node scripts/set-version.mjs ${version}`);
run("npm install --package-lock-only --ignore-scripts --no-audit --no-fund");
run(`git add package.json package-lock.json src-tauri/tauri.conf.json src-tauri/Cargo.toml src-tauri/Cargo.lock`);
run(`git commit -m "Release v${version}"`);
run(`git tag v${version}`);
run("git push");
run(`git push origin v${version}`);
console.log(`\nv${version} is on its way: https://github.com/R-Abdelaty/projectManeger/actions`);
