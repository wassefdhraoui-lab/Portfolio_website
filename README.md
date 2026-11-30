# Wassef's Portfolio

A personal project portfolio built with Next.js, React, TypeScript, and GSAP. The original paper/ink/lime palette, self-hosted Instrument Sans and IBM Plex Mono, editorial layouts, native scrolling, and pointer interactions are preserved.

Projects are grouped into 2D games, 3D games, websites, tools, services, and AI. Each published project has a detail page with a GitHub link and any available demo, LinkedIn post, and feedback links.

## Run

Use Node.js 20.9+ and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For production, run `npm run build` and `npm run start`.

## Add a project — data and images only

1. Put real WebP/AVIF images in `public/projects/<slug>/`. Use filenames without spaces. Record their actual dimensions and meaningful alt text.
2. Add an object to the array in `src/data/projects.json`. Start with `{"slug":"your-project","status":"draft"}` and fill in the fields below.
3. Supply the GitHub repository URL. Add demo, LinkedIn post, and feedback URLs when available. A GitHub discussion or an existing form can serve as the feedback destination.
4. Set `status` to `published` when the entry is complete and ready. Run lint, typecheck, and build. Incomplete published entries, duplicate slugs, invalid URLs, and missing images fail validation.
5. Preview the page locally, then rebuild and deploy through your hosting workflow. There are no component or routing changes to make for each new project.

The following is a **blank authoring template**, not a project to publish. Replace every empty value with your real content. Use the actual publication date in YYYY-MM-DD format.

```json
{
  "slug": "your-project",
  "status": "draft",
  "title": "",
  "category": "websites",
  "publishedAt": "",
  "summary": "",
  "technologies": [],
  "challenge": "",
  "approach": "",
  "solution": "",
  "coverImage": {
    "src": "/projects/your-project/cover.webp",
    "alt": "",
    "width": 0,
    "height": 0
  },
  "gallery": [],
  "links": {
    "demo": "",
    "github": ""
  }
}
```

- Category IDs: `2d-games`, `3d-games`, `websites`, `tools`, `services`, `ai`. Services is a project category, not a sales offering.
- Status: `draft`, `in-progress`, or `published`. Drafts only need a unique, lowercase, hyphen-separated slug and status; their other fields may be incomplete.
- Published entries require title, category, publication date, summary, challenge, solution, cover image, and a GitHub link.
- `approach` is optional: remove it when unused. `technologies` and `gallery` may be omitted or empty arrays.
- Use `listingTitle` and `listingSubtitle` to customize the project row. Use `sectionTitles` to set the detail headings for `challenge`, `approach`, or `solution`.
- When a `demo` URL is available, `demoLabel` can customize its link text. Set `embedDemo` to `true` for a game that supports framing and should also have an on-demand in-page player.
- Gallery entries use the same image fields as the cover. Optional `caption` adds context; `kind: "mobile"` uses a narrow layout. Omit empty optional text fields.
- Use real positive image dimensions. Build validation checks the metadata shape and that files exist; it does not determine whether the supplied dimensions or claims are factually correct.
- Links must be absolute HTTP(S) URLs without credentials. HTTPS is recommended. You must check that the destinations exist and allow visitors to try/read/respond.
- Projects appear newest first within each category. The date is for ordering, not scheduled publication. Only `status: "published"` makes an entry public.
- Every published entry appears on the homepage, at `/work/<slug>`, and in the sitemap when `SITE_URL` is configured. Drafts and unknown slugs return 404.
- With no published entries, the site shows an honest empty state. Never add invented projects, reviews, statistics, or results.

## Content and design locations

- `src/data/projects.json`: the daily project entries.
- `src/data/projects.ts`: server-side content loader and file-existence checks.
- `src/lib/project-content.ts`: typed publication validation.
- `src/data/categories.ts`: category IDs and labels.
- `src/data/site.ts`: site name, Wassef's existing contact details, and editable page copy.
- `src/experience/PortfolioPage.tsx`, `WorkShowcase.tsx`: homepage and category groups.
- `src/app/work/[slug]/page.tsx`: shared project page.
- `src/styles/tokens.css`: unchanged design tokens.
- `src/motion/portfolioMotion.ts`: existing scroll and magnetic interactions.

The package identifier is `wassefs-portfolio`, the npm-compatible form of “Wassef's Portfolio”.

## Verification

```sh
npm run lint
npm run typecheck
npm run build
npm run test:e2e
```

Playwright needs its Chromium browser available. If it is missing, install it with `npx playwright install chromium`.

Stop other servers on ports 3000 and 3101 first. Tests start the real production build on 3000, then build and serve an isolated copy on 3101. The latter contains **clearly labeled synthetic test fixtures**, copied into an ignored `qa-artifacts/fixtures/run-*` directory. The real project JSON and public images are never replaced. These copies are local QA artifacts and must not be deployed. The fixture script uses the Sharp dependency already installed by Next.js to create its synthetic test image. Building this copy also verifies static generation of published project routes.

Coverage includes empty/populated categories, chronological ordering, publication validation, draft privacy and 404s, project links, responsive layouts, keyboard navigation, reduced motion, no-JavaScript browsing, axe accessibility, and metadata. Screenshots are under ignored `qa-artifacts/`. Fixtures do not make requests to external destinations; the feedback test intercepts its sample URL.

## Deployment

Deploy only this application directory to a Next.js-compatible Node host. Install with `npm ci`, build with `npm run build`, and start with `npm run start` or the host's Next.js adapter.

Set `SITE_URL` to your real HTTPS origin **before building**. It enables canonical URLs, the sitemap, and ProfilePage/Person structured data. Without it, no domain is invented; the sitemap is empty and local social metadata uses localhost. See `.env.example`.

No database, API keys, account system, tracking, or external font provider is required. Deployment is a separate operation. Adding data locally does not automatically update a hosted site.
