# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-12-09

### Changed
- Renamed from `repo-context-cleanup` to `chanmeng-repo-context-cleanup` (repo, plugin, marketplace
  and skill). GitHub redirects the old repo URL; reinstall the plugin under the new name.

### Added
- Community files (code of conduct, contributing, governance, security, support), issue and PR
  templates, plugin icon, `scripts/validate.mjs` and a CI workflow that validates the skill and plugin.
- `references/safety.md`: git locks, orphaned worktree folders and stale-lock recovery.

## [0.1.0] - 2026-12-09

### Added
- First release: the seven-phase cleanup workflow (`SKILL.md`), references (audit, guards,
  execution, memory, safety), read-only scripts (`inventory.sh`, `history-scan.mjs`,
  `stale-local.sh`) and templates (plan, executor brief, record).
