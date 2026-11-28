import React from 'react';
import { Container } from '../components/Container';
import { ProjectGrid } from '../components/ProjectGrid';
import { SectionHeader } from '../components/SectionHeader';
import { usePortfolioProjects } from '../lib/usePortfolioProjects';
import { GitHubActivity } from './GitHubActivity';

export function Projects() {
  const { projects } = usePortfolioProjects();
  return (
    <section id="projects" className="w-full scroll-mt-32 border-t border-text/10 bg-background py-24 md:py-32">
      <Container>
        <SectionHeader
          index="01"
          eyebrow="Selected Work"
          title="Projects"
          description="Agent evaluation, fine-tuning, LLM infrastructure and automation, newest first and pulled live from GitHub. Open any project for the problem, the build and the results."
          className="mb-12 md:mb-16"
        />

        {projects.length > 0 && <ProjectGrid projects={projects} limit={6} />}

        <GitHubActivity className="mt-24 md:mt-32" />
      </Container>
    </section>
  );
}
