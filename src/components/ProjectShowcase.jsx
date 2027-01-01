import React from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../data/projects';
import ProjectIllustration from './ProjectIllustration';
import './ProjectShowcase.css';

export default function ProjectShowcase() {
  return (
    <section id="projects" className="projects-section">
      <div className="projects-toolbar">
        <span className="projects-heading">Projects</span>
      </div>

      <div className="grid-plates">
        {PROJECTS.map((p) => (
          <Link key={p.path} to={`/${p.path}`} className="card-plate card-solid-blue">
            <div className="solid-blue-art">
              <ProjectIllustration
                kind={p.artKind}
                width={460}
                height={190}
                transparentBg
                inkColor="var(--plate-ink)"
              />
            </div>
            <div className="solid-blue-footer">
              <div className="card-title">{p.title}</div>
              <div className="card-desc">{p.description}</div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
