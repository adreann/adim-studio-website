/**
 * Title and description for every route. Used at build time (vite.config.ts writes one HTML file
 * per route, so link previews and search engines see the right text without running JavaScript)
 * and at runtime (usePageMeta keeps the tab title in sync on client-side navigation).
 */
export interface PageMeta {
  title: string;
  description: string;
}

export const PAGE_META: Record<string, PageMeta> = {
  '/': {
    title: 'ADIM Studio — Custom websites for Malaysian businesses',
    description:
      'Get your business online properly. ADIM Studio designs and builds custom websites, landing pages and interfaces for Malaysian small businesses. Limited offer: landing pages from RM199.',
  },
  '/services': {
    title: 'Services — ADIM Studio',
    description:
      'UI/UX design, custom websites, landing pages, business websites and campaign pages, each designed and built from scratch. See what each one includes and how it runs.',
  },
  '/studio': {
    title: 'Studio — ADIM Studio',
    description:
      'ADIM Studio is an independent design and development studio in Selangor, Malaysia. How we work, what we use, and why design and code happen in one process.',
  },
  '/projects': {
    title: 'Projects — ADIM Studio',
    description: 'Live websites and web apps designed and built by ADIM Studio. Open each one and try it for yourself.',
  },
  '/contact': {
    title: 'Contact — ADIM Studio',
    description:
      'Tell us about your business and what you need. Send an enquiry on WhatsApp and get a reply with questions or a rough plan.',
  },
  '/privacy': {
    title: 'Privacy notice — ADIM Studio',
    description: 'What ADIM Studio does with the details you send through this website, and how to ask for them to be changed or deleted.',
  },
};
