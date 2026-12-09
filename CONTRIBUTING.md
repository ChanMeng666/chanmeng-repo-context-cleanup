# Contributing to chanmeng-repo-context-cleanup

Thank you for your interest in contributing! This guide explains how to get involved.

## How to Contribute

### Reporting Bugs

If you find a bug, please [open an issue](https://github.com/ChanMeng666/chanmeng-repo-context-cleanup/issues/new/choose) with:

- Steps to reproduce the problem
- Expected vs. actual behavior (screenshots or logs help)
- Your environment (OS, and relevant runtime/version)

### Suggesting Features

Have an idea? [Open a feature request](https://github.com/ChanMeng666/chanmeng-repo-context-cleanup/issues/new/choose) describing the problem you want to solve and your proposed solution.

### Submitting Changes

1. **Fork** the repository and **clone** your fork:
   ```bash
   git clone https://github.com/<your-username>/chanmeng-repo-context-cleanup.git
   cd chanmeng-repo-context-cleanup
   ```
2. **Create a branch** for your changes:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes** and verify them locally (see Development Setup below).
4. **Commit** with a clear message following [Conventional Commits](https://www.conventionalcommits.org/):
   ```bash
   git commit -m "feat: short description of your change"
   ```
5. **Push** and open a Pull Request against the `main` branch.

## Development Setup

The skill is plain Markdown plus three small read-only scripts. The only tooling is a zero-dependency
Node.js (18+) validator:

```bash
node scripts/validate.mjs
```

Link your working copy into Claude Code to try changes live:

```bash
ln -s "$(pwd)/skills/chanmeng-repo-context-cleanup" ~/.claude/skills/chanmeng-repo-context-cleanup
```

### What makes a good contribution

- **Field lessons.** A cleanup that went wrong or grew back, and the guard or rule that would have
  stopped it. Explain the symptom, the cause and the fix. Anonymize projects.
- **New guards.** A guard shape for a regression the catalogue does not cover yet, with its pitfalls.
- **Script fixes.** The scripts must stay read-only, dependency-free and portable (Git Bash, macOS
  bash 3.2, Linux). Include the repo shape that broke them.
- **Other agents.** Notes on where Codex, Cursor, Gemini CLI or others keep instructions and memory.

## Code of Conduct

By participating, you agree to abide by our [Code of Conduct](CODE_OF_CONDUCT.md). For questions or
support, see [SUPPORT.md](SUPPORT.md). For security issues, see [SECURITY.md](SECURITY.md).
