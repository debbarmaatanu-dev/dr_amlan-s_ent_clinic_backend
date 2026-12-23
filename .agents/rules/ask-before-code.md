---
trigger: always_on
description: Ask and summarize live-site breakage risk before writing code, in every IDE mode
---

# Rule: Ask Before Code

Applies only to [dr_amlan-s_ent_clinic_backend](https://github.com/debbarmaatanu-dev/dr_amlan-s_ent_clinic_backend). Do not treat a parent directory as this repository.

Plan and spec modes are named differently per IDE (Claude Code plan, Codex plan, Cursor Plan, Kiro spec). Not being in that mode does not mean start editing.

- When the developer is asking, researching, or has not said to change code, research and ask questions. Do not write or apply code.
- Before the first code change, summarize the risk of breaking existing live behavior, including the danger zones in `AGENTS.md`.
- Ask which risks are intentional and acceptable, then wait.
- If the same request already says to proceed and names those risks, stay inside them.
