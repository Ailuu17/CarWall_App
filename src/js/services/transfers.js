import { supabase } from "../config/supabase.js";

const pageSize = 1000;
const transferFields =
  "id, fecha, km_carga, km_llegada, cliente, vehiculo, costo, medio_pago_id, creado_por, creado_en, modificado_por, modificado_en, medios_pago (id, medio)";

export async function getPaymentMethods() {
  return supabase.from("medios_pago").select("id, medio").order("id");
}

export async function getTransfers() {
  const records = [];

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from("traslados")
      .select(transferFields)
      .eq("archivado", false)
      .order("fecha", { ascending: false })
      .order("creado_en", { ascending: false })
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) return { data: null, error };

    records.push(...data);
    if (data.length < pageSize) return { data: records, error: null };
  }
}

export async function createTransfer(values, userId) {
  return supabase
    .from("traslados")
    .insert({ ...values, creado_por: userId })
    .select("id")
    .single();
}

export async function updateTransfer(id, values, userId) {
  return supabase
    .from("traslados")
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

export async function archiveTransfer(id, userId) {
  return supabase
    .from("traslados")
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
