export type PortfolioProject = {
  id: string;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string;
  technologies: string[];
  live_url: string | null;
  github_url: string | null;
  image_url: string | null;
  featured: boolean;
  display_order: number;
};

export type ProjectInput = {
  id?: string;
  title: string;
  slug: string;
  subtitle: string | null;
  description: string;
  technologies: string[];
  live_url: string | null;
  github_url: string | null;
  image_url: string | null;
  featured: boolean;
  display_order: number;
};

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
