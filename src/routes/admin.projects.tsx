import { createFileRoute, redirect } from "@tanstack/react-router";

/** Convenience alias: /admin/projects opens the projects dashboard at /admin. */
export const Route = createFileRoute("/admin/projects")({
  beforeLoad: () => {
    throw redirect({ to: "/admin" });
  },
});
