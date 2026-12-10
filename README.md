# ADIM Studio website

Studio website for ADIM Studio, an independent digital studio in Selangor, Malaysia.

React 19 · Vite · TypeScript · Tailwind CSS 4 · Three.js · GSAP ScrollTrigger · React Router

- **Hero:** fullscreen underwater video with a pinned, scroll-scrubbed exit.
- **Services:** Three.js video ribbon driven by scroll that settles into a service grid. Phones get a CSS 3D carousel instead.
- **Selected projects:** an interactive 3D tape shelf with drag, keyboard and swipe controls, plus a book-style project view.
- Inner pages: Services, Studio, Projects archive with filters, and Contact. The contact form uses Web3Forms.
- Respects `prefers-reduced-motion`, with an on-page motion toggle (`?motion=on|off|auto`).

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build into dist/
```

The contact form needs a free Web3Forms key in `.env.local`:

```
VITE_WEB3FORMS_KEY=your-key
```

Without the key, the form never pretends to send. It offers a WhatsApp handoff instead.

## Media

All videos come from [Pexels](https://www.pexels.com/license/) (free for commercial use; attribution not required). They are self-hosted in `public/media/` as optimised WebM loops. Source links are in `src/data/media.ts`.

Projects in `src/data/projects.ts` are placeholders until real case studies are published.
