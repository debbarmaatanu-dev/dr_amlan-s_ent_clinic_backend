---
name: dependency-upgrade
description: >-
  Research, apply, or review dependency changes in this clinic backend repository,
  including compatibility, lockfile, install-script, and Vercel deploy
  concerns. Use for package additions, removals, and version upgrades.
---

# Dependency Upgrade

Follow `AGENTS.md`. Never add, remove, upgrade, downgrade, pin, replace, or override a dependency without explicit approval for that exact package change. Do not broaden an approved change into a general upgrade campaign.

## Research and decision

1. Inspect the installed versions, the package manager (npm), `package-lock.json`, `overrides`, `trustedDependencies`, and the `lavamoat` allow-scripts list in `package.json`.
2. For version-sensitive claims, use primary sources: official docs, release notes, or the package repository.
3. Distinguish direct, peer, and transitive packages.
4. Check whether the package runs install scripts. New install scripts must be reviewed and added to the allow-scripts config only with approval.
5. Consider the Vercel build: Node version, build command, and serverless bundle size.
6. Apply the pre-edit risk gate before any change.

## Change and verification

- Use npm only. Never mix package managers or create a second lockfile.
- Keep dependency and lockfile changes attributable to the requested change.
- Change application code only for a demonstrated compatibility need.
- Run the full gate (`npm run lint && npx tsc --noEmit && npm test`) and report results. Mention any audit warnings.
- Report what still needs checking on a Vercel preview deploy.

Never silence an audit warning, add an override, or accept a peer conflict without reporting the tradeoff.
