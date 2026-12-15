import type { LoopId } from './media';
import type { ProjectCategory } from './projects';

export interface Service {
  slug: string;
  number: string;
  title: string;
  /** One line used on cards. */
  summary: string;
  /** The full description from the brief. */
  description: string;
  intro: string;
  provides: string[];
  deliverables: string[];
  process: { title: string; text: string }[];
  /** Matching portfolio category on /projects. */
  category: ProjectCategory;
  /** Contact form project type this service pre-selects. */
  projectType: ProjectType;
  loop: LoopId;
  note?: string;
}

export const PROJECT_TYPES = [
  'UI/UX Design',
  'Custom Website',
  'Landing Page',
  'Business Website',
  'Campaign Website',
  'Other',
] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];

export const services: Service[] = [
  {
    slug: 'ui-ux-design',
    number: '01',
    title: 'UI/UX Design',
    summary: 'Interfaces that are clear, accessible and pleasant to use.',
    description:
      'Create intuitive, visually engaging interfaces with a strong focus on user experience, accessibility, and usability.',
    intro:
      'Good interface design is mostly invisible: people find what they came for, understand what to do next and never feel lost. We design the structure, the screens and the small details that make that happen.',
    provides: [
      'User flows and information architecture',
      'Wireframes for every key screen',
      'High-fidelity interface design',
      'Interactive prototypes for testing',
      'Accessibility review to WCAG 2.2 AA',
    ],
    deliverables: ['Figma design file', 'Clickable prototype', 'Component and style guide', 'Developer handoff notes'],
    process: [
      { title: 'Understand', text: 'Who uses it, what they need to do, and where they get stuck today.' },
      { title: 'Structure', text: 'Flows and wireframes agreed before any visual design starts.' },
      { title: 'Design', text: 'The visual system, then every screen and state, including errors and empty states.' },
      { title: 'Validate', text: 'A clickable prototype you can put in front of real people before building.' },
    ],
    category: 'UI/UX Design',
    projectType: 'UI/UX Design',
    loop: 'uiux',
  },
  {
    slug: 'custom-website',
    number: '02',
    title: 'Custom Website Development',
    summary: 'Designed and built from scratch. No templates.',
    description:
      'Custom-built websites designed and developed from scratch. No generic templates. Every project receives its own layout, design system, and implementation.',
    intro:
      'A template makes you look like everyone who bought the same template. A custom site starts from your business, your customers and your content, and is built to match.',
    provides: [
      'Bespoke layout and visual direction',
      'A design system made for your brand',
      'Hand-written, fast front-end code',
      'Content management where you need it',
      'Hosting, domain and launch support',
    ],
    deliverables: ['Design direction and key screens', 'Production website', 'Source code you own', 'Editing guide'],
    process: [
      { title: 'Discovery', text: 'Goals, audience, content and the pages the site actually needs.' },
      { title: 'Direction', text: 'A visual direction and key screens to agree on before building.' },
      { title: 'Build', text: 'Development on a private preview link you can check at any time.' },
      { title: 'Launch', text: 'Testing on real devices, then go-live and a handover session.' },
    ],
    category: 'Business Websites',
    projectType: 'Custom Website',
    loop: 'code',
  },
  {
    slug: 'landing-page',
    number: '03',
    title: 'Landing Page Development',
    summary: 'One focused page that explains your offer and gets people to act.',
    description:
      "High-converting landing pages designed to communicate a brand's value, showcase its offerings, and encourage visitors to take action.",
    intro:
      'A landing page has one job. We write the structure around that job: what you offer, why it matters, what people should do next, and nothing that distracts from it.',
    provides: [
      'Page structure and copy guidance',
      'Responsive design for phone first',
      'WhatsApp, form or booking call to action',
      'Fast loading and basic SEO setup',
      'Analytics ready for tracking',
    ],
    deliverables: ['Live landing page', 'Mobile and desktop layouts', 'Contact or booking integration', 'Source files'],
    process: [
      { title: 'Brief', text: 'The offer, the audience and the single action the page should drive.' },
      { title: 'Outline', text: 'Section order and key messages agreed in a short outline.' },
      { title: 'Design and build', text: 'Designed and built together, reviewed on your own phone.' },
      { title: 'Go live', text: 'Published on your domain with tracking switched on.' },
    ],
    category: 'Landing Pages',
    projectType: 'Landing Page',
    loop: 'landing',
    note: 'Limited offer: from RM199 (usually RM399)',
  },
  {
    slug: 'business-website',
    number: '04',
    title: 'Business Website',
    summary: 'A professional multi-page site for a strong digital presence.',
    description: 'Professional multi-page websites for businesses that need a strong digital presence.',
    intro:
      'For businesses that need more than one page: services, about, location, enquiries. Organised so customers find answers quickly and you can keep it up to date yourself.',
    provides: [
      'Sitemap and page planning',
      'Service, about and contact pages',
      'Google Business and map integration',
      'On-page SEO foundations',
      'Easy content updates',
    ],
    deliverables: ['Multi-page website', 'SEO and analytics setup', 'Enquiry form or WhatsApp flow', 'Training session'],
    process: [
      { title: 'Plan', text: 'A sitemap built around what customers ask you most.' },
      { title: 'Design', text: 'Home and inner page designs that share one clear system.' },
      { title: 'Build', text: 'Every page developed, connected and tested on a preview link.' },
      { title: 'Handover', text: 'Launch, then a walkthrough of how to update your own content.' },
    ],
    category: 'Business Websites',
    projectType: 'Business Website',
    loop: 'business',
  },
  {
    slug: 'campaign-pages',
    number: '05',
    title: 'Campaign & Promotional Pages',
    summary: 'Purpose-built pages for launches, promotions and events.',
    description:
      'Purpose-built campaign websites for product launches, promotions, marketing campaigns, and special events.',
    intro:
      'Campaigns run on a date. We design and build to that date: a page with a strong idea, a clear offer and the tracking you need to know whether it worked.',
    provides: [
      'Campaign concept and visual idea',
      'Launch, promotion or event pages',
      'Countdowns, registration or offer flows',
      'Tracking links for each channel',
      'Delivery planned around your launch date',
    ],
    deliverables: ['Campaign page or microsite', 'Social share images', 'Tracking setup', 'Post-campaign handover'],
    process: [
      { title: 'Idea', text: 'One campaign idea that the page, visuals and copy all serve.' },
      { title: 'Schedule', text: 'A timeline worked back from your launch date.' },
      { title: 'Produce', text: 'Design and development with motion where it helps the story.' },
      { title: 'Launch', text: 'Live on time, with tracking checked before traffic arrives.' },
    ],
    category: 'Campaign Websites',
    projectType: 'Campaign Website',
    loop: 'campaign',
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
