import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import projectsData from "../data/projects.json";
import RevealOnView from "@/components/RevealOnView";
import SectionHeader from "@/components/SectionHeader";
import ProofLinks, { type ProofLink } from "@/components/ProofLinks";
import { prefetchRoute } from "@/lib/routePrefetch";

type ProjectsProps = {
  /** Projects page: show every group, including earlier web work. */
  hideLabel?: boolean;
  animateOnView?: boolean;
};

type Project = {
  id: string;
  title: string;
  group: "ml" | "systems" | "web";
  stack: string[];
  summary: string;
  facts: string[];
  links: ProofLink[];
};

const GROUPS: { key: Project["group"]; title: string }[] = [
  { key: "ml", title: "machine learning" },
  { key: "systems", title: "systems" },
  { key: "web", title: "earlier web work" },
];

const ProjectCard = ({ project }: { project: Project }) => (
  <article className="hud-frame flex flex-col p-5">
    <h4 className="font-mono text-[15px] font-medium text-foreground">
      <a
        href={project.links[0]?.href}
        target="_blank"
        rel="noopener noreferrer"
        className="transition-colors hover:text-accent"
      >
        {project.title}
      </a>
    </h4>
    <p className="mt-1 font-mono text-[11px] text-muted-foreground/80">
      {project.stack.join(" · ")}
    </p>
    <p className="mt-3 flex-1 text-[13px] leading-relaxed text-muted-foreground">
      {project.summary}
    </p>
    {project.facts.length > 0 && (
      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
        {project.facts.map((fact) => (
          <span key={fact} className="fact">
            {fact}
          </span>
        ))}
      </div>
    )}
    <ProofLinks links={project.links} className="mt-4" />
  </article>
);

const Projects = ({ hideLabel, animateOnView = false }: ProjectsProps) => {
  const isProjectsPage = Boolean(hideLabel);
  const projects = projectsData as unknown as Project[];
  const groups = GROUPS.filter((g) => isProjectsPage || g.key !== "web");

  const content = (
    <div>
      <SectionHeader index="02" title="projects" className="mb-8" />

      <p className="max-w-2xl text-[14px] leading-relaxed text-muted-foreground">
        Each project links to its source; versions are the latest tagged release.
      </p>

      {groups.map((group) => {
        const items = projects.filter((p) => p.group === group.key);
        if (!items.length) return null;
        return (
          <div key={group.key} className="mt-10">
            <p className="mono-label mb-4">
              {group.title} <span className="text-muted-foreground/50">/ {items.length}</span>
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {items.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          </div>
        );
      })}

      {!isProjectsPage && (
        <div className="mt-8">
          <Link
            to="/projects"
            onMouseEnter={() => prefetchRoute("/projects")}
            className="hover-lift-sm group inline-flex items-center gap-2 border border-border px-4 py-2 font-mono text-xs text-foreground hover:border-accent/50"
          >
            all projects, including earlier web work
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <section id="projects" className="py-14 md:py-16 relative scroll-offset">
      <div className="container-page">
        {animateOnView ? <RevealOnView amount={0.05}>{content}</RevealOnView> : content}
      </div>
    </section>
  );
};

export default Projects;
