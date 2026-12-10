import { useEffect } from 'react';
import { HeroSection } from '../sections/HeroSection';
import { ServicesSection } from '../sections/ServicesSection';
import { ProjectsSection } from '../sections/ProjectsSection';

/** Exactly three sections: hero, services, selected projects. */
export function Home() {
  useEffect(() => {
    document.title = 'ADIM Studio — Independent digital studio, Malaysia';
  }, []);

  return (
    <>
      <HeroSection />
      <ServicesSection />
      <ProjectsSection />
    </>
  );
}
