# Wassef's Portfolio — motion system

`PortfolioShell` loads `src/motion/portfolioMotion.ts` as a client enhancement around server-rendered content. Native document scrolling remains in control.

The existing ScrollTrigger effects are retained: the hero proof rotates and moves with scroll (scrub 0.5); the empty-state watermark moves horizontally (scrub 0.4); contact lettering changes its tracking (scrub 0.35). The watermark effect is only registered when an empty-state watermark exists.

Fine pointers on screens at least 900px wide receive the existing magnetic response: strength 7 for links and 16 for reactive compositions, quickTo easing power3.out, translation duration 0.55 seconds, rotation duration 0.7 seconds, and reset after 1400ms inactivity or pointer leave. Pointer updates do not set React state.

Reduced motion disables these enhancements. Without JavaScript, all content, category anchors, project pages, and outbound links remain usable. Category navigation uses native fragment links to focusable headings.

GSAP matchMedia and context cleanup handle lifecycle and preference changes. Font readiness triggers a layout refresh. Existing scroll, pointer, and token settings are retained; retired sales interactions have no remaining UI.
