# Email Studio

This folder is an email marketing studio. We use it to plan and write email campaigns for a small business.

## Folders

- `brand/` — our brand voice and style rules.
- `leads/` — practice lists of people (made up, never real).
- `campaigns/` — one folder per campaign: the plan and its emails.
- `notes/` — research, decisions and working notes.

## Rules

- Write in plain English.
- Never send email to real people. Practice sends go only to @example.com and @resend.dev, and Mailroom's guard decides: `.claude/hooks/send-guard.mjs` passes every send to `mailroom guard`.
- Fixed rules are checked by Mailroom. Claude handles the judgment. Every email saved under `campaigns/**/emails/` is checked by `mailroom check` (hook `.claude/hooks/mailroom-check.mjs`); if it reports problems, stop and ask me instead of working around it.
- Ask me before deleting anything.

## Brand voice

@brand/voice.md
