import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/gsap';

export interface LoopVideoHandle {
  play: () => void;
  pause: () => void;
}

interface Props {
  src: string;
  className?: string;
  /** 'view': plays while on screen. 'manual': parent calls play()/pause() (e.g. on hover). */
  mode?: 'view' | 'manual';
}

/**
 * A muted decorative loop that only downloads once it is near the viewport and pauses off screen.
 * Reduced-motion users get the first frame only.
 */
export const LoopVideo = forwardRef<LoopVideoHandle, Props>(function LoopVideo(
  { src, className = '', mode = 'view' },
  ref,
) {
  const el = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const inView = useRef(false);

  useImperativeHandle(ref, () => ({
    play: () => {
      if (!prefersReducedMotion() && el.current) void el.current.play().catch(() => undefined);
    },
    pause: () => el.current?.pause(),
  }));

  useEffect(() => {
    const v = el.current;
    if (!v) return;
    const nearIo = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setNear(true);
          nearIo.disconnect();
        }
      },
      { rootMargin: '600px 0px' },
    );
    const viewIo = new IntersectionObserver(([e]) => {
      inView.current = !!e?.isIntersecting;
      if (!inView.current) v.pause();
      else if (mode === 'view' && !prefersReducedMotion()) void v.play().catch(() => undefined);
    });
    nearIo.observe(v);
    viewIo.observe(v);
    return () => {
      nearIo.disconnect();
      viewIo.disconnect();
    };
  }, [mode]);

  return (
    <video
      ref={el}
      className={className}
      // #t= shows a representative frame instead of a (often black) first frame before playback.
      src={near ? `${src}#t=1.5` : undefined}
      crossOrigin="anonymous"
      muted
      loop
      playsInline
      preload={near ? 'metadata' : 'none'}
      aria-hidden="true"
      tabIndex={-1}
      onLoadedData={(e) => {
        if (mode === 'view' && inView.current && !prefersReducedMotion()) void e.currentTarget.play().catch(() => undefined);
      }}
    />
  );
});
