import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/site/Nav";
import { Hero } from "@/components/site/Hero";
import { About } from "@/components/site/About";
import { Skills } from "@/components/site/Skills";
import { Projects } from "@/components/site/Projects";
import { Experience } from "@/components/site/Experience";
import { Education } from "@/components/site/Education";
import { Certification } from "@/components/site/Certification";
import { Contact } from "@/components/site/Contact";
import { Footer } from "@/components/site/Footer";
import { publicProjectsQuery } from "@/lib/projects.queries";
import { certificatesQuery } from "@/lib/certificates.functions";

const TITLE = "Mohamed Elzeny | Front-End Developer";
const DESCRIPTION =
  "Portfolio of Mohamed Elzeny, a Front-End Developer focused on building modern, responsive, and engaging web experiences.";

export const Route = createFileRoute("/")({
  component: Index,
  loader: ({ context }) =>
    Promise.all([
      context.queryClient.ensureQueryData(publicProjectsQuery),
      context.queryClient.ensureQueryData(certificatesQuery),
    ]),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "author", content: "Mohamed Elzeny" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Mohamed Elzeny",
          jobTitle: "Front-End Developer",
          email: "mailto:mohamed.elzeney1@gmail.com",
          alumniOf: "Damietta University",
          sameAs: [
            "https://github.com/Mohamedelzeney",
            "https://www.linkedin.com/in/mohamed-elzeny-83958a33b",
            "https://www.instagram.com/mohamed.elzeney/",
          ],
        }),
      },
    ],
  }),
});

function Index() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden">
      <Nav />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Education />
        <Certification />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
