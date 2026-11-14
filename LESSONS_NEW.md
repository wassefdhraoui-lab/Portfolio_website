# Lessons log

## 2026-11-14 | portfolio | Isolated browser fixtures on Windows
- Problem: the fixture app's Webpack development watcher scanned Windows system files and the browser run experienced severe delays and timeouts.
- Cause: the isolated checkout shared node_modules through a junction; the watcher reported filesystem-root scans. The exact upstream watcher cause was not established.
- Fix: replace the development watcher with an isolated production build and server; set Turbopack's root to include the shared dependency target. All 15 Playwright tests passed together after this change.
- Rule: keep synthetic content out of the real app, and prefer a prebuilt isolated fixture server for deterministic browser tests. Ensure shared dependencies are inside the bundler's configured root.
- Context: scripts/fixture-server.mjs, playwright.config.ts; production project data was never replaced.
