# Wassef's Portfolio

- Category: website
- Project status: EXISTING — adapt the existing project in place.
- One-line pitch: A personal portfolio where visitors browse Wassef's real projects by category, try them, inspect the code, and leave feedback.
- Audience: Anyone exploring Wassef's work, including collaborators and potential employers.
- Core feature: A categorized, data-driven project portfolio with an individual page for every published project.
- Stack: Preserve the existing Next.js App Router, React, TypeScript, CSS tokens, GSAP, npm, and Playwright setup.
- External services or keys needed: None for the portfolio itself. Project links point to owner-supplied live demos, GitHub repositories, LinkedIn posts, and feedback destinations.
- Time box: Not specified; complete the approved scope and verify it.

## Identity and content

Use "Wassef's Portfolio" for the site identity, titles, metadata, README, and social preview. Use the npm-compatible package name `wassefs-portfolio` in package.json and the lockfile. Replace legacy Jari, AZER × WASSEF, and studio branding throughout maintained project content and documentation.

Remove the studio sales narrative, service catalogue, pricing, and monthly plans. Personal contact information should use Wassef's existing details only. Do not invent a biography, credentials, achievements, or social links.

## Preserve the current visual design

Keep the current colors, self-hosted Instrument Sans and IBM Plex Mono fonts, typography, spacing, editorial layout feeling, responsive behavior, interactions, and motion. Reuse existing components and project routes. Do not redesign or replace the framework.

The implemented CSS and motion are the baseline: DESIGN_DIRECTION.md and some earlier planning documents describe a superseded design. Preserve the current paper/ink/lime palette and existing token values, rather than restoring that older design.

## Project browsing and pages

- Organize published projects by category: 2D games, 3D games, websites, tools, services, and AI. "Services" here is a project category, not a commercial offering.
- Reuse `/work/[slug]` for individual project pages and retain image galleries and useful project explanations.
- Each published project must provide real live-demo, GitHub, LinkedIn-post, and review/feedback URLs.
- Feedback is an outbound link supplied per project; an internal review system, account system, database, and moderation service are outside this version.
- Keep unfinished records unpublished; draft and unknown project URLs return 404 and stay out of the sitemap.
- Provide accessible category navigation and honest empty states, including categories with no published projects.

## Daily publishing workflow

Adding a project requires only a content data entry and real images, with no component or route changes. Prefer a plain JSON content file with a typed loader and validation, so editing content requires no application-code edits. Document required fields, categories, image paths and dimensions, publication status, and the four destination links.

Continue the existing rebuild/deploy publishing model; adding content does not automatically deploy it. Validate publication requirements, unique URL-safe slugs, image metadata, and safe destination URLs. Drafts may remain incomplete.

## Honesty and initial state

Ship with no published projects until the owner supplies the first real entry. Never invent projects, testimonials, reviews, clients, results, counts, or usage statistics. Any synthetic verification fixtures must be clearly identified, isolated from production content, and never published.

## Done means

1. A visitor sees Wassef's Portfolio in the existing visual style, with no studio sales, pricing, or monthly-plan content and an honest initial empty state.
2. Once a real project is published, a visitor can find it by category, open its page, and follow all four real destination links.
3. The owner can publish another project by adding one data record and images, then following the documented build/deploy workflow, without modifying UI code.

## Verification and scope

After approval, capture the existing rendered design as a baseline and inspect installed Next.js documentation before code changes. Verify lint, typecheck, production build, and updated Playwright/axe coverage. Check 390, 768, and 1440 px layouts, keyboard navigation, reduced motion, no-JavaScript readability, empty states, published/draft routes, project links, metadata, and absence of legacy branding. Exercise published content using isolated test fixtures.

No new dependencies, backend, generated project imagery, deployment, or external service setup is planned. The first real project's content and destination URLs are owner-supplied later and do not block building the empty portfolio.

## Approval state

The user explicitly authorized creation of this brief before plan approval and approved the five-step implementation plan on 2026-11-14. Deployment remains a separate operation.
