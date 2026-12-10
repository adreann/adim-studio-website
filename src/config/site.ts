/**
 * Every business detail the site shows lives here.
 * Placeholders are detected (see `hasEmail`) and hidden rather than shown as fake contacts.
 */
export const site = {
  name: 'ADIM Studio',
  legalName: 'ADIM Studio',
  tagline: 'Independent digital studio',
  location: 'Selangor, Malaysia',
  timezone: 'Asia/Kuala_Lumpur',
  owner: 'Adrian',
  whatsapp: '601151190722',
  whatsappDisplay: '+60 11-5119 0722',
  /** Replace with the studio address. While it ends in @example.com every email link stays hidden. */
  email: 'hello@example.com',
  socials: [
    { label: 'Instagram', href: '' },
    { label: 'LinkedIn', href: '' },
    { label: 'Behance', href: '' },
    { label: 'GitHub', href: 'https://github.com/adreann' },
  ],
} as const;

export const hasEmail = !site.email.endsWith('@example.com');

/** Web3Forms access key from `.env.local` (VITE_WEB3FORMS_KEY). Empty string means not configured. */
export const web3formsKey: string = (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined)?.trim() ?? '';

export function whatsappLink(message: string): string {
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Projects', to: '/projects' },
  { label: 'Services', to: '/services' },
  { label: 'Studio', to: '/studio' },
] as const;
