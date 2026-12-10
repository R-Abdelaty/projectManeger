// Sets the app version everywhere it lives: node scripts/set-version.mjs 0.1.1
import { readFileSync, writeFileSync } from "node:fs";

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version ?? "")) {
  console.error("Give a version like 0.1.1");
  process.exit(1);
}

const json = (file, edit) => {
  const data = JSON.parse(readFileSync(file, "utf8").replace(/^﻿/, ""));
  edit(data);
  writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
};
json("package.json", (d) => { d.version = version; });
json("src-tauri/tauri.conf.json", (d) => { d.version = version; });

const cargo = "src-tauri/Cargo.toml";
writeFileSync(cargo, readFileSync(cargo, "utf8").replace(/^version = ".*"$/m, `version = "${version}"`));

console.log(`Version set to ${version}`);
