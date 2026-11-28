import { ArrowUpRight, Github } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Section, SectionHeading } from "./Section";
import { Reveal } from "./Reveal";
import { publicProjectsQuery } from "@/lib/projects.queries";
import { projectImageSrc } from "@/lib/project-image";

export function Projects() {
  const { data } = useSuspenseQuery(publicProjectsQuery);
  const [featured, ...rest] = data;

  return (
    <Section id="projects">
      <SectionHeading
        index="03"
        label="Projects"
        title="Selected Work"
        description="A selection of projects where design, responsiveness, and functionality come together."
      />

      {featured ? (
        <Reveal delay={100} className="mt-12">
          <article className="group grid gap-8 border border-border bg-card/40 p-5 transition-all duration-500 hover:-translate-y-1 hover:border-crimson/45 sm:p-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
            {projectImageSrc(featured.image_url) ? (
              <div className="relative overflow-hidden rounded-t-2xl rounded-b-sm border border-border/80 bg-surface">
                <img
                  src={projectImageSrc(featured.image_url) ?? ""}
                  alt={`${featured.title}${featured.subtitle ? ` — ${featured.subtitle}` : ""} screenshot`}
                  loading="lazy"
                  className="aspect-16/10 w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px w-0 bg-crimson transition-all duration-700 group-hover:w-full" />
              </div>
            ) : null}

            <div className="flex flex-col">
              <span className="label-xs text-crimson">Featured Project</span>
              <h3 className="mt-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
                {featured.title}
                {featured.subtitle ? (
                  <span className="text-muted-foreground"> | {featured.subtitle}</span>
                ) : null}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                {featured.description}
              </p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {featured.technologies.map((tech) => (
                  <li
                    key={tech}
                    className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                {featured.live_url ? (
                  <a
                    href={featured.live_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all duration-300 hover:brightness-110"
                  >
                    View Live Project
                    <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                ) : null}
                {featured.github_url ? (
                  <a
                    href={featured.github_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="link-underline inline-flex w-fit items-center gap-2 text-sm font-semibold"
                  >
                    <Github className="size-4" strokeWidth={1.5} />
                    Source Code
                  </a>
                ) : null}
              </div>
            </div>
          </article>
        </Reveal>
      ) : null}

      {rest.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {rest.map((project, i) => (
            <Reveal key={project.id} delay={i * 100}>
              <article className="group flex h-full flex-col border border-border p-6 transition-all duration-500 hover:-translate-y-1 hover:border-crimson/45">
                <h3 className="font-display text-lg font-semibold tracking-tight">
                  {project.title}
                  {project.subtitle ? (
                    <span className="text-muted-foreground"> | {project.subtitle}</span>
                  ) : null}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {project.description}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  {project.live_url ? (
                    <a
                      href={project.live_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="link-underline inline-flex w-fit items-center gap-2 text-sm font-semibold text-crimson"
                    >
                      View Live Project <ArrowUpRight className="size-4" />
                    </a>
                  ) : null}
                  {project.github_url ? (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="link-underline inline-flex w-fit items-center gap-2 text-sm font-semibold"
                    >
                      <Github className="size-4" strokeWidth={1.5} /> Source Code
                    </a>
                  ) : null}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      ) : null}
    </Section>
  );
}
