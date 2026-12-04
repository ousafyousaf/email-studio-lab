#!/usr/bin/env node
// PreToolUse send guard for the Resend MCP server.
// Tools that reach whole lists are always blocked here.
// For everything else, Mailroom's guard decides (one tested copy of the recipient rule:
// only @example.com and @resend.dev). Exit 0 = allow, exit 2 = block (reason on stderr). Fails closed.

import { spawnSync } from "node:child_process";

const ALWAYS_BLOCK = new Set([
  "send-broadcast",
  "create-automation",
  "send-inbox-draft",
  "send-new-inbox-email",
]);

function block(reason) {
  process.stderr.write(`Send guard blocked this: ${reason}\n`);
  process.exit(2);
}

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (d) => (raw += d));
process.stdin.on("end", () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    block("could not read the tool call (invalid JSON), so it is blocked to be safe.");
  }
  const toolName = String(input?.tool_name ?? "");
  const tool = toolName.startsWith("mcp__resend__") ? toolName.slice("mcp__resend__".length) : toolName;

  if (ALWAYS_BLOCK.has(tool)) {
    block(`${tool} can reach whole lists of people, so it is never allowed from this studio.`);
  }

  // Pass the tool call to Mailroom's guard and use its answer.
  const result = spawnSync("mailroom", ["guard"], { input: raw, encoding: "utf8" });
  if (result.error || result.status === null) {
    block("Mailroom is not installed, so recipients cannot be checked. Install it: uv tool install git+https://github.com/ousafyousaf/mailroom@v1.1");
  }
  if (result.status !== 0) block((result.stderr || "Mailroom's guard refused this call.").trim());
  process.exit(0);
});
