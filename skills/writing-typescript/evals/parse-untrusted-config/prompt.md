---
tags: [skill-creator]
max_turns: 20
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

In config.ts, write a TypeScript function that takes the raw text of a config file (JSON) and returns a typed Config with `host: string`, `port: number` and `mode` which is either "development" or "production". Bad input is expected (users hand-edit this file), so handle it well and make the failure easy for the caller to act on.
