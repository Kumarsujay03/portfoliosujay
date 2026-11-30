import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import projectsData from "../data/projects.json";
import RevealOnView from "@/components/RevealOnView";
import SectionHeader from "@/components/SectionHeader";
import ProofLinks, { type ProofLink } from "@/components/ProofLinks";
import SmartImage from "@/components/SmartImage";

const imgSrc = (file?: string, webp = false) => {
  if (!file) return null;
  const name = webp ? file.replace(/\.(png|jpe?g)$/i, ".webp") : file;
  if (webp && name === file) return null;
  return new URL(`../assets/project_img/${name}`, import.meta.url).href;
};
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
  image?: string;
};

const GROUPS: { key: Project["group"]; title: string }[] = [
  { key: "ml", title: "machine learning" },
  { key: "systems", title: "systems" },
  { key: "web", title: "earlier web work" },
];

const ProjectCard = ({ project }: { project: Project }) => (
  <article className="hud-frame group flex flex-col p-5">
    {project.image && (
      <div className="-mx-1 -mt-1 mb-4 aspect-[1200/627] overflow-hidden rounded-lg border border-border/60 bg-muted/30">
        <SmartImage
          src={imgSrc(project.image)!}
          webpSrc={imgSrc(project.image, true)}
          alt={`${project.title} cover`}
          className="block h-full w-full"
          imgClassName="block h-full w-full object-cover object-top grayscale transition-all duration-500 group-hover:grayscale-0"
        />
      </div>
    )}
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
      <SectionHeader index="05" title="projects" className="mb-8" />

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
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
            className="hover-lift-sm group inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 font-mono text-xs text-foreground hover:border-foreground/40"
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
