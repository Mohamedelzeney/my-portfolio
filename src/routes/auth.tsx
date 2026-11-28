import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

const TITLE = "Admin Sign In | Mohamed Elzeny";
const DESCRIPTION = "Secure sign-in for the Mohamed Elzeny portfolio admin dashboard.";

export const Route = createFileRoute("/auth")({
  ssr: false,
  component: AuthPage,
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
  }),
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "busy" | "check-email">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setStatus("busy");
    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/admin" },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setStatus("check-email");
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
      }
      navigate({ to: "/admin", replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
      setStatus("idle");
    }
  };

  const field =
    "mt-2 w-full border-b border-border bg-transparent pb-2 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-crimson";

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-20">
      <div className="w-full max-w-sm">
        <span className="label-xs text-crimson">Admin</span>
        <h1 className="mt-3 font-display text-3xl font-bold tracking-tight">
          {mode === "signin" ? "Sign In" : "Create Admin Account"}
        </h1>

        {status === "check-email" ? (
          <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
            Check your inbox and confirm your email address, then sign in.
          </p>
        ) : (
          <form onSubmit={onSubmit} className="surface-panel mt-8 p-6">
            <div>
              <label htmlFor="admin-email" className="label-xs">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={field}
                placeholder="you@example.com"
              />
            </div>
            <div className="mt-6">
              <label htmlFor="admin-password" className="label-xs">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={field}
                placeholder="••••••••"
              />
            </div>
            {error ? <p className="mt-4 text-xs text-destructive">{error}</p> : null}
            <button
              type="submit"
              disabled={status === "busy"}
              className="mt-8 w-full rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition-all duration-300 hover:brightness-110 disabled:opacity-60"
            >
              {status === "busy" ? "Please wait…" : mode === "signin" ? "Sign In" : "Sign Up"}
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setStatus("idle");
            setError(null);
          }}
          className="link-underline mt-6 text-xs text-muted-foreground"
        >
          {mode === "signin" ? "Need an admin account? Sign up" : "Already registered? Sign in"}
        </button>
      </div>
    </main>
  );
}
