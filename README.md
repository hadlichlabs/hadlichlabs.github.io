# hadlichlabs.ai

Website for Hadlich Labs, hosted on GitHub Pages.

## Structure

- data/site.json: site copy, focus areas, and links
- src/: stylesheet and brand assets
- scripts/build.mjs: static HTML generator
- scripts/preview.mjs: local preview server

## Commands

```bash
npm run build
npm test
npm run preview
```

Pushing to main runs the GitHub Actions workflow, builds dist, runs checks, and deploys to GitHub Pages.
