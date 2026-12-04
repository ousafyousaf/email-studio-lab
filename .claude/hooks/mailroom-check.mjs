#!/usr/bin/env node
// PostToolUse hook for Write and Edit: when the file is an email under campaigns/,
// run `mailroom check` on it. Problems go to stderr with exit 2, so Claude sees them.

import { spawnSync } from "node:child_process";

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (d) => (raw += d));
process.stdin.on("end", () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0); // nothing we can read: not our business
  }
  const file = String(input?.tool_input?.file_path ?? "");
  const path = file.replaceAll("\\", "/");

  // This line decides a file is an email: a .md file inside an emails/ folder under campaigns/.
  const isEmail = /(^|\/)campaigns\/.*\/emails\/[^/]+\.md$/.test(path);
  if (!isEmail) process.exit(0);

  const result = spawnSync("mailroom", ["check", file], { encoding: "utf8" });
  if (result.error) {
    process.stderr.write(`Mailroom is not installed, so ${file} was not checked. Install it: uv tool install git+https://github.com/ousafyousaf/mailroom@v1.1\n`);
    process.exit(2);
  }
  if (result.status === 0) process.exit(0);
  process.stderr.write(`Mailroom found problems in ${file}:\n${result.stdout}${result.stderr}`);
  process.exit(2);
});
