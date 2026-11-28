import { ArrowDown, FileText } from "lucide-react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Section, SectionHeading } from "./Section";
import { Reveal } from "./Reveal";
import { formatFileSize, publishedCvQuery } from "@/lib/cv.functions";

export function DownloadCv() {
  const { data: cv } = useSuspenseQuery(publishedCvQuery);
  // Hidden entirely while nothing is published or the section is disabled.
  if (!cv) return null;

  const size = formatFileSize(cv.file_size);

  return (
    <Section id="cv">
      <SectionHeading
        index="07"
        label="Resume"
        title={cv.title}
        description={cv.description}
      />
      <Reveal delay={120}>
        <div
          className="surface-panel mt-10 flex flex-col gap-6 border border-border p-6 transition-colors duration-500 hover:border-crimson/45 sm:flex-row sm:items-center sm:justify-between sm:p-8"
          style={{
            backgroundImage:
              "linear-gradient(120deg, color-mix(in oklab, var(--wine) 22%, transparent), transparent 55%)",
          }}
        >
          <div className="flex items-start gap-4">
            <FileText className="mt-1 size-8 shrink-0 text-crimson" strokeWidth={1.4} />
            <div>
              <p className="font-display text-lg font-semibold tracking-tight sm:text-xl">
                Curriculum Vitae
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                PDF{size ? ` · ${size}` : ""}
                {cv.file_label ? ` · ${cv.file_label}` : ""}
              </p>
            </div>
          </div>
          <a
            href="/api/public/cv"
            download="Mohamed_Elzeny_CV.pdf"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all duration-300 hover:brightness-110"
          >
            {cv.button_text}
            <ArrowDown className="size-4" strokeWidth={1.75} />
          </a>
        </div>
      </Reveal>
    </Section>
  );
}
