# Contributing

Thanks for helping harden Clipeus.

## Principles

1. Keep the product simple — one problem, done well
2. Prefer polish over new surfaces
3. Every detection must be explainable
4. No LLMs / ML for detection

## Development

```bash
npm install
npm run dev
npm run lint
npm run format
```

## Adding a detection rule

1. Create `rules/<name>.json`
2. Follow the existing schema (`id`, `category`, `name`, `weight`, `patterns`)
3. Use precise regex with a clear `reason`
4. Add a sample under `samples/requests/` if useful
5. Verify in `/playground`

If you introduce a new category slug, also add it to `DetectionCategory` in `src/types/scan.ts`.

## Pull requests

- Keep diffs focused
- Describe the *why*
- Include before/after scan examples when changing scoring or rules

## Code style

- TypeScript strict
- Small modules, meaningful names
- Comments only when they clarify non-obvious intent
- Match existing formatting (Prettier)
