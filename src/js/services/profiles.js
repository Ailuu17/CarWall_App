import { supabase } from "../config/supabase.js";

export async function syncAuthenticatedProfile(user) {
  const metadata = user.user_metadata ?? {};
  const fullName =
    typeof metadata.full_name === "string" ? metadata.full_name.trim() : "";
  const name = typeof metadata.name === "string" ? metadata.name.trim() : "";
  const displayName =
    fullName ||
    name ||
    user.email?.split("@")[0] ||
    "Usuario";

  return supabase
    .from("profiles")
    .upsert({ id: user.id, display_name: displayName }, { onConflict: "id" });
}

export async function getProfilesByIds(userIds) {
  const ids = [...new Set(userIds.filter(Boolean))];
  if (!ids.length) return { data: new Map(), error: null };

  const { data, error } = await supabase
    .from("profiles")
    .select("id, display_name")
    .in("id", ids);

  return {
    data: new Map((data ?? []).map(({ id, display_name }) => [id, display_name])),
    error,
  };
}

export function auditActorLabel(userId, profiles, session) {
  if (!userId) return "Usuario no disponible";
  if (profiles.has(userId)) return profiles.get(userId);
  if (userId === session.user.id) return session.user.email || "Usuario actual";
  return `Usuario ${userId.slice(0, 8)}`;
}
