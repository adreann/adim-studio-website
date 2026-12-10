import { forwardRef } from 'react';
import type { Project } from '../../data/projects';
import { TapeCover, TapeSpine } from './TapeArt';

interface Props {
  project: Project;
  onClick: () => void;
  onHover: (on: boolean) => void;
}

/**
 * One case on the shelf: a zero-size 3D box with a spine face (front) and a cover face (its right
 * side). The shelf engine sets its transform; shade overlays light the faces as it turns.
 */
export const ProjectTape = forwardRef<HTMLButtonElement, Props>(function ProjectTape({ project, onClick, onHover }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      tabIndex={-1}
      aria-label={`${project.title}, ${project.category}`}
      onClick={onClick}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      className="shelf-tape absolute left-0 top-0 size-0 [transform-style:preserve-3d] will-change-transform"
      data-cursor="link"
    >
      <span className="shelf-face shelf-spine">
        <TapeSpine project={project} />
        <span data-shade="spine" className="shelf-shade" />
      </span>
      <span className="shelf-face shelf-cover">
        <TapeCover project={project} />
        <span data-shade="cover" className="shelf-shade" />
      </span>
    </button>
  );
});
