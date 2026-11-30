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

## Manage projects in `/admin`

Run `npm run admin:preview` and open `http://127.0.0.1:3010/admin`. The preview binds to loopback and keeps its projects and uploads in `.portfolio-admin/preview/data`. Open `.portfolio-admin/preview/owner-password.txt` locally to sign in. The script reuses this password and data across restarts. Stop the preview with Ctrl+C.

Use **Save draft** or **Save and preview** to keep an entry private. **Publish** makes it visible on the homepage and its detail page. Changes to a published entry remain in a separate draft until you publish them. **Unpublish** removes the public page and retains the draft. Upload JPEG, PNG, or WebP thumbnails up to 3 MB and supply alt text. Use a frameable HTTPS URL for a game embed. The regular live URL remains available as a direct link.

### Enable production storage and sign-in

1. In the existing Vercel portfolio project, create or connect a **private** Vercel Blob store after approving the service. Add its read-write token to the Production environment as `BLOB_READ_WRITE_TOKEN` if linking the store has not added it. Use a separate store and credentials for any Vercel Preview environment you enable.
2. Run `npm run admin:credentials` locally. Add the two entries from `.portfolio-admin/production/vercel.env` to the project's Production environment as server-only variables. Save the contents of `.portfolio-admin/production/owner-password.txt` in your password manager. It is the generated owner password. Keep the environment file and password out of Git and chat. Rotating the hash or session key signs out existing sessions.
3. Deploy the approved commit through the existing Vercel Git integration. When the store is empty, the three bundled projects are available in the editor as published entries. The first admin save initializes the store with all three. Later changes are read from the store without a deployment.

The app reads and writes the private store on the server. It serves a thumbnail to signed-out visitors only while a published entry references it. Older image bytes are retained privately in storage when replaced. Copies already downloaded while an entry was public can persist outside the app.

## Bundled seed projects

Use `/admin` for day-to-day changes. The seed data in `src/data/projects.json` is used when no stored catalog exists. Existing seed images are bundled in `src/data/project-images` and served through the same access-checked media route as uploads.

1. Put real WebP/AVIF images in `public/projects/<slug>/`. Use filenames without spaces. Record their actual dimensions and meaningful alt text.
2. Add a seed object to the array in `src/data/projects.json` using the fields below. Save private drafts in `/admin`.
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

The bundled portfolio works without configured admin storage. Publishing locally updates the local preview. Publishing in the configured production admin updates the live catalog.
