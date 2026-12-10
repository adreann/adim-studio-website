import type { ElementType, ReactNode } from 'react';

interface Props {
  lines: ReactNode[];
  as?: ElementType;
  className?: string;
  lineClassName?: string;
  /** Reveal hook marker; see usePageReveal. */
  reveal?: boolean;
  id?: string;
}

/**
 * Renders intentional line breaks, each inside its own mask, so a heading can rise line by line.
 * Screen readers get one continuous heading.
 */
export function SplitLines({ lines, as: Tag = 'h2', className, lineClassName = '', reveal = true, id }: Props) {
  return (
    <Tag className={className} data-reveal={reveal ? 'lines' : undefined} id={id}>
      {lines.map((line, i) => (
        <span key={i} className={`line-mask ${lineClassName}`}>
          <span className="line-inner">
            {line}
            {i < lines.length - 1 ? ' ' : ''}
          </span>
        </span>
      ))}
    </Tag>
  );
}
