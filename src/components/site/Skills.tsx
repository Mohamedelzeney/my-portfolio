import { Section, SectionHeading } from "./Section";
import { Reveal, useInView } from "./Reveal";
import { softSkills, technicalSkills } from "@/lib/site-data";

function SkillBar({ name, level, delay }: { name: string; level: number; delay: number }) {
  const { ref, inView } = useInView<HTMLLIElement>(0.4);

  return (
    <li ref={ref} className="py-4">
      <div className="flex items-baseline justify-between gap-4">
        <span className="min-w-0 truncate font-display text-sm font-semibold tracking-tight">
          {name}
        </span>
        <span className="label-xs shrink-0 text-crimson">{level}%</span>
      </div>
      <div className="mt-3 h-[3px] w-full bg-border/80">
        <div
          className="h-full transition-[width] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{
            width: inView ? `${level}%` : "0%",
            transitionDelay: `${delay}ms`,
            background: "linear-gradient(90deg, var(--wine), var(--crimson))",
          }}
        />
      </div>
    </li>
  );
}

export function Skills() {
  return (
    <Section id="skills">
      <SectionHeading index="02" label="Capabilities" title="Skills & Expertise" />

      <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-16">
        <div>
          <h3 className="label-xs">Technical Skills</h3>
          <ul className="mt-4 divide-y divide-border/70 border-y border-border/70">
            {technicalSkills.map((skill, i) => (
              <SkillBar key={skill.name} {...skill} delay={i * 90} />
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            These percentages are visual self-assessments only — not certifications or objective
            measurements.
          </p>
        </div>

        <div>
          <h3 className="label-xs">Soft Skills</h3>
          <ul className="mt-4 flex flex-col border-t border-border/70">
            {softSkills.map((skill, i) => (
              <Reveal as="li" key={skill} delay={i * 60} className="border-b border-border/70">
                <div className="group flex items-center gap-4 py-3.5 transition-colors duration-300 hover:text-crimson">
                  <span className="label-xs w-8 shrink-0 transition-colors group-hover:text-crimson">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0 font-display text-base font-medium tracking-tight sm:text-lg">
                    {skill}
                  </span>
                  <span className="ml-auto h-px w-0 bg-crimson transition-all duration-500 group-hover:w-10" />
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
