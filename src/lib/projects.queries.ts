import { queryOptions } from "@tanstack/react-query";
import { listProjects } from "@/lib/projects.functions";
import type { PortfolioProject } from "@/lib/projects.types";

export const publicProjectsQuery = queryOptions<PortfolioProject[]>({
  queryKey: ["projects", "public"],
  queryFn: () => listProjects(),
  staleTime: 60_000,
});
