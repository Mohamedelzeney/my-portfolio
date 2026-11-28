import { createFileRoute } from "@tanstack/react-router";

/**
 * Public CV download. Serves only the currently PUBLISHED, enabled CV file
 * with a professional attachment filename. Draft files are never reachable.
 */
export const Route = createFileRoute("/api/public/cv")({
  server: {
    handlers: {
      GET: async () => {
        const { createPublicSupabase } = await import("@/lib/supabase-public.server");
        const supabase = createPublicSupabase();
        const { data: cv, error: readError } = await supabase
          .from("cv_published")
          .select("file_path")
          .eq("is_enabled", true)
          .not("file_path", "is", null)
          .limit(1)
          .maybeSingle();
        if (readError) console.error("[cv] download read failed", readError);
        if (!cv?.file_path) return new Response("Not found", { status: 404 });

        if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
          console.error("[cv] SUPABASE_SERVICE_ROLE_KEY is not set");
          return new Response("CV download is not configured", { status: 503 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from("cv-files").download(cv.file_path);
        if (error || !data) {
          console.error("[cv] download failed", error);
          return new Response("Not found", { status: 404 });
        }

        return new Response(await data.arrayBuffer(), {
          headers: {
            "content-type": "application/pdf",
            "content-disposition": 'attachment; filename="Mohamed_Elzeny_CV.pdf"',
            "cache-control": "public, max-age=60",
          },
        });
      },
    },
  },
});
