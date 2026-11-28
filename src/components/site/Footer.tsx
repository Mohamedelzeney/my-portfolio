import { ArrowUp } from "lucide-react";
import { socials } from "@/lib/site-data";

export function Footer() {
  return (
    <footer className="border-t border-border py-10">
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 sm:px-8 md:grid-cols-3 md:items-center">
        <p className="text-xs text-muted-foreground">
          © 2026 Mohamed Elzeny. All rights reserved.
        </p>

        <ul className="flex items-center gap-5 md:justify-center">
          {socials.map(({ name, href, icon: Icon }) => (
            <li key={name}>
              <a
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={name}
                className="block text-muted-foreground transition-colors duration-300 hover:text-crimson"
              >
                <Icon className="size-4" strokeWidth={1.5} />
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="group flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground md:justify-self-end"
        >
          <span className="label-xs group-hover:text-foreground">Back to top</span>
          <span className="grid size-8 place-items-center rounded-full border border-border transition-colors group-hover:border-crimson/60">
            <ArrowUp className="size-3.5" />
          </span>
        </button>
      </div>
    </footer>
  );
}
