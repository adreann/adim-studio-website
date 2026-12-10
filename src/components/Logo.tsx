/** ADIM Studio wordmark: a tight bold "ADIM", a cobalt square, and a light "Studio". */
export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-[0.35em] leading-none ${className}`}>
      <span className="text-[1.25rem] font-semibold tracking-[-0.06em]">ADIM</span>
      <span aria-hidden="true" className="inline-block size-[0.42em] translate-y-[-0.05em] bg-cobalt" />
      <span className="text-[1.25rem] font-light tracking-[-0.04em]">Studio</span>
    </span>
  );
}
