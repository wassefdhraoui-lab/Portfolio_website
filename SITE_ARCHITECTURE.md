# Wassef's Portfolio — architecture

## Routes

- `/`: server-rendered introduction, category groups, about, and contact with a client motion boundary.
- `/work/[slug]`: shared page for published entries, including images, explanations, and four required links.
- `/sitemap.xml`, `/robots.txt`: real-domain metadata when SITE_URL is set.
- `/opengraph-image`: generated social preview using the central portfolio identity.
- Unknown and unpublished project slugs return 404.

## Content flow

`src/data/projects.json` → `parseProjects` in `src/lib/project-content.ts` → `src/data/projects.ts` → homepage, project routes, and sitemap.

The validator rejects duplicate/unsafe slugs, unknown categories/statuses, invalid dates, missing required publication fields, malformed images, and unsafe URLs. Drafts may be incomplete and are omitted from returned content. The server-side loader checks that published image files exist under `public/projects/<slug>/`. No draft object is passed to a client component.

Published projects are ordered by descending publication date, with slug as a stable tie-breaker. Categories are defined in `src/data/categories.ts`. Every published entry appears in its category; there is no separate featured flag. Future dates do not schedule publishing.

Images and one JSON entry are all that is needed for a new project. Rebuild and redeploy to publish changes. The README provides the authoring contract.

## Presentation

`PortfolioPage` and `WorkShowcase` compose the homepage. `PortfolioShell` adds motion without owning project data. The shared project route uses server rendering, next/image, individual metadata, and next-project navigation.

Identity, copy, contact details, and optional social links are centralized in `src/data/site.ts`. Styles retain the original tokens. No UI framework, database, authentication, review storage, or new runtime dependency was introduced.

## Verification boundary

The real collection is empty. Browser tests cover it through the production build and exercise published content through an isolated local fixture app created by `scripts/fixture-server.mjs`. Synthetic fixtures are under tests, never production data. See QA_REPORT.md for actual results.
