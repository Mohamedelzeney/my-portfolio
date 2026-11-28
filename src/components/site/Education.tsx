import { GraduationCap } from "lucide-react";
import { Section, SectionHeading } from "./Section";
import { Reveal } from "./Reveal";

export function Education() {
  return (
    <Section id="education">
      <div className="grid gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-16">
        <SectionHeading index="05" label="Academic" title="Education" />

        <Reveal delay={100}>
          <article className="relative border border-border bg-card/40 p-6 sm:p-8">
            <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-crimson/80 to-transparent" />
            <GraduationCap className="size-6 text-crimson" strokeWidth={1.5} />
            <h3 className="mt-5 font-display text-xl font-bold tracking-tight sm:text-2xl">
              Damietta University
            </h3>
            <p className="mt-2 text-sm font-medium">Faculty of Computers and Information</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Bachelor's Degree in Computer Science / Information Technology
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-4">
              <span className="label-xs text-crimson">2024 – 2028</span>
              <span className="label-xs">Damietta, Egypt</span>
            </div>
          </article>
        </Reveal>
      </div>
    </Section>
  );
}
