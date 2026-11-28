import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createPublicSupabase } from "@/lib/supabase-public.server";
import { assertAdmin } from "@/lib/admin.server";
import type { PortfolioProject } from "@/lib/projects.types";

const PROJECT_COLUMNS =
  "id, title, slug, subtitle, description, technologies, live_url, github_url, image_url, featured, display_order";

const projectSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, "Slug may contain lowercase letters, numbers and dashes only."),
  subtitle: z.string().trim().max(120).nullable(),
  description: z.string().trim().max(4000),
  technologies: z.array(z.string().trim().min(1).max(60)).max(30),
  live_url: z.string().trim().url().max(500).nullable(),
  github_url: z.string().trim().url().max(500).nullable(),
  image_url: z.string().trim().max(500).nullable(),
  featured: z.boolean(),
  display_order: z.number().int().min(0).max(9999),
});

export const listProjects = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicSupabase();
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_COLUMNS)
    .order("featured", { ascending: false })
    .order("display_order", { ascending: true });

  if (error) {
    console.error("[projects] public list failed", error);
    return [] as PortfolioProject[];
  }
  return (data ?? []) as PortfolioProject[];
});

export const listProjectsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("projects")
      .select(PROJECT_COLUMNS)
      .order("display_order", { ascending: true });
    if (error) throw new Error("Could not load projects.");
    return (data ?? []) as PortfolioProject[];
  });

export const saveProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => projectSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { id, ...fields } = data;
    const query = id
      ? context.supabase.from("projects").update(fields).eq("id", id)
      : context.supabase.from("projects").insert(fields);
    const { error } = await query;
    if (error) {
      console.error("[projects] save failed", error);
      throw new Error(
        error.code === "23505" || error.code === "23514"
          ? "That slug is already used by another project."
          : "Could not save the project.",
      );
    }
    return { ok: true };
  });

export const deleteProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("projects").delete().eq("id", data.id);
    if (error) {
      console.error("[projects] delete failed", error);
      throw new Error("Could not delete the project.");
    }
    return { ok: true };
  });

const uploadSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  contentType: z.string().trim().regex(/^image\/(png|jpeg|jpg|webp|avif|gif)$/),
});

/** Creates a short-lived signed upload URL for the private project-images bucket. */
export const createImageUploadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => uploadSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const ext = (data.filename.split(".").pop() ?? "png").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `projects/${crypto.randomUUID()}.${ext || "png"}`;
    const { data: signed, error } = await context.supabase.storage
      .from("project-images")
      .createSignedUploadUrl(path);
    if (error || !signed) {
      console.error("[projects] signed upload url failed", error);
      throw new Error("Could not start the image upload.");
    }
    return { path, token: signed.token };
  });
