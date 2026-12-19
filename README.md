# Design Thinking Academy

A searchable bank of design thinking workshop activities for product managers, engineers and founders.

Built with [Astro](https://astro.build) and React, deployed to GitHub Pages.

## Run it

```sh
npm install
npm run dev      # http://localhost:4321/design-thinking/
npm run build    # type-checks, validates every activity, builds to dist/
```

## Add an activity

1. Copy a file in `src/content/activities/` and rename it. The file name becomes the URL.
2. Fill in the frontmatter. Allowed tag values are in [`src/lib/taxonomy.ts`](src/lib/taxonomy.ts) and explained in [`docs/taxonomy.md`](docs/taxonomy.md).
3. Write `## Why it works` below the frontmatter.

The build fails with a clear message if a tag is misspelled or a required field is missing.

## Where things are

| Path | What it holds |
|---|---|
| `src/content/activities/` | One Markdown file per activity |
| `src/content.config.ts` | The schema every activity is checked against |
| `src/lib/taxonomy.ts` | Filter fields, labels, colors |
| `src/lib/activities.ts` | Ways, inheritance, and the filter matching rules |
| `src/lib/icons.ts` | The 7×7 purpose icons |
| `src/components/Bank.tsx` | Search and filters (React) |
| `src/components/WaysView.tsx` | The standard way / variations switcher on activity pages (React) |
| `src/pages/` | Home, bank, activity, about, help |
| `public/logo.svg` | The logo, used in the header and as the browser tab icon |

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`. One-time setup: in the repo's **Settings → Pages**, set **Source** to **GitHub Actions**.
