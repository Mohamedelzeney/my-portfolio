import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Returns whether the signed-in user is an admin. If no admin exists yet, the
 * first signed-in user is promoted (one-time bootstrap).
 */
export const getAdminStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "admin",
    });
    if (isAdmin) return { isAdmin: true, bootstrapped: false };

    // First-admin bootstrap needs the secret key; without it, just report "not admin".
    if (!process.env["SUPABASE_SERVICE_ROLE_KEY"]) {
      return { isAdmin: false, bootstrapped: false };
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { count, error } = await supabaseAdmin
      .from("user_roles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");

    if (error) {
      console.error("[admin] bootstrap check failed", error);
      return { isAdmin: false, bootstrapped: false };
    }
    if ((count ?? 0) > 0) return { isAdmin: false, bootstrapped: false };

    const { error: insertError } = await supabaseAdmin
      .from("user_roles")
      .insert({ user_id: context.userId, role: "admin" });
    if (insertError) {
      console.error("[admin] bootstrap insert failed", insertError);
      return { isAdmin: false, bootstrapped: false };
    }
    return { isAdmin: true, bootstrapped: true };
  });
