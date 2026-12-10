import type { CoverArt, Project } from '../../data/projects';

/** Colour sets for generated covers. All pass 4.5:1 for their text. */
export const TONES: Record<CoverArt['tone'], { bg: string; fg: string; accent: string; line: string }> = {
  ink: { bg: '#141414', fg: '#EDEBE6', accent: '#8FA4F2', line: 'rgba(237,235,230,.22)' },
  cobalt: { bg: '#1F3FB0', fg: '#FFFFFF', accent: '#0B0B0C', line: 'rgba(255,255,255,.3)' },
  paper: { bg: '#DEDAD1', fg: '#141414', accent: '#1F3FB0', line: 'rgba(20,20,20,.2)' },
  bone: { bg: '#F7F5F0', fg: '#141414', accent: '#1F3FB0', line: 'rgba(20,20,20,.18)' },
};

const CODES: Record<Project['category'], string> = {
  'Landing Pages': 'LP',
  'Business Websites': 'BW',
  'UI/UX Design': 'UX',
  'Campaign Websites': 'CW',
  Experiments: 'EX',
  'Web Apps': 'WA',
  'Portfolio Sites': 'PF',
};

export const categoryCode = (c: Project['category']) => CODES[c];

/** Abstract motif per project, drawn in the cover's accent colour. */
export function Motif({ motif, className = '' }: { motif: CoverArt['motif']; className?: string }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.2, vectorEffect: 'non-scaling-stroke' as const };
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {motif === 'grid' &&
        Array.from({ length: 16 }, (_, i) => {
          const x = (i % 4) * 25 + 3;
          const y = Math.floor(i / 4) * 25 + 3;
          const filled = [0, 5, 6, 10, 15].includes(i);
          return <rect key={i} x={x} y={y} width={19} height={19} {...common} fill={filled ? 'currentColor' : 'none'} />;
        })}
      {motif === 'orbit' && (
        <>
          {[46, 34, 22, 10].map((r) => (
            <circle key={r} cx={50} cy={50} r={r} {...common} />
          ))}
          <circle cx={84} cy={38} r={5} fill="currentColor" />
        </>
      )}
      {motif === 'bars' &&
        [62, 88, 40, 96, 54, 74, 30].map((h, i) => (
          <rect key={i} x={4 + i * 13.5} y={100 - h} width={8} height={h} {...common} fill={i === 3 ? 'currentColor' : 'none'} />
        ))}
      {motif === 'arc' &&
        [90, 70, 50, 30].map((r, i) => (
          <path key={r} d={`M ${100 - r} 100 A ${r} ${r} 0 0 1 100 ${100 - r}`} {...common} strokeWidth={i === 0 ? 2.4 : 1.2} />
        ))}
      {motif === 'stack' &&
        [0, 1, 2, 3].map((i) => (
          <rect key={i} x={6 + i * 9} y={8 + i * 18} width={60} height={36} {...common} fill={i === 3 ? 'currentColor' : 'none'} />
        ))}
      {motif === 'wave' &&
        [20, 38, 56, 74].map((y, i) => (
          <path key={y} d={`M0 ${y} C 25 ${y - 16}, 50 ${y + 16}, 75 ${y} S 100 ${y - 8}, 100 ${y}`} {...common} strokeWidth={i === 1 ? 2.4 : 1.2} />
        ))}
      {motif === 'type' && (
        <text x={50} y={78} textAnchor="middle" fontSize={78} fontWeight={300} fill="currentColor" style={{ letterSpacing: '-0.06em' }}>
          Aa
        </text>
      )}
      {motif === 'split' && (
        <>
          <rect x={4} y={4} width={92} height={92} {...common} />
          <path d="M4 96 L96 4 L96 96 Z" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

/** The front of the case (shown when a tape is pulled out). */
export function TapeCover({ project, className = '' }: { project: Project; className?: string }) {
  const t = TONES[project.art.tone];
  if (project.cover)
    return <img src={project.cover} alt="" className={`h-full w-full object-cover ${className}`} draggable={false} />;
  return (
    <div
      className={`flex h-full w-full flex-col justify-between p-[7%] ${className}`}
      style={{ background: t.bg, color: t.fg, containerType: 'inline-size' }}
    >
      <div className="flex items-center justify-between font-mono text-[5.2cqw] uppercase tracking-[0.08em]">
        <span>ADIM Studio</span>
        <span>{categoryCode(project.category)}</span>
      </div>
      <div>
        <Motif motif={project.art.motif} className="mb-[8%] w-[62%]" />
        <p className="text-[13.5cqw] font-medium leading-[0.92] tracking-[-0.05em]">{project.title}</p>
      </div>
      <div
        className="flex items-end justify-between border-t pt-[5%] font-mono text-[4.6cqw] uppercase tracking-[0.08em]"
        style={{ borderColor: t.line }}
      >
        <span>{project.category}</span>
        <span className="border px-[2.5%] py-[1%]" style={{ borderColor: t.fg }}>
          {project.status === 'placeholder' ? 'Open slot' : project.year}
        </span>
      </div>
      <span className="sr-only">{project.status === 'placeholder' ? 'Placeholder project' : ''}</span>
    </div>
  );
}

/** The narrow side of the case, title running vertically. */
export function TapeSpine({ project }: { project: Project }) {
  const t = TONES[project.art.tone];
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-between py-[38%]"
      style={{ background: t.bg, color: t.fg, containerType: 'inline-size' }}
    >
      <Motif motif={project.art.motif} className="w-[56%]" />
      <span
        className="max-h-[60%] overflow-hidden text-ellipsis whitespace-nowrap text-[27cqw] font-medium leading-none tracking-[-0.02em] [writing-mode:vertical-rl]"
        style={{ transform: 'rotate(180deg)' }}
      >
        {project.title}
      </span>
      <span className="flex flex-col items-center gap-[10cqw] font-mono text-[22cqw] uppercase tracking-[0.06em]">
        <span>{categoryCode(project.category)}</span>
        <span className="block size-[22cqw]" style={{ background: t.accent }} />
      </span>
    </div>
  );
}

/** Landscape plate for archive cards: same tone and motif as the case, set wide. */
export function ProjectThumb({ project, className = '' }: { project: Project; className?: string }) {
  const t = TONES[project.art.tone];
  const wide = project.thumb ?? project.cover;
  if (wide)
    return <img src={wide} alt="" loading="lazy" className={`h-full w-full object-cover object-top ${className}`} />;
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${className}`}
      style={{ background: t.bg, color: t.accent, containerType: 'inline-size' }}
    >
      <Motif motif={project.art.motif} className="h-[62%] w-auto transition-transform duration-[1.2s] ease-out-expo group-hover/proj:scale-[1.06]" />
      <span
        className="absolute left-[4%] top-[5%] font-mono text-[max(0.625rem,1.6cqw)] uppercase tracking-[0.08em]"
        style={{ color: t.fg }}
      >
        ADIM Studio / {categoryCode(project.category)}
      </span>
      {project.status === 'placeholder' && (
        <span
          className="absolute bottom-[5%] right-[4%] border px-2 py-1 font-mono text-[max(0.625rem,1.4cqw)] uppercase tracking-[0.08em]"
          style={{ color: t.fg, borderColor: t.fg }}
        >
          Open slot
        </span>
      )}
    </div>
  );
}
