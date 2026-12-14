import { useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import { hasEmail, site, web3formsKey, whatsappLink } from '../config/site';
import { PROJECT_TYPES, serviceBySlug, type ProjectType } from '../data/services';
import { usePageReveal } from '../hooks/usePageReveal';
import { SplitLines } from '../components/SplitLines';
import { CTAButton } from '../components/CTAButton';
import { usePageMeta } from '../hooks/usePageMeta';

const BUDGETS = ['Below RM1,000', 'RM1,000 – RM3,000', 'RM3,000 – RM6,000', 'Above RM6,000', 'Not sure yet'] as const;

interface Fields {
  name: string;
  email: string;
  company: string;
  projectType: ProjectType | '';
  budget: string;
  message: string;
  botcheck: boolean;
}
type FieldName = Exclude<keyof Fields, 'botcheck'>;
type Errors = Partial<Record<FieldName, string>>;
type Status = 'idle' | 'sending' | 'sent' | 'error' | 'handed';

/** Without a Web3Forms key the form hands the enquiry to WhatsApp instead of posting it. */
const viaWhatsApp = !web3formsKey;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = 'Please enter your name.';
  const email = f.email.trim();
  if ((!viaWhatsApp || email) && !EMAIL_RE.test(email)) e.email = 'Please enter a valid email address, like name@business.com.';
  if (!f.projectType) e.projectType = 'Choose the type of project.';
  if (f.message.trim().length < 20) e.message = 'Tell us a little more: at least 20 characters.';
  if (f.message.length > 4000) e.message = 'Please keep the description under 4,000 characters.';
  return e;
}

function enquiryText(f: Fields) {
  return [
    `Hi ${site.name}, I'd like to start a project.`,
    '',
    `Name: ${f.name}`,
    f.email && `Email: ${f.email}`,
    f.company && `Business: ${f.company}`,
    `Project type: ${f.projectType}`,
    f.budget && `Budget: ${f.budget}`,
    '',
    f.message,
  ]
    .filter((l): l is string => typeof l === 'string')
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
}

const inputCls =
  'peer w-full border-0 border-b border-ink/30 bg-transparent px-0 pb-3 pt-2 text-body-lg tracking-text text-ink placeholder:text-muted/70 transition-colors focus:border-cobalt focus:outline-none focus:ring-0 aria-[invalid=true]:border-error';

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col">
      <label htmlFor={id} className="label mb-1 flex justify-between text-muted">
        <span>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </span>
        {!required && <span className="normal-case tracking-normal">Optional</span>}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-2 text-caption text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-center gap-1.5 text-caption text-error">
          <AlertCircle aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2} />
          {error}
        </p>
      )}
    </div>
  );
}

export default function Contact() {
  const root = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const uid = useId();
  const [params] = useSearchParams();
  const preset = serviceBySlug(params.get('type') ?? '')?.projectType ?? '';
  const [fields, setFields] = useState<Fields>({
    name: '',
    email: '',
    company: '',
    projectType: preset,
    budget: '',
    message: '',
    botcheck: false,
  });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [status, setStatus] = useState<Status>('idle');
  const [serverMessage, setServerMessage] = useState('');
  usePageReveal(root);

  usePageMeta('/contact');

  const id = (n: string) => `${uid}-${n}`;
  const set = (name: keyof Fields) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const value = e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value;
    const next = { ...fields, [name]: value } as Fields;
    setFields(next);
    if (touched[name as FieldName]) setErrors(validate(next));
  };
  const blur = (name: FieldName) => () => {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors(validate(fields));
  };
  const a11y = (name: FieldName, hint = false) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${id(name)}-error` : hint ? `${id(name)}-hint` : undefined,
  });

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(fields);
    setErrors(found);
    setTouched({ name: true, email: true, projectType: true, message: true });
    const first = (Object.keys(found) as FieldName[])[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`#${CSS.escape(id(first))}`)?.focus();
      return;
    }
    if (fields.botcheck) return; // honeypot filled: silently drop
    if (viaWhatsApp) {
      window.open(whatsappLink(enquiryText(fields)), '_blank', 'noopener,noreferrer');
      setStatus('handed');
      return;
    }

    setStatus('sending');
    setServerMessage('');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3formsKey,
          subject: `New project enquiry — ${fields.projectType} — ${fields.name}`,
          from_name: 'ADIM Studio website',
          replyto: fields.email,
          name: fields.name,
          email: fields.email,
          company: fields.company || '—',
          project_type: fields.projectType,
          budget: fields.budget || 'Not given',
          message: fields.message,
          botcheck: '',
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { success?: boolean; message?: string };
      if (!res.ok || !data.success) throw new Error(data.message || `The form service replied with ${res.status}.`);
      setStatus('sent');
    } catch (err) {
      setServerMessage(err instanceof Error ? err.message : 'Something went wrong.');
      setStatus('error');
    }
  };

  const reset = () => {
    if (status === 'handed') {
      setStatus('idle');
      return;
    }
    setFields({ name: '', email: '', company: '', projectType: '', budget: '', message: '', botcheck: false });
    setTouched({});
    setErrors({});
    setStatus('idle');
  };

  return (
    <div ref={root} data-nav="dark" className="bg-paper text-ink">
      <section aria-labelledby="contact-title" className="wrap pb-24 pt-[calc(var(--nav-h)+var(--spacing)*16)] md:pb-36 md:pt-[calc(var(--nav-h)+var(--spacing)*28)]">
        <SplitLines
          id="contact-title"
          as="h1"
          lines={["Let's make", 'something', 'meaningful.']}
          className="display"
          lineClassName="[&:nth-child(2)_.line-inner]:md:pl-[1.4em] [&:last-child_.line-inner]:text-cobalt"
        />

        <div className="mt-16 grid gap-16 md:mt-24 md:grid-cols-12 md:gap-x-[var(--margin)]">
          <aside className="flex flex-col gap-10 md:order-2 md:col-span-4 md:col-start-9" data-reveal="stagger">
            <p className="lede">Have an idea, a business, or a project in mind? Tell us about it.</p>
            <div>
              <h2 className="label mb-3 text-muted">Talk directly</h2>
              <ul className="hairline divide-y divide-rule border-y">
                <li>
                  <a
                    href={whatsappLink(`Hi ${site.name}, I'd like to talk about a website.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-baseline justify-between gap-4 py-3 hover:text-cobalt"
                    data-cursor="link"
                  >
                    <span>WhatsApp</span>
                    <span className="text-muted">{site.whatsappDisplay}</span>
                  </a>
                </li>
                {hasEmail && (
                  <li>
                    <a href={`mailto:${site.email}`} className="flex items-baseline justify-between gap-4 py-3 hover:text-cobalt" data-cursor="link">
                      <span>Email</span>
                      <span className="text-muted">{site.email}</span>
                    </a>
                  </li>
                )}
                <li className="flex items-baseline justify-between gap-4 py-3">
                  <span>Based in</span>
                  <span className="text-muted">{site.location}</span>
                </li>
              </ul>
            </div>
            <p className="text-small text-muted">
              We read every enquiry ourselves and reply with questions or a rough plan, never an automated sales
              sequence.
            </p>
          </aside>

          <div className="md:order-1 md:col-span-7" data-reveal="rise">
            {status === 'handed' ? (
              <div role="status" className="hairline flex flex-col items-start gap-6 border-t pt-8">
                <span className="grid size-12 place-items-center bg-cobalt text-white">
                  <Check aria-hidden="true" className="size-5" strokeWidth={2} />
                </span>
                <h2 className="heading-lg">Almost there.</h2>
                <p className="max-w-[44ch] text-muted">
                  WhatsApp has opened with your enquiry filled in. Press send there and it reaches us directly.
                </p>
                <div className="flex flex-wrap gap-3">
                  <CTAButton href={whatsappLink(enquiryText(fields))} variant="solid-dark" icon="up-right">
                    WhatsApp didn't open? Try again
                  </CTAButton>
                  <CTAButton onClick={reset} variant="outline-dark" icon="none">
                    Edit enquiry
                  </CTAButton>
                </div>
              </div>
            ) : status === 'sent' ? (
              <div role="status" className="hairline flex flex-col items-start gap-6 border-t pt-8">
                <span className="grid size-12 place-items-center bg-cobalt text-white">
                  <Check aria-hidden="true" className="size-5" strokeWidth={2} />
                </span>
                <h2 className="heading-lg">Enquiry sent.</h2>
                <p className="max-w-[44ch] text-muted">
                  Thank you, {fields.name.split(' ')[0]}. Your enquiry is on its way and a reply will come to{' '}
                  <strong className="font-medium text-ink">{fields.email}</strong>.
                </p>
                <CTAButton onClick={reset} variant="outline-dark" icon="none">
                  Send another enquiry
                </CTAButton>
              </div>
            ) : (
              <form ref={form} noValidate onSubmit={onSubmit} aria-describedby={id('form-note')} className="grid gap-10">
                <div className="grid gap-10 sm:grid-cols-2">
                  <Field id={id('name')} label="Name" required error={touched.name ? errors.name : undefined}>
                    <input id={id('name')} name="name" autoComplete="name" value={fields.name} onChange={set('name')} onBlur={blur('name')} className={inputCls} {...a11y('name')} />
                  </Field>
                  <Field id={id('email')} label="Email" required={!viaWhatsApp} error={touched.email ? errors.email : undefined}>
                    <input id={id('email')} name="email" type="email" autoComplete="email" inputMode="email" value={fields.email} onChange={set('email')} onBlur={blur('email')} className={inputCls} {...a11y('email')} />
                  </Field>
                </div>

                <Field id={id('company')} label="Business / Company name">
                  <input id={id('company')} name="company" autoComplete="organization" value={fields.company} onChange={set('company')} className={inputCls} />
                </Field>

                <fieldset aria-describedby={touched.projectType && errors.projectType ? `${id('projectType')}-error` : undefined}>
                  <legend className="label mb-3 text-muted">
                    Project type<span aria-hidden="true"> *</span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {PROJECT_TYPES.map((t, i) => (
                      <label key={t} className="relative">
                        <input
                          id={i === 0 ? id('projectType') : undefined}
                          type="radio"
                          name="projectType"
                          value={t}
                          checked={fields.projectType === t}
                          onChange={set('projectType')}
                          onBlur={blur('projectType')}
                          className="peer absolute inset-0 cursor-pointer opacity-0"
                        />
                        <span className="label inline-flex h-10 items-center border border-ink/25 px-3 transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-bone peer-hover:border-ink peer-focus-visible:outline-[length:var(--focus-w)] peer-focus-visible:outline-offset-[var(--focus-w)] peer-focus-visible:outline-cobalt">
                          {t}
                        </span>
                      </label>
                    ))}
                  </div>
                  {touched.projectType && errors.projectType && (
                    <p id={`${id('projectType')}-error`} className="mt-2 flex items-center gap-1.5 text-caption text-error">
                      <AlertCircle aria-hidden="true" className="size-3.5" strokeWidth={2} />
                      {errors.projectType}
                    </p>
                  )}
                </fieldset>

                <Field id={id('budget')} label="Estimated budget">
                  <select id={id('budget')} name="budget" value={fields.budget} onChange={set('budget')} className={`${inputCls} cursor-pointer appearance-none bg-[length:var(--select-arrow)] bg-[right_center] bg-no-repeat`} style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23141414' stroke-width='1.5'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}>
                    <option value="">Choose a range</option>
                    {BUDGETS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field
                  id={id('message')}
                  label="Project description"
                  required
                  error={touched.message ? errors.message : undefined}
                  hint="What the business does, what you need, and any deadline."
                >
                  <textarea id={id('message')} name="message" rows={5} value={fields.message} onChange={set('message')} onBlur={blur('message')} className={`${inputCls} resize-y`} {...a11y('message', true)} />
                </Field>

                {/* Honeypot for bots; hidden from people and assistive tech. */}
                <input type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" checked={fields.botcheck} onChange={set('botcheck')} className="hidden" />

                <div className="flex flex-col items-start gap-5">
                  <CTAButton type="submit" variant="cobalt" size="lg" icon="up-right" disabled={status === 'sending'}>
                    {status === 'sending' ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 aria-hidden="true" className="size-4 animate-spin" /> Sending…
                      </span>
                    ) : (
                      viaWhatsApp ? 'Send via WhatsApp' : 'Send Project Enquiry'
                    )}
                  </CTAButton>
                  <p id={id('form-note')} className="text-caption text-muted">
                    {viaWhatsApp
                      ? 'This opens WhatsApp with your enquiry filled in; nothing is sent until you press send there. '
                      : 'Fields marked * are required. '}
                    Your details are only used to reply to this enquiry. See the{' '}
                    <Link to="/privacy" className="underline underline-offset-[var(--underline-offset)] hover:text-cobalt">
                      privacy notice
                    </Link>
                    .
                  </p>

                  {status === 'error' && (
                    <div role="alert" className="w-full border border-error p-4 text-small">
                      <p className="font-medium text-error">Your enquiry wasn't sent.</p>
                      <p className="mt-1 text-muted">{serverMessage} Please try again, or send it on WhatsApp instead.</p>
                      <a href={whatsappLink(enquiryText(fields))} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block underline underline-offset-[var(--underline-offset)] hover:text-cobalt">
                        Send on WhatsApp ↗
                      </a>
                    </div>
                  )}

                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
