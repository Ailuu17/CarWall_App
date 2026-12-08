import { supabase } from "../config/supabase.js";

const transferFields =
  "id, fecha, km_carga, km_llegada, cliente, vehiculo, costo, medio_pago_id, creado_por, creado_en, modificado_por, modificado_en, medios_pago (id, medio)";

export async function getPaymentMethods() {
  return supabase.from("medios_pago").select("id, medio").order("id");
}

export async function getTransfers() {
  return supabase
    .from("traslados")
    .select(transferFields)
    .eq("archivado", false)
    .order("fecha", { ascending: false })
    .order("creado_en", { ascending: false });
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
