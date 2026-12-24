Frozen until GoatCounter has 2 weeks of data: no features; only measurement, truth fixes and SEO. Call source: `~/Everything/dev/products/extras/decision.md` (November bet, default A).

# Agent notes

- Run `scripts/check.sh` before finishing (typecheck, stray files, unsafe HTML, data validate, tests, build). `--fast` = typecheck, stray files, unsafe HTML only; it is the pre-commit hook (`.githooks`, enabled locally via `git config core.hooksPath .githooks`).
- No Python code (`npm run preview` is `scripts/preview.mjs`, Node built-ins only, so it needs no extra package). Node 22 (matches CI). Stack is Next 16 static export to `out/`; no ESLint, `tsc` is the lint.
- `typecheck` and `build` regenerate `src/data/generated` and `public/data/bikes` (gitignored) from `src/data`; edit the source, not the generated files.
- `deploy.yml` gates (validate, tsc, tests, build, then `npm run og:bn`) are the deploy contract; `check.yml` is the separate full check. `og:bn` renders Bangla share cards into `out/bn/` with tools/qa's Playwright driving the installed Google Chrome (`npm ci --prefix tools/qa`; no Playwright browser download, CI uses the Chrome on ubuntu-latest); it is not in `check.sh`, so locally `/bn/` og:image links 404 until you run it.
- Real-browser QA is not in `check.sh`; CI runs `tools/qa/qa.mjs` (light) on every PR (`qa.yml`, screenshots as the `qa-shots` artifact on failure). When changing UI or layout, read `tools/qa/README.md` (own `package.json`, screenshots in gitignored `tools/qa/shots/`).
- Price freshness: read `scripts/price-audit.mjs` (`npm run audit:prices`) when touching bike prices; sources in `SOURCES.md`.
- Launch context and open gaps: `judge.md`, `docs/Todo_agent.md`.
- Review rules: `CODING_STANDARDS.md`.
