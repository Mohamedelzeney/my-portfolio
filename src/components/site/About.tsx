import { Section, SectionHeading } from "./Section";
import { Reveal } from "./Reveal";

const pillars = [
  { index: "01", label: "Curiosity" },
  { index: "02", label: "Creativity" },
  { index: "03", label: "Precision" },
  { index: "04", label: "Experience" },
];

export function About() {
  return (
    <Section id="about">
      <div className="grid gap-12 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
        <div>
          <SectionHeading index="01" label="About" title="About Me" />
          <Reveal delay={120} className="mt-8">
            <blockquote className="border-l border-crimson/70 pl-5 font-display text-xl leading-snug font-medium sm:text-2xl">
              I don't just build interfaces — I turn ideas into smooth, engaging digital
              experiences.
            </blockquote>
          </Reveal>
        </div>

        <div>
          <Reveal delay={80} className="space-y-5 text-sm leading-relaxed text-muted-foreground sm:text-base">
            <p>
              My story started with curiosity about how ideas turn into something people can
              actually see, use, and feel. That curiosity led me into Front-End Development, where I
              found the perfect balance between logic, creativity, and attention to detail.
            </p>
            <p>
              My USP is simple: I don't just build interfaces — I turn ideas into smooth, engaging
              digital experiences. I care about the details that make a product feel right, from
              clean and scalable code to responsive layouts and thoughtful interactions.
            </p>
          </Reveal>

          <ul className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-border bg-border sm:grid-cols-4">
            {pillars.map((pillar, i) => (
              <Reveal as="li" key={pillar.index} delay={120 + i * 80} className="bg-background">
                <div className="group px-4 py-6 transition-colors duration-300 hover:bg-surface">
                  <span className="label-xs text-crimson">{pillar.index} /</span>
                  <p className="mt-2 font-display text-sm font-semibold tracking-tight">
                    {pillar.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
