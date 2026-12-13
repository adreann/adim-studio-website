import { HeroSection } from '../sections/HeroSection';
import { ServicesSection } from '../sections/ServicesSection';
import { ProjectsSection } from '../sections/ProjectsSection';
import { usePageMeta } from '../hooks/usePageMeta';

/** Exactly three sections: hero, services, selected projects. */
export function Home() {
  usePageMeta('/');

  return (
    <>
      <HeroSection />
      <ServicesSection />
      <ProjectsSection />
    </>
  );
}
