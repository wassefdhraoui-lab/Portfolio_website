# Wassef's Portfolio — design direction

This document describes the implemented design, replacing superseded planning notes.

Preserve the existing editorial composition: oversized Instrument Sans type with italic emphasis, IBM Plex Mono annotations, generous spacing, dark project section, lime proof composition, and lime contact section. Fonts remain self-hosted.

The source of truth is `src/styles/tokens.css`: paper #efefe7, ink #242720, lime accent #d9f76a, accent ink #425315, muted #62665b, rule #cbd0c0, and white paper #f8f8f2. Token values are unchanged by the portfolio conversion.

The homepage follows introduction, context, categorized projects, about, and contact. Category links use existing type, borders, spacing, and colors. Project media retains the large editorial presentation. No invented imagery or social proof is used. The initial collection is empty.

Desktop, tablet, and mobile retain the existing fluid typography and breakpoints. The longer identity and personal copy must remain legible without overflow. Use native links, visible keyboard focus, reduced-motion support, and readable server-rendered content.

Current motion is natural scrolling with small decorative scroll effects and magnetic pointer responses. See MOTION_SYSTEM.md. There is no pinned chapter timeline or reading-mode toggle.
