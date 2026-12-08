import { supabase } from "../config/supabase.js";

const fuelFields =
  "id, fecha_llenado, precio, kilometros, litros, kilometros_realizados, creado_por, creado_en, modificado_por, modificado_en";

export async function getFuelEntries() {
  return supabase
    .from("combustible")
    .select(fuelFields)
    .eq("archivado", false)
    .order("fecha_llenado", { ascending: false })
    .order("creado_en", { ascending: false });
}

export async function createFuelEntry(values, userId) {
  return supabase
    .from("combustible")
    .insert({ ...values, creado_por: userId })
    .select("id")
    .single();
}

export async function updateFuelEntry(id, values, userId) {
  return supabase
    .from("combustible")
    .update({
      ...values,
      modificado_por: userId,
      modificado_en: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("archivado", false)
    .select("id")
    .single();
}

export async function archiveFuelEntry(id, userId) {
  return supabase
    .from("combustible")
    .update({
      archivado: true,
      modificado_por: userId,
      modificado_en: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("archivado", false)
    .select("id")
    .single();
}
