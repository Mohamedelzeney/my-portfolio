import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

/** Throws unless the given authenticated client belongs to an admin. */
export async function assertAdmin(
  supabase: SupabaseClient<Database>,
  userId: string,
): Promise<void> {
  const { data, error } = await supabase.rpc("has_role", {
    _user_id: userId,
    _role: "admin",
  });
  if (error) {
    console.error("[admin] role check failed", error);
    throw new Error("Could not verify permissions.");
  }
  if (!data) throw new Error("Forbidden: admin access required.");
}
