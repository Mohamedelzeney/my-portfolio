import { createServerFn } from "@tanstack/react-start";
import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { createPublicSupabase } from "@/lib/supabase-public.server";
import { assertAdmin } from "@/lib/admin.server";

export type Certificate = {
  id: string;
  title: string;
  organization: string;
  issue_date: string;
  image_url: string;
  credential_url: string | null;
};

const COLS = "id, title, organization, issue_date, image_url, credential_url";

const schema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(1, "Title is required").max(160),
  organization: z.string().trim().min(1, "Organization is required").max(160),
  issue_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Issue date is required"),
  image_url: z.string().trim().max(500),
  credential_url: z.string().trim().url().max(500).nullable(),
});

export const listCertificates = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicSupabase();
  const { data, error } = await supabase
    .from("certificates")
    .select(COLS)
    .order("issue_date", { ascending: false });
  if (error) {
    console.error("[certificates] list failed", error);
    return [] as Certificate[];
  }
  return (data ?? []) as Certificate[];
});

export const certificatesQuery = queryOptions<Certificate[]>({
  queryKey: ["certificates"],
  queryFn: () => listCertificates(),
  staleTime: 60_000,
});

export const saveCertificate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => schema.parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { id, ...fields } = data;
    if (!id && !fields.image_url) throw new Error("Certificate image is required.");
    const { error } = id
      ? await context.supabase
          .from("certificates")
          .update({ ...fields, updated_at: new Date().toISOString() })
          .eq("id", id)
      : await context.supabase.from("certificates").insert(fields);
    if (error) {
      console.error("[certificates] save failed", error);
      throw new Error("Could not save the certificate.");
    }
    return { ok: true };
  });

export const deleteCertificate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    await assertAdmin(context.supabase, context.userId);
    const { error } = await context.supabase.from("certificates").delete().eq("id", data.id);
    if (error) {
      console.error("[certificates] delete failed", error);
      throw new Error("Could not delete the certificate.");
    }
    return { ok: true };
  });
