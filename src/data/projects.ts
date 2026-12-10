/**
 * The portfolio. Add, remove or reorder entries here; the shelf, the archive and the detail view
 * all render from this list. Replace a placeholder by changing `status` to 'live' and filling in
 * real details, a `cover` image and (optionally) a `link`.
 */

export const PROJECT_CATEGORIES = [
  'Landing Pages',
  'Business Websites',
  'UI/UX Design',
  'Campaign Websites',
  'Experiments',
] as const;
export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number];

/** Generated cover art used until a project has a real `cover` image. */
export interface CoverArt {
  motif: 'grid' | 'orbit' | 'bars' | 'arc' | 'stack' | 'wave' | 'type' | 'split';
  tone: 'ink' | 'cobalt' | 'paper' | 'bone';
}

export interface Project {
  id: string;
  title: string;
  category: ProjectCategory;
  /** Year as shown, or 'Open' for an open slot. */
  year: string;
  description: string;
  overview: string;
  approach: string;
  features: string[];
  technologies: string[];
  /** Real cover and preview images, once they exist (paths under /public). */
  cover?: string;
  preview?: string;
  link?: string;
  status: 'live' | 'placeholder';
  /** Shown on the homepage shelf. */
  featured: boolean;
  art: CoverArt;
}

const slot = (category: ProjectCategory) =>
  `This is an open slot for a future ${category.toLowerCase().replace(/s$/, '')} project. The overview, design approach and outcome will be published here once a real project is complete.`;

export const projects: Project[] = [
  {
    id: 'cafe-landing',
    title: 'Café Landing Page',
    category: 'Landing Pages',
    year: 'Open',
    description: 'A single page for a neighbourhood café: menu highlights, location and a WhatsApp order button.',
    overview: slot('Landing Pages'),
    approach: 'Phone-first layout, menu and opening hours in the first screen, one clear call to action.',
    features: ['Menu highlights', 'Map and opening hours', 'WhatsApp ordering'],
    technologies: ['HTML', 'CSS', 'JavaScript'],
    status: 'placeholder',
    featured: true,
    art: { motif: 'orbit', tone: 'cobalt' },
  },
  {
    id: 'clinic-website',
    title: 'Clinic Website',
    category: 'Business Websites',
    year: 'Open',
    description: 'A multi-page site for a family clinic with services, doctors and appointment requests.',
    overview: slot('Business Websites'),
    approach: 'Calm, readable pages organised around the questions patients ask before they call.',
    features: ['Service pages', 'Appointment request', 'Google Maps and reviews link'],
    technologies: ['React', 'Tailwind CSS'],
    status: 'placeholder',
    featured: true,
    art: { motif: 'grid', tone: 'paper' },
  },
  {
    id: 'booking-app-ui',
    title: 'Booking App Interface',
    category: 'UI/UX Design',
    year: 'Open',
    description: 'Interface design for a service booking flow, from picking a time to confirmation.',
    overview: slot('UI/UX Design'),
    approach: 'Flows first, then a small component system so every screen behaves the same way.',
    features: ['Booking flow', 'Component library', 'Clickable prototype'],
    technologies: ['Figma'],
    status: 'placeholder',
    featured: true,
    art: { motif: 'stack', tone: 'ink' },
  },
  {
    id: 'launch-campaign',
    title: 'Product Launch Campaign',
    category: 'Campaign Websites',
    year: 'Open',
    description: 'A short-lived campaign page with a countdown, offer and pre-registration form.',
    overview: slot('Campaign Websites'),
    approach: 'One strong visual idea carried from the first screen to the sign-up form.',
    features: ['Countdown', 'Pre-registration', 'Tracking per channel'],
    technologies: ['React', 'GSAP'],
    status: 'placeholder',
    featured: true,
    art: { motif: 'arc', tone: 'bone' },
  },
  {
    id: 'type-experiment',
    title: 'Variable Type Study',
    category: 'Experiments',
    year: 'Open',
    description: 'A studio experiment with variable fonts responding to scroll and pointer.',
    overview: slot('Experiments'),
    approach: 'A small playground for type and motion ideas before they reach client work.',
    features: ['Variable font axes', 'Scroll-linked motion', 'Reduced-motion fallback'],
    technologies: ['TypeScript', 'GSAP'],
    status: 'placeholder',
    featured: true,
    art: { motif: 'type', tone: 'cobalt' },
  },
  {
    id: 'property-showcase',
    title: 'Property Showcase',
    category: 'Business Websites',
    year: 'Open',
    description: 'A listing site for a property agent with filters, galleries and enquiry by WhatsApp.',
    overview: slot('Business Websites'),
    approach: 'Large photography, quick filtering and an enquiry button on every listing.',
    features: ['Listing filters', 'Photo galleries', 'Agent contact'],
    technologies: ['React', 'TypeScript'],
    status: 'placeholder',
    featured: true,
    art: { motif: 'split', tone: 'ink' },
  },
  {
    id: 'event-registration',
    title: 'Event Registration Page',
    category: 'Landing Pages',
    year: 'Open',
    description: 'A landing page for a workshop or event with schedule, speakers and registration.',
    overview: slot('Landing Pages'),
    approach: 'Date, place and price visible at once; registration in as few steps as possible.',
    features: ['Schedule', 'Registration form', 'Calendar link'],
    technologies: ['HTML', 'Tailwind CSS'],
    status: 'placeholder',
    featured: true,
    art: { motif: 'bars', tone: 'paper' },
  },
  {
    id: 'dashboard-ui',
    title: 'Operations Dashboard',
    category: 'UI/UX Design',
    year: 'Open',
    description: 'A dashboard interface for a small team tracking orders and stock.',
    overview: slot('UI/UX Design'),
    approach: 'Information density without clutter: the numbers that need action come first.',
    features: ['Data tables', 'Status views', 'Responsive layout'],
    technologies: ['Figma', 'React'],
    status: 'placeholder',
    featured: false,
    art: { motif: 'grid', tone: 'ink' },
  },
  {
    id: 'promo-microsite',
    title: 'Seasonal Promo Microsite',
    category: 'Campaign Websites',
    year: 'Open',
    description: 'A festive-season promotion site with offers, a store locator and voucher sign-up.',
    overview: slot('Campaign Websites'),
    approach: 'Bold seasonal art direction on top of a simple, reusable offer layout.',
    features: ['Offer cards', 'Store locator', 'Voucher sign-up'],
    technologies: ['React', 'GSAP'],
    status: 'placeholder',
    featured: false,
    art: { motif: 'wave', tone: 'cobalt' },
  },
  {
    id: 'scroll-experiment',
    title: 'Scroll Motion Study',
    category: 'Experiments',
    year: 'Open',
    description: 'A studio experiment in scroll-driven 3D and video, built with Three.js.',
    overview: slot('Experiments'),
    approach: 'Testing how far motion can go before it gets in the way of reading.',
    features: ['Three.js scene', 'Scroll-linked camera', 'Mobile fallback'],
    technologies: ['Three.js', 'TypeScript'],
    status: 'placeholder',
    featured: false,
    art: { motif: 'orbit', tone: 'ink' },
  },
];

export const featuredProjects = projects.filter((p) => p.featured);
