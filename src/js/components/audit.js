import { auditActorLabel } from "../services/profiles.js";
import { formatDateTime } from "../utils/format.js";
import { escapeHtml } from "../utils/html.js";

/**
 * Devuelve los pares <dt>/<dd> de auditoría para usar dentro de una lista <dl>.
 */
export function auditDefinitionItemsMarkup(record, profiles, session) {
  return `
    <dt>Creado por</dt>
    <dd>${escapeHtml(auditActorLabel(record.creado_por, profiles, session))}</dd>
    <dt>Fecha de creación</dt>
    <dd>${escapeHtml(formatDateTime(record.creado_en))}</dd>
    <dt>Modificado por</dt>
    <dd>${escapeHtml(auditActorLabel(record.modificado_por, profiles, session))}</dd>
    <dt>Fecha de modificación</dt>
    <dd>${escapeHtml(formatDateTime(record.modificado_en))}</dd>
  `;
}

/**
 * Devuelve el bloque de auditoría para formularios de edición.
 */
export function auditSectionMarkup(record, profiles, session) {
  return `
    <section class="audit-box" aria-label="Auditoría">
      <h3>Auditoría</h3>
      <p>Creado por: ${escapeHtml(auditActorLabel(record.creado_por, profiles, session))}</p>
      <p>Fecha de creación: ${escapeHtml(formatDateTime(record.creado_en))}</p>
      <p>Modificado por: ${escapeHtml(auditActorLabel(record.modificado_por, profiles, session))}</p>
      <p>Fecha de modificación: ${escapeHtml(formatDateTime(record.modificado_en))}</p>
    </section>
  `;
}
