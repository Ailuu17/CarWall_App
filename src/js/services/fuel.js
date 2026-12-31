import { supabase } from "../config/supabase.js";

const pageSize = 1000;
const fuelFields =
  "id, fecha_llenado, tipo_gasto, tipo_gasto_otro, precio, kilometros, litros, kilometros_realizados, credito, creado_por, creado_en, modificado_por, modificado_en";
const legacyFuelFields =
  "id, fecha_llenado, precio, kilometros, litros, kilometros_realizados, credito, creado_por, creado_en, modificado_por, modificado_en";

export async function getFuelEntries() {
  const records = [];

  for (let from = 0; ; from += pageSize) {
    let { data, error } = await supabase
      .from("combustible")
      .select(fuelFields)
      .eq("archivado", false)
      .order("fecha_llenado", { ascending: false })
      .order("creado_en", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);

    if (
      error &&
      ["42703", "PGRST204"].includes(error.code) &&
      `${error.message} ${error.details ?? ""}`
        .toLocaleLowerCase("es-UY")
        .includes("tipo_gasto")
    ) {
      ({ data, error } = await supabase
        .from("combustible")
        .select(legacyFuelFields)
        .eq("archivado", false)
        .order("fecha_llenado", { ascending: false })
        .order("creado_en", { ascending: false })
        .order("id", { ascending: true })
        .range(from, from + pageSize - 1));
    }

    if (error) return { data: null, error };

    records.push(
      ...data.map((entry) => ({
        ...entry,
        tipo_gasto: entry.tipo_gasto ?? "Combustible",
        tipo_gasto_otro: null,
      })),
    );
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
    })
    .eq("id", id)
    .eq("archivado", false)
    .select("id")
    .single();
}
