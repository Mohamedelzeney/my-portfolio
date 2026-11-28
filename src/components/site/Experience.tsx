import { Section, SectionHeading } from "./Section";
import { Reveal } from "./Reveal";

const responsibilities = [
  "Designed and developed modern, responsive web interfaces.",
  "Created user-friendly digital experiences.",
  "Worked with modern web design and front-end technologies.",
  "Gained practical experience through hands-on projects and training.",
];

export function Experience() {
  return (
    <Section id="experience">
      <SectionHeading index="04" label="Timeline" title="Experience" />

      <div className="mt-12 border-l border-border pl-6 sm:pl-10">
        <Reveal className="relative">
          <span className="absolute top-2 -left-[1.9rem] size-2.5 rounded-full bg-crimson sm:-left-[2.9rem]" />
          <h3 className="font-display text-xl font-bold tracking-tight sm:text-2xl">
            Web Designer Trainee
          </h3>
          <p className="mt-2 text-sm font-medium">
            NTI — National Telecommunication Institute
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Training Scholarship · Ministry of Communications and Information Technology (MCIT)
          </p>
          <ul className="mt-6 space-y-3">
            {responsibilities.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
                <span className="mt-2 h-px w-4 shrink-0 bg-crimson/80" />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
