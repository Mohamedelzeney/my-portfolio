import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createPublicSupabase } from "@/lib/supabase-public.server";
import { assertAdmin } from "@/lib/admin.server";
import type { TablesInsert } from "@/integrations/supabase/types";

export const CV_BUCKET = "cv-files";
export const CV_MAX_BYTES = 5 * 1024 * 1024;

export type PublishedCv = {
  title: string;
  description: string;
  button_text: string;
  file_label: string | null;
  file_size: number | null;
  published_at: string | null;
};

export type CvSettings = {
  id: string;
  title: string;
  description: string;
  button_text: string;
  file_label: string | null;
  is_enabled: boolean;
  file_path: string | null;
  file_name: string | null;
  file_size: number | null;
  file_uploaded_at: string | null;
  published_title: string | null;
  published_description: string | null;
  published_button_text: string | null;
  published_file_label: string | null;
  published_is_enabled: boolean;
  published_file_path: string | null;
  published_file_name: string | null;
  published_file_size: number | null;
  published_at: string | null;
  updated_at: string;
};

export function formatFileSize(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Public read of the published CV snapshot only (drafts never leak). */
export const getPublishedCv = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicSupabase();
  const { data, error } = await supabase
    .from("cv_published")
    .select("title, description, button_text, file_label, file_size, published_at")
    .eq("is_enabled", true)
    .not("file_path", "is", null)
    .limit(1)
    .maybeSingle();
  if (error) {
    console.error("[cv] published read failed", error);
    return null;
  }
  return (data as PublishedCv | null) ?? null;
});

export const publishedCvQuery = queryOptions<PublishedCv | null>({
  queryKey: ["cv", "published"],
  queryFn: () => getPublishedCv(),
  staleTime: 60_000,
});

/** Full draft + published state for the admin panel. */
export const getCvSettings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data, error } = await context.supabase
      .from("cv_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error("[cv] admin read failed", error);
      throw new Error("Could not load CV settings.");
    }
    return (data as CvSettings | null) ?? null;
  });

const settingsSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  description: z.string().trim().min(10, "Description is required").max(500),
  button_text: z.string().trim().min(2, "Button text is required").max(40),
  file_label: z.string().trim().max(80).nullable(),
  is_enabled: z.boolean(),
  file: z
    .object({
      path: z.string().trim().min(1).max(400),
      name: z.string().trim().min(1).max(200),
      size: z.number().int().positive().max(CV_MAX_BYTES),
    })
    .optional(),
});

export const saveCvSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => settingsSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const fileFields = data.file
      ? {
          file_path: data.file.path,
          file_name: data.file.name,
          file_size: data.file.size,
          file_uploaded_at: new Date().toISOString(),
        }
      : {};
    const fields: TablesInsert<"cv_settings"> = {
      title: data.title,
      description: data.description,
      button_text: data.button_text,
      file_label: data.file_label || null,
      is_enabled: data.is_enabled,
      ...fileFields,
    };
    const { data: row } = await context.supabase
      .from("cv_settings")
      .select("id")
      .limit(1)
      .maybeSingle();
    const { error } = row?.id
      ? await context.supabase.from("cv_settings").update(fields).eq("id", row.id)
      : await context.supabase.from("cv_settings").insert(fields);
    if (error) {
      console.error("[cv] save failed", error);
      throw new Error("Could not save the CV settings.");
    }
    return { ok: true };
  });

/** Publishes the draft (settings + CV file) so the public section shows it. */
export const publishCv = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: row, error: readError } = await context.supabase
      .from("cv_settings")
      .select("*")
      .limit(1)
      .maybeSingle();
    if (readError || !row) {
      console.error("[cv] publish read failed", readError);
      throw new Error("Could not load CV settings.");
    }
    const settings = row as CvSettings;

    let filePath = settings.published_file_path;
    let fileName = settings.published_file_name;
    let fileSize = settings.published_file_size;

    // Copy the draft file into a stable published/ path so later replaces
    // or deletes of the draft never break the live download.
    if (settings.file_path && settings.file_path !== settings.published_file_path) {
      const safeName =
        (settings.file_name ?? "cv.pdf").replace(/[^a-zA-Z0-9._-]/g, "_").slice(-120) || "cv.pdf";
      const target = `published/${Date.now()}-${safeName}`;
      const { error: copyError } = await context.supabase.storage
        .from(CV_BUCKET)
        .copy(settings.file_path, target);
      if (copyError) {
        console.error("[cv] publish copy failed", copyError);
        throw new Error("Could not publish the CV file. Try uploading it again.");
      }
      filePath = target;
      fileName = settings.file_name;
      fileSize = settings.file_size;
    }

    const { error: updateError } = await context.supabase
      .from("cv_settings")
      .update({
        published_title: settings.title,
        published_description: settings.description,
        published_button_text: settings.button_text,
        published_file_label: settings.file_label,
        published_is_enabled: settings.is_enabled,
        published_file_path: filePath,
        published_file_name: fileName,
        published_file_size: fileSize,
        published_at: new Date().toISOString(),
      })
      .eq("id", settings.id);
    if (updateError) {
      console.error("[cv] publish failed", updateError);
      throw new Error("Could not publish the CV.");
    }
    return { ok: true };
  });

/** Deletes the draft CV file; the published version stays live until replaced. */
export const deleteCvFile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: row, error: readError } = await context.supabase
      .from("cv_settings")
      .select("id, file_path")
      .limit(1)
      .maybeSingle();
    if (readError || !row) {
      console.error("[cv] delete read failed", readError);
      throw new Error("Could not load CV settings.");
    }
    if (row.file_path) {
      const { error } = await context.supabase.storage.from(CV_BUCKET).remove([row.file_path]);
      if (error) console.error("[cv] file delete failed", error);
    }
    const { error: updateError } = await context.supabase
      .from("cv_settings")
      .update({ file_path: null, file_name: null, file_size: null, file_uploaded_at: null })
      .eq("id", row.id);
    if (updateError) {
      console.error("[cv] file clear failed", updateError);
      throw new Error("Could not remove the CV file.");
    }
    return { ok: true };
  });

/** Short-lived signed upload URL into the private cv-files bucket. */
const uploadSchema = z.object({ filename: z.string().trim().min(1).max(200) });

export const createCvUploadUrl = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => uploadSchema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const ext = (data.filename.split(".").pop() ?? "").toLowerCase();
    if (ext !== "pdf") throw new Error("Only PDF files are allowed.");
    const path = `uploads/${crypto.randomUUID()}.pdf`;
    const { data: signed, error } = await context.supabase.storage
      .from(CV_BUCKET)
      .createSignedUploadUrl(path);
    if (error || !signed) {
      console.error("[cv] signed upload url failed", error);
      throw new Error("Could not start the CV upload.");
    }
    return { path, token: signed.token };
  });

/** Signed preview URL for the current draft (or published) CV, admins only. */
export const getCvPreviewUrl = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { data: row, error } = await context.supabase
      .from("cv_settings")
      .select("file_path, published_file_path")
      .limit(1)
      .maybeSingle();
    if (error) {
      console.error("[cv] preview read failed", error);
      throw new Error("Could not load CV settings.");
    }
    const path = row?.file_path ?? row?.published_file_path ?? null;
    if (!path) return null;
    const { data: signed } = await context.supabase.storage.from(CV_BUCKET).createSignedUrl(path, 300);
    return signed?.signedUrl ?? null;
  });
