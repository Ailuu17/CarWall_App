import { supabase } from "../config/supabase.js";

const pageSize = 1000;

async function getAllRecords(table, fields, createdField) {
  const records = [];

  for (let from = 0; ; from += pageSize) {
    const { data, error } = await supabase
      .from(table)
      .select(fields)
      .order(createdField, { ascending: true, nullsFirst: false })
      .order("id", { ascending: true })
      .range(from, from + pageSize - 1);

    if (error) return { data: null, error };

    records.push(...data);
    if (data.length < pageSize) return { data: records, error: null };
  }
}

function createEvents(records, type) {
  return records.flatMap((record) => {
    const events = [
      {
        id: `${type}-${record.id}-created`,
        type,
        action: "Creado",
        actorId: record.creado_por,
        occurredAt: record.creado_en,
        record,
      },
    ];

    if (record.modificado_en) {
      events.push({
        id: `${type}-${record.id}-updated`,
        type,
        action: record.archivado ? "Archivado" : "Modificado",
        actorId: record.modificado_por,
        occurredAt: record.modificado_en,
        record,
      });
    }

    return events;
  });
}

export async function getHistoryEvents() {
  const [transfersResult, fuelResult] = await Promise.all([
    getAllRecords(
      "traslados",
      "id, fecha, cliente, vehiculo, costo, archivado, creado_por, creado_en, modificado_por, modificado_en",
      "creado_en",
    ),
    getAllRecords(
      "combustible",
      "id, fecha_llenado, kilometros, litros, precio, archivado, creado_por, creado_en, modificado_por, modificado_en",
      "creado_en",
    ),
  ]);

  if (transfersResult.error) return { data: null, error: transfersResult.error };
  if (fuelResult.error) return { data: null, error: fuelResult.error };

  const events = [
    ...createEvents(transfersResult.data, "transfer"),
    ...createEvents(fuelResult.data, "fuel"),
  ];

  events.sort((left, right) => {
    const leftTime = left.occurredAt ? Date.parse(left.occurredAt) : -Infinity;
    const rightTime = right.occurredAt ? Date.parse(right.occurredAt) : -Infinity;
    return rightTime - leftTime || left.id.localeCompare(right.id);
  });

  return { data: events, error: null };
}
