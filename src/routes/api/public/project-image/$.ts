import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/project-image/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!path || path.includes("..")) return new Response("Not found", { status: 404 });

        // The bucket has a public read policy, so the publishable key is enough.
        const { createPublicSupabase } = await import("@/lib/supabase-public.server");
        const client = process.env["SUPABASE_SERVICE_ROLE_KEY"]
          ? (await import("@/integrations/supabase/client.server")).supabaseAdmin
          : createPublicSupabase();
        const { data, error } = await client.storage.from("project-images").download(path);
        if (error || !data) {
          console.error("[project-image] download failed", error);
          return new Response("Not found", { status: 404 });
        }

        return new Response(await data.arrayBuffer(), {
          headers: {
            "content-type": data.type || "image/png",
            "cache-control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
