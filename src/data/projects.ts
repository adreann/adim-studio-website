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
  'Web Apps',
  'Portfolio Sites',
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
  /** Wide screenshot for the landscape archive cards (falls back to `cover`). */
  thumb?: string;
  link?: string;
  status: 'live' | 'placeholder';
  /** Shown on the homepage shelf. */
  featured: boolean;
  art: CoverArt;
}

const slot = (category: ProjectCategory) =>
  `This is an open slot for a future ${category.toLowerCase().replace(/s$/, '')} project. The overview, design approach and outcome will be published here once a real project is complete.`;

const img = (file: string) => `${import.meta.env.BASE_URL}projects/${file}`;

export const projects: Project[] = [
  {
    id: 'adrian-portfolio',
    title: 'Adrian Portfolio',
    category: 'Portfolio Sites',
    year: '2026',
    description: 'A personal portfolio for a software engineer: projects, skills, certifications and contact, in a bold editorial layout.',
    overview:
      'The portfolio of the studio founder, built to show projects, skills and certifications to recruiters and clients on one fast page.',
    approach:
      'Big condensed type, one red accent and a code-card motif that says "software engineer" at a glance. GSAP adds scroll animations without getting in the way of reading.',
    features: ['Project showcase', 'Skills and certifications', 'Scroll animations', 'Contact section'],
    technologies: ['HTML', 'CSS', 'JavaScript', 'GSAP'],
    cover: img('adrian-portfolio-cover.jpg'),
    preview: img('adrian-portfolio-cover.jpg'),
    thumb: img('adrian-portfolio-wide.jpg'),
    link: 'https://adreann.github.io/Adrian-Portfolio/',
    status: 'live',
    featured: true,
    art: { motif: 'type', tone: 'paper' },
  },
  {
    id: 'finance-tracker',
    title: 'Finance Tracker',
    category: 'Web Apps',
    year: '2026',
    description: 'A local-first personal finance tracker for spending, savings, monthly budgets and debts, saved in your own browser.',
    overview:
      'A finance app that needs no account and no server: every transaction, budget and debt stays on the device. It covers a dashboard, transactions, monthly budget envelopes, debts and a monthly review.',
    approach:
      'A calm landing page that walks through the product, then an app built around the questions people ask about money: where did it go, what is left, and who owes what.',
    features: ['Dashboard and charts', 'Monthly budget envelopes', 'Debt tracking with due dates', 'Light and dark mode', 'Backup and restore'],
    technologies: ['HTML', 'CSS', 'JavaScript', 'GSAP', 'localStorage'],
    cover: img('finance-tracker-cover.jpg'),
    preview: img('finance-tracker-cover.jpg'),
    thumb: img('finance-tracker-wide.jpg'),
    link: 'https://adreann.github.io/finance-tracker/',
    status: 'live',
    featured: true,
    art: { motif: 'bars', tone: 'bone' },
  },
  {
    id: 'free-aim-training',
    title: 'Free Aim Training',
    category: 'Web Apps',
    year: '2026',
    description: 'A browser aim trainer with six drills, stats, ranks and a crosshair editor, styled like a tactical-shooter menu.',
    overview:
      'A quick warm-up before a match, with no install and no account. Six drills train speed, precision, tracking, flicks and reaction time, with grades, stats and ranks after every round.',
    approach:
      'Warm graphite panels, condensed type and a single amber accent kept for the selected drill and the Play button. The game runs on HTML5 Canvas with sound from the Web Audio API.',
    features: ['Six drills', 'Live drill preview', 'Grades, stats and ranks', 'Crosshair editor', 'Saved in the browser'],
    technologies: ['HTML', 'CSS', 'JavaScript', 'Canvas', 'Web Audio API'],
    cover: img('free-aim-training-cover.jpg'),
    preview: img('free-aim-training-cover.jpg'),
    thumb: img('free-aim-training-wide.jpg'),
    link: 'https://adreann.github.io/free-aim-training/',
    status: 'live',
    featured: true,
    art: { motif: 'orbit', tone: 'ink' },
  }.
];

export const featuredProjects = projects.filter((p) => p.featured);
