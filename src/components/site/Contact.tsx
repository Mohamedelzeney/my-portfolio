import { useState } from "react";
import { Mail, Send, CheckCircle2, AlertCircle } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { Section } from "./Section";
import { Reveal } from "./Reveal";
import { EMAIL, socials } from "@/lib/site-data";
import { submitContact } from "@/lib/contact.functions";

type Errors = { name?: string; email?: string; message?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export function Contact() {
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const sendMessage = useServerFn(submitContact);

  const validate = () => {
    const next: Errors = {};
    if (values.name.trim().length < 2) next.name = "Please enter your name (2+ characters).";
    else if (values.name.trim().length > 100) next.name = "Name must be under 100 characters.";
    if (!EMAIL_RE.test(values.email.trim())) next.email = "Please enter a valid email address.";
    if (values.message.trim().length < 10) next.message = "Please write at least 10 characters.";
    else if (values.message.trim().length > 1000) next.message = "Message must be under 1000 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) {
      setStatus("error");
      return;
    }
    setStatus("sending");
    setServerError(null);
    try {
      await sendMessage({
        data: {
          name: values.name.trim(),
          email: values.email.trim(),
          message: values.message.trim(),
          website,
        },
      });
      setStatus("success");
      setValues({ name: "", email: "", message: "" });
    } catch (error) {
      console.error("[contact] submit failed", error);
      setServerError(
        error instanceof Error && error.message && error.message.length < 160
          ? error.message
          : "Something went wrong sending your message. Please try again.",
      );
      setStatus("error");
    }
  };

  const field =
    "mt-2 w-full border-b border-border bg-transparent pb-2 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-crimson";

  return (
    <Section id="contact">
      <div className="grid gap-12 md:grid-cols-[0.95fr_1.05fr] md:gap-16">
        <div>
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="label-xs text-crimson">07</span>
              <span className="h-px w-10 bg-border" />
              <span className="label-xs">Contact</span>
            </div>
            <h2 className="mt-4 font-display text-3xl leading-[1.05] font-bold tracking-tight sm:text-4xl md:text-5xl">
              Let's Build Something Great
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
              Have a project, idea, or opportunity in mind? I'd love to hear about it.
            </p>
          </Reveal>

          <Reveal delay={120} className="mt-10">
            <a
              href={`mailto:${EMAIL}`}
              className="link-underline inline-flex max-w-full items-center gap-3 text-sm font-medium break-all"
            >
              <Mail className="size-4 shrink-0 text-crimson" strokeWidth={1.5} />
              {EMAIL}
            </a>
            <ul className="mt-8 flex items-center gap-5 border-t border-border pt-6">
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
          </Reveal>
        </div>

        <Reveal delay={80}>
          <form onSubmit={onSubmit} noValidate className="surface-panel p-6 sm:p-8">
            <div>
              <label htmlFor="name" className="label-xs">
                Name
              </label>
              <input
                id="name"
                name="name"
                value={values.name}
                maxLength={100}
                onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
                placeholder="Your full name"
                className={field}
              />
              {errors.name ? (
                <p id="name-error" className="mt-2 text-xs text-destructive">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div className="mt-7">
              <label htmlFor="email" className="label-xs">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={values.email}
                maxLength={255}
                onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "email-error" : undefined}
                placeholder="you@example.com"
                className={field}
              />
              {errors.email ? (
                <p id="email-error" className="mt-2 text-xs text-destructive">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div className="mt-7">
              <label htmlFor="message" className="label-xs">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                value={values.message}
                maxLength={1000}
                onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
                aria-invalid={Boolean(errors.message)}
                aria-describedby={errors.message ? "message-error" : undefined}
                placeholder="Tell me about your project or opportunity…"
                className={`${field} resize-none`}
              />
              {errors.message ? (
                <p id="message-error" className="mt-2 text-xs text-destructive">
                  {errors.message}
                </p>
              ) : null}
            </div>

            {/* Honeypot: hidden from humans, catches bots. */}
            <div className="absolute h-0 w-0 overflow-hidden opacity-0" aria-hidden="true">
              <label htmlFor="website">Website</label>
              <input
                id="website"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={status === "sending"}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all duration-300 hover:brightness-110 disabled:opacity-60 sm:w-auto"
            >
              {status === "sending" ? "Sending…" : "Send Message"}
              <Send className="size-4" strokeWidth={1.75} />
            </button>

            <div aria-live="polite" className="mt-4">
              {status === "success" ? (
                <p className="flex items-start gap-2 text-xs leading-relaxed text-crimson">
                  <CheckCircle2 className="mt-px size-4 shrink-0" />
                  Thanks — your message was sent. I'll get back to you soon at the email you
                  provided.
                </p>
              ) : null}
              {status === "error" && Object.keys(errors).length > 0 ? (
                <p className="flex items-center gap-2 text-xs text-destructive">
                  <AlertCircle className="size-4 shrink-0" />
                  Please fix the highlighted fields.
                </p>
              ) : null}
              {status === "error" && serverError ? (
                <p className="flex items-start gap-2 text-xs leading-relaxed text-destructive">
                  <AlertCircle className="mt-px size-4 shrink-0" />
                  {serverError} You can also reach me directly at {EMAIL}.
                </p>
              ) : null}
            </div>
          </form>
        </Reveal>
      </div>
    </Section>
  );
}
