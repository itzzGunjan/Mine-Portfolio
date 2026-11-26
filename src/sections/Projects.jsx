import React from 'react';
import { Container } from '../components/Container';
import { ProjectGrid } from '../components/ProjectGrid';
import { SectionHeader } from '../components/SectionHeader';
import { usePublishedProjects } from '../lib/usePublishedProjects';
import { GitHubActivity } from './GitHubActivity';

export function Projects() {
  const { projects } = usePublishedProjects();
  return (
    <section id="projects" className="w-full scroll-mt-32 border-t border-text/10 bg-background py-24 md:py-32">
      <Container>
        <SectionHeader
          index="01"
          eyebrow="Selected Work"
          title="Projects"
          description="Agent evaluation, fine-tuning, LLM infrastructure and automation. Open any project for the problem, the build and the measured results."
          className="mb-12 md:mb-16"
        />

        {projects.length > 0 && <ProjectGrid projects={projects} limit={6} />}

        <GitHubActivity className="mt-24 md:mt-32" />
      </Container>
    </section>
  );
}
