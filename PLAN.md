# ADIM Studio — React rebuild: design system and architecture

## Decisions (with the user, 2026-12-10)
- New app in `ADIM Studio/website-react`; the Astro site in `website` stays until this one is approved.
- Services ribbon cards use free MotionSites background loops (abstract, CORS-enabled CDN).
- Project shelf and archive: labelled placeholders only. No invented clients, results or testimonials.
- Contact form posts to Web3Forms when `VITE_WEB3FORMS_KEY` is set. Without a key it never pretends to send: it offers the same enquiry on WhatsApp.

## References, and what is taken from each
| Reference | Taken | Changed for ADIM |
|---|---|---|
| Foldcraft fullscreen video hero (user brief; the design is not in the MotionSites library, so the brief's spec is the source) | full-bleed looping video, white editorial type on the left, staggered rise | ADIM copy, Geist, cobalt accent |
| MotionSites "Video Ribbon" (vante-ribbon-hero) | split headline that slides apart, curved ribbon of video cards that comes towards you, scatter into a grid | ADIM headline and caption, cobalt accent, hands off to 5 service cards |
| MotionSites "Shelf Hero" (Leon Vasari VHS) | spine shelf, active tape turns out in 3D, spring scroll, caption mask swap, sheet grows out of the cover | covers are typographic ADIM designs (no images), Geist only, placeholder data |

## Design system
- **Grounds:** paper `#EDEBE6` (light pages, shelf), night `#0B0B0C` (ribbon, menu), sheet `#F4F2ED` (detail).
- **Ink:** `#141414` text, `#6D6A63` muted, `rgba(20,20,20,.14)` hairline rules. On night: `#F2F0EA`, muted `#8E8B84`.
- **One accent:** cobalt `#1F3FB0` (labels, active states, cursor "open" disc, focus ring).
- **Type:** Geist Variable for everything (300–700), Geist Mono for small labels and numbers. Display `clamp(2.75rem, 1rem + 7vw, 8.5rem)`, tracking −0.045em, line height 0.92. Labels 11px mono, +0.08em, uppercase.
- **Shape:** square corners (2px on media only). No shadows except the physical tape shadow on the shelf. No gradients except the hero readability scrim.
- **Grid:** 12 columns, `--margin: clamp(1.25rem, 3vw, 2.5rem)`, max 1680px.
- **Motion:** one ease `cubic-bezier(0.16, 1, 0.3, 1)`, masked line reveals (no opacity-only fades for headings), springs for the shelf, one scroll progress value for the ribbon. `prefers-reduced-motion` gets final states with no movement.

## Architecture
```
src/
  main.tsx, App.tsx            router, layout, lazy routes
  config/site.ts               name, WhatsApp, email, Web3Forms key, socials
  data/projects.ts             Project type + placeholder entries
  data/services.ts             5 services (copy, deliverables, process, video)
  data/media.ts                ribbon + hero video URLs
  lib/gsap.ts                  gsap + ScrollTrigger registration, EASE
  lib/ribbon/RibbonScene.ts    Three.js scene class (no React inside)
  hooks/                       useReducedMotion, useMediaQuery, usePageReveal
  components/                  Navbar, MobileMenu, Footer, CustomCursor, PageTransition,
                               TransitionLink, CTAButton, SplitLines, SectionLabel
  components/portfolio/        ProjectShelf, ProjectTape, TapeArt, ProjectCaption,
                               ProjectDetail, useShelfEngine
  sections/                    HeroSection, ServicesSection, ServicesRibbon, ServiceCards,
                               ProjectsSection
  pages/                       Home, Services, Studio, Projects, Contact, NotFound
```

## Technology choices and trade-offs
- **Three.js only for the ribbon.** 10 video planes bent on the CPU along a `CatmullRomCurve3` each frame (about 340 vertices), drawn with a small `ShaderMaterial` (rounded corners, dimming). It is lazy-loaded, so the hero never waits for three.js. Below 768px, or with reduced motion, it is replaced by a DOM strip of the same videos.
- **CSS 3D for the shelf, not WebGL.** Twelve tapes of two faces each are cheaper in CSS, stay crisp, keep real buttons for accessibility and need no texture loading. One rAF loop writes transforms directly; React state only changes when the active project changes.
- **GSAP + ScrollTrigger** for reveals, pinning and the headline split. **Framer Motion is not added:** GSAP covers every case here, and a second animation library would add about 40 KB for no new capability.
- **Self-hosted Geist (@fontsource-variable)** instead of the Google Fonts CDN: same font, no third-party request, no layout shift.
- **Videos** stream from the CDN with `preload="none"`, start only when on screen, and pause off screen.
- **Routing:** `BrowserRouter` with lazy pages. `404.html` is a copy of `index.html` so deep links work on GitHub Pages; `vercel.json` and `_redirects` cover Vercel and Netlify.
