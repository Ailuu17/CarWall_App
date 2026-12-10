import { supabase } from "../config/supabase.js";

const pageSize = 1000;
const fuelFields =
  "id, fecha_llenado, precio, kilometros, litros, kilometros_realizados, credito, creado_por, creado_en, modificado_por, modificado_en";

export async function getFuelEntries() {
  const records = [];

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("combustible")
      .select(fuelFields)
      .eq("archivado", false)
      .order("fecha_llenado", { ascending: false })
      .order("creado_en", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) return { data: null, error };

    records.push(...data);
    if (data.length < pageSize) return { data: records, error: null };
  }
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
