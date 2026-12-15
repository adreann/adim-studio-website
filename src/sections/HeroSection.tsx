import { Strike } from '../components/Strike';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Pause, Play } from 'lucide-react';
import { heroVideo } from '../data/media';
import { site } from '../config/site';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { useGsapContext } from '../hooks/useGsapContext';
import { CTAButton } from '../components/CTAButton';
import { MotionToggle } from '../components/MotionToggle';

const HEADING = ['Get your business', 'online properly.', 'Limited offer: ~RM399~ RM199.'];
/** Where each headline line drifts as the hero is scrolled away (vw). Opposite directions. */
const DRIFT = [-16, 12, -9];

function pickSource() {
  if (typeof window === 'undefined') return heroVideo.desktop;
  const probe = document.createElement('video');
  if (!probe.canPlayType('video/webm; codecs="vp9"')) return heroVideo.fallbackMp4;
  return window.matchMedia('(min-width: 768px)').matches ? heroVideo.desktop : heroVideo.mobile;
}

/**
 * Fullscreen underwater hero.
 *
 * Entrance (time-based, once): label → heading lines → description → buttons → navbar.
 * Exit (scroll-scrubbed, pinned): the camera sinks deeper (video scales and drifts), the three
 * heading lines slide apart in opposite directions, copy clears, and the water darkens into the
 * near-black services stage. Scroll and entrance tweens target different elements (masks vs inner
 * lines, wrappers vs children) so their transforms never fight.
 */
export function HeroSection() {
  const root = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [src] = useState(pickSource);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const reduced = prefersReducedMotion();

  useGsapContext(root, () => {
    if (reduced) return;
    const isWide = window.matchMedia('(min-width: 768px)').matches;

    gsap
      .timeline({ delay: 0.15 })
      .fromTo('[data-hero="label"]', { yPercent: 110 }, { yPercent: 0, duration: 1 })
      .fromTo('[data-hero="line"]', { yPercent: 110 }, { yPercent: 0, duration: 1.3, stagger: 0.1 }, '-=0.75')
      .fromTo('[data-hero="desc"]', { y: 28, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.1 }, '-=0.95')
      .fromTo('[data-hero="cta"] > *', { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08 }, '-=0.85')
      .fromTo('[data-hero="foot"]', { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, '-=0.6');

    const exit = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: root.current,
        start: 'top top',
        end: isWide ? '+=75%' : '+=55%',
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    exit
      .to('[data-hero="media"]', { scale: 1.2, yPercent: 7, duration: 1 }, 0)
      .to('[data-hero="lower"]', { y: -40, autoAlpha: 0, duration: 0.45 }, 0)
      .to('[data-hero="foot-out"]', { autoAlpha: 0, duration: 0.25 }, 0)
      .to('[data-hero="content"]', { y: () => -window.innerHeight * 0.1, duration: 1 }, 0)
      .to('[data-hero="label-out"]', { autoAlpha: 0, duration: 0.3 }, 0.35)
      .to('[data-hero="sink"]', { opacity: 1, duration: 0.6 }, 0.4)
      // Once the water has gone dark, hide the video layer itself. At fractional display scales
      // (125%, 150%) its composited layer can round a device pixel past the overlay and leave a
      // one-pixel line of footage at the hero's bottom edge after the pin releases.
      .to('[data-hero="media"]', { autoAlpha: 0, duration: 0.12 }, 0.88);
    gsap.utils.toArray<HTMLElement>('[data-hero="mask"]').forEach((mask, i) => {
      exit.to(mask, { x: () => (window.innerWidth * (DRIFT[i] ?? 0)) / 100, duration: 1 }, 0);
      exit.to(mask, { autoAlpha: 0, duration: 0.35 }, 0.5 + i * 0.05);
    });
  });

  // Plays while on screen and the tab is visible; reduced motion waits for the play button.
  useEffect(() => {
    const v = video.current;
    if (!v || failed) return;
    const sync = () => setPlaying(!v.paused);
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    let onScreen = true;
    const update = () => {
      if (userPaused.current || (reduced && v.paused) || !onScreen || document.hidden) v.pause();
      else void v.play().catch(() => setPlaying(false));
    };
    const io = new IntersectionObserver(([entry]) => {
      onScreen = !!entry?.isIntersecting;
      update();
    });
    io.observe(v);
    document.addEventListener('visibilitychange', update);
    update();
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', update);
      v.removeEventListener('play', sync);
      v.removeEventListener('pause', sync);
    };
  }, [failed, reduced]);

  const togglePlayback = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      void v.play().catch(() => undefined);
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  const scrollToWork = (e: MouseEvent<HTMLElement>) => {
    e.preventDefault();
    document.getElementById('work')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  };

  return (
    <section
      ref={root}
      data-nav="light"
      aria-labelledby="hero-title"
      className="on-night relative isolate flex h-svh min-h-136 flex-col overflow-hidden bg-[#03141b] text-bone"
    >
      {/* Media layer. The poster (and the fallback image) keep the scene if video cannot play. */}
      <div data-hero="media" aria-hidden="true" className="absolute inset-0 -z-20 origin-[50%_35%] will-change-transform">
        {failed ? (
          <img src={heroVideo.poster} alt="" className="h-full w-full object-cover" />
        ) : (
          <video
            ref={video}
            className="hero-video h-full w-full object-cover"
            src={src}
            poster={heroVideo.poster}
            autoPlay={!reduced}
            muted
            loop
            playsInline
            preload="metadata"
            tabIndex={-1}
            onError={() => setFailed(true)}
          />
        )}
      </div>

      {/* Grade and readability: deep navy on the copy side, a soft vignette, a darker floor. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(2_12_18/0.78)_0%,rgb(2_12_18/0.42)_42%,rgb(2_12_18/0.08)_72%),linear-gradient(0deg,rgb(3_10_14/0.75)_0%,transparent_34%),radial-gradient(120%_90%_at_70%_20%,transparent_40%,rgb(2_8_12/0.55)_100%)]"
      />
      <div data-hero="sink" aria-hidden="true" className="absolute inset-0 -z-10 bg-night opacity-0" />

      <div
        data-hero="content"
        className="wrap flex flex-1 flex-col justify-end pb-[clamp(calc(var(--spacing)*22),11vh,calc(var(--spacing)*34))] pt-[calc(var(--nav-h)+var(--spacing)*12)]"
      >
        <p data-hero="label-out" className="line-mask mb-6 md:mb-8">
          <span data-hero="label" className="line-inner label flex items-center gap-3 text-bone/80">
            <span aria-hidden="true" className="size-1.5 bg-cobalt" />
            Independent Digital Studio
          </span>
        </p>

        <h1 id="hero-title" className="display max-w-[16ch] md:max-w-none">
          {HEADING.map((line, i) => (
            <span key={line} data-hero="mask" className="line-mask will-change-transform">
              <span
                data-hero="line"
                className={`line-inner ${i === 1 ? 'md:pl-[1.1em]' : ''} ${i === 2 ? 'text-[0.62em] leading-[1.15] text-cobalt-soft' : ''}`}
              >
                <Strike text={line} />
                {i < HEADING.length - 1 ? ' ' : ''}
              </span>
            </span>
          ))}
        </h1>

        <div data-hero="lower" className="mt-8 grid gap-8 md:mt-12 md:grid-cols-12 md:items-end">
          <p data-hero="desc" className="lede max-w-[38ch] text-bone/85 md:col-span-5">
            Websites, landing pages and interfaces for Malaysian small businesses, designed and built from scratch. No templates.
          </p>
          <div data-hero="cta" className="flex flex-wrap gap-3 md:col-span-7 md:justify-end">
            <CTAButton href="#work" onClick={scrollToWork} variant="solid-light" size="lg" icon="right">
              Explore Our Work
            </CTAButton>
            <CTAButton to="/contact" variant="outline-light" size="lg" icon="up-right">
              Start a Project
            </CTAButton>
          </div>
        </div>
      </div>

      <div data-hero="foot-out" className="absolute inset-x-0 bottom-0">
        <div data-hero="foot" className="wrap flex items-center justify-between gap-4 pb-6 text-bone/65">
          <span className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="label hidden sm:inline">{site.location}</span>
            <MotionToggle className="text-bone/65 hover:text-bone" />
          </span>
          <span className="flex items-center gap-5">
            {!failed && (
              <button
                type="button"
                onClick={togglePlayback}
                className="grid size-8 place-items-center border border-bone/25 text-bone/80 transition-colors hover:border-bone hover:text-bone"
                aria-label={playing ? 'Pause background video' : 'Play background video'}
                data-cursor="link"
              >
                {playing ? <Pause className="size-3.5" strokeWidth={1.5} /> : <Play className="size-3.5" strokeWidth={1.5} />}
              </button>
            )}
            <span className="label hidden items-center gap-3 sm:flex">
              Scroll
              <span aria-hidden="true" className="relative block h-6 w-[var(--hairline)] overflow-hidden bg-bone/20">
                <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_cubic-bezier(0.76,0,0.18,1)_infinite] bg-bone" />
              </span>
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
