import { ArrowUpRight } from "lucide-react";
import { socials } from "@/lib/site-data";

function go(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function Hero() {
  return (
    <section id="home" className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-32 md:pb-24">
      <div className="grid-texture pointer-events-none absolute inset-0 -z-10 opacity-[0.35] [mask-image:radial-gradient(70%_60%_at_50%_20%,black,transparent)]" />
      <div
        className="pointer-events-none absolute -top-40 right-[-10%] -z-10 size-[34rem] rounded-full opacity-60 blur-[120px]"
        style={{ background: "radial-gradient(circle, var(--wine), transparent 70%)" }}
      />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-5 sm:px-8 md:grid-cols-[1.05fr_0.95fr] md:gap-10 lg:gap-16">
        <div className="order-2 md:order-1">
          <p className="label-xs animate-rise flex items-center gap-3" style={{ animationDelay: "80ms" }}>
            <span className="h-px w-8 bg-crimson" />
            Front-End Developer
          </p>

          <h1
            className="animate-rise text-gradient-warm mt-5 font-display text-[clamp(2.6rem,11vw,5.5rem)] leading-[0.95] font-extrabold tracking-[-0.03em] uppercase"
            style={{ animationDelay: "160ms" }}
          >
            Mohamed
            <br />
            Elzeny
          </h1>

          <p
            className="animate-rise mt-6 max-w-lg font-display text-lg leading-snug font-medium text-foreground sm:text-2xl"
            style={{ animationDelay: "280ms" }}
          >
            Turning ideas into smooth, engaging digital experiences.
          </p>

          <p
            className="animate-rise mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base"
            style={{ animationDelay: "360ms" }}
          >
            I build modern, responsive, and user-focused web interfaces with clean code, thoughtful
            interactions, and attention to detail.
          </p>

          <div
            className="animate-rise mt-8 flex flex-wrap items-center gap-3"
            style={{ animationDelay: "440ms" }}
          >
            <button
              type="button"
              onClick={() => go("projects")}
              className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all duration-300 hover:brightness-110"
            >
              View My Work
              <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
            <button
              type="button"
              onClick={() => go("contact")}
              className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold transition-colors duration-300 hover:border-crimson/70 hover:text-crimson"
            >
              Let's Talk
            </button>
          </div>

          <ul
            className="animate-rise mt-10 flex items-center gap-5"
            style={{ animationDelay: "520ms" }}
          >
            {socials.map(({ name, href, icon: Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={name}
                  className="block text-muted-foreground transition-colors duration-300 hover:text-crimson"
                >
                  <Icon className="size-[1.15rem]" strokeWidth={1.5} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-rise order-1 md:order-2" style={{ animationDelay: "220ms" }}>
          <div className="relative mx-auto w-full max-w-sm md:max-w-none">
            <span className="label-xs absolute -top-6 left-0 hidden md:block">Damietta · Egypt</span>
            <div className="glow-crimson group relative overflow-hidden rounded-t-[2rem] rounded-b-sm border border-border/80">
              <img
                src="/mohamed-elzeny.jpg"
                alt="Portrait of Mohamed Elzeny, front-end developer"
                width={640}
                height={640}
                loading="eager"
                className="aspect-4/5 w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <span className="label-xs">Junior Front-End</span>
              <span className="label-xs text-crimson">Open to work</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-14 w-full max-w-6xl px-5 sm:px-8">
        <button
          type="button"
          onClick={() => go("about")}
          className="group flex items-center gap-3 text-muted-foreground transition-colors hover:text-foreground"
        >
          <span className="relative block h-10 w-px overflow-hidden bg-border">
            <span className="animate-scroll-line absolute inset-0 block bg-crimson" />
          </span>
          <span className="label-xs group-hover:text-foreground">Scroll to explore</span>
        </button>
      </div>
    </section>
  );
}
