import { BadgeCheck, ArrowUpRight } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Section, SectionHeading } from "./Section";
import { Reveal } from "./Reveal";
import { certificatesQuery } from "@/lib/certificates.functions";
import { projectImageSrc } from "@/lib/project-image";

function formatDate(value: string) {
  const [y, m] = value.split("-").map(Number);
  return new Date(Date.UTC(y ?? 2000, (m || 1) - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function Certification() {
  const { data: certificates } = useSuspenseQuery(certificatesQuery);
  if (certificates.length === 0) return null;

  return (
    <Section id="certificates">
      <SectionHeading index="06" label="Credentials" title="Certification" />

      <div className="mt-10 space-y-6">
        {certificates.map((cert, i) => {
          const img = projectImageSrc(cert.image_url || null);
          return (
            <Reveal key={cert.id} delay={100 + i * 80}>
              <article
                className="group grid gap-6 border border-border p-6 transition-all duration-500 hover:border-crimson/45 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-8"
                style={{
                  backgroundImage:
                    "linear-gradient(120deg, color-mix(in oklab, var(--wine) 22%, transparent), transparent 55%)",
                }}
              >
                {img ? (
                  <img
                    src={img}
                    alt={cert.title}
                    loading="lazy"
                    className="h-auto max-h-48 w-full max-w-xs border border-border object-contain sm:w-40"
                  />
                ) : (
                  <BadgeCheck className="size-8 text-crimson" strokeWidth={1.4} />
                )}
                <div className="min-w-0">
                  <span className="label-xs">
                    {cert.organization} · {formatDate(cert.issue_date)}
                  </span>
                  <h3 className="mt-2 font-display text-lg font-semibold tracking-tight sm:text-xl">
                    {cert.title}
                  </h3>
                </div>
                {cert.credential_url ? (
                  <a
                    href={cert.credential_url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="inline-flex w-fit items-center gap-2 rounded-full border border-crimson/60 px-5 py-2.5 text-sm font-semibold text-crimson transition-colors duration-300 hover:bg-primary hover:text-primary-foreground"
                  >
                    Verify Credential
                    <ArrowUpRight className="size-4" />
                  </a>
                ) : null}
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
