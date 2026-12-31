import { createFuelEntry, updateFuelEntry } from "../../services/fuel.js";
import { auditSectionMarkup } from "../../components/audit.js";
import {
  formatDate,
  formatNumber,
  localDateValue,
} from "../../utils/format.js";
import { escapeHtml } from "../../utils/html.js";
import { isOfflineError, OFFLINE_MUTATION_MESSAGE } from "../../utils/pwa.js";

export function fuelErrorMessage(error) {
  if (isOfflineError(error)) {
    return OFFLINE_MUTATION_MESSAGE;
  }

  if (["42703", "PGRST204"].includes(error.code)) {
    if (
      `${error.message} ${error.details ?? ""}`
        .toLocaleLowerCase("es-UY")
        .includes("tipo_gasto")
    ) {
      return "No se encontraron las columnas de tipo de gasto. Aplica la migración de Supabase supabase/migrations/20261231000000_add_expense_types_to_combustible.sql y vuelve a cargar la página.";
    }

    if (
      `${error.message} ${error.details ?? ""}`
        .toLocaleLowerCase("es-UY")
        .includes("credito")
    ) {
      return "No se encontró la columna de crédito. Aplica la migración de Supabase supabase/migrations/20261210000000_add_credito_to_combustible.sql y vuelve a cargar la página.";
    }

    return "No se encontró la columna de archivo lógico. Aplica la migración de Supabase supabase/migrations/20261208000200_add_archivado_to_combustible.sql y vuelve a cargar la página.";
  }

  return error.message || "Ocurrió un error inesperado al guardar la carga.";
}

/**
 * Abre el modal de creación o edición de carga de combustible.
 */
export function openFuelForm({
  formContainer,
  newButton,
  session,
  entry = null,
  latestEntry = null,
  profiles = new Map(),
  onSaved = null,
  onFormOpen = null,
  onFormClose = null,
}) {
  const editing = Boolean(entry);
  const today = localDateValue();

  formContainer.innerHTML = `
    <dialog class="app-dialog app-dialog--form" id="fuel-dialog" aria-labelledby="fuel-form-title">
      <section class="form-card">
        <div class="form-card__heading">
          <h1 id="fuel-form-title">${editing ? "Editar gasto" : "Nuevo gasto"}</h1>
          <button class="icon-button" id="cancel-fuel" type="button">Cerrar</button>
        </div>
        ${
          !editing &&
          latestEntry &&
          latestEntry.kilometros !== null &&
          latestEntry.kilometros !== undefined
            ? `<p class="fuel-form__hint">Último kilometraje registrado: <strong>${formatNumber(latestEntry.kilometros)} km</strong> (${formatDate(latestEntry.fecha_llenado)})</p>`
            : ""
        }
        <form class="record-form" id="fuel-form">
          <label>
            Fecha
            <input name="fecha_llenado" type="date" required value="${escapeHtml(entry?.fecha_llenado ?? today)}" />
          </label>
          <label>
            Tipo de gasto
            <select name="tipo_gasto" id="fuel-expense-type">
              ${["Combustible", "Patente", "Seguro", "Mantenimiento", "Peajes", "Otro"]
                .map((type) => `<option value="${type}" ${(entry?.tipo_gasto ?? "Combustible") === type ? "selected" : ""}>${type}</option>`)
                .join("")}
            </select>
          </label>
          <label id="fuel-other-expense-type" ${entry?.tipo_gasto !== "Otro" ? "hidden" : ""}>
            Especificar otro gasto
            <input name="tipo_gasto_otro" type="text" maxlength="100" value="${escapeHtml(entry?.tipo_gasto_otro ?? "")}" ${entry?.tipo_gasto === "Otro" ? "required" : ""} />
          </label>
          <label class="fuel-specific-field" ${entry?.tipo_gasto && entry.tipo_gasto !== "Combustible" ? "hidden" : ""}>
            Kilometraje actual
            <input name="kilometros" type="number" min="0" step="1" inputmode="numeric" value="${escapeHtml(entry?.kilometros ?? "")}" />
          </label>
          <label>
            Total pagado (UYU)
            <input name="precio" type="number" min="0" step="0.01" inputmode="decimal" required value="${escapeHtml(entry?.precio ?? "")}" />
          </label>
          <label class="fuel-specific-field" ${entry?.tipo_gasto && entry.tipo_gasto !== "Combustible" ? "hidden" : ""}>
            Litros
            <input name="litros" type="number" min="0.01" step="0.01" inputmode="decimal" value="${escapeHtml(entry?.litros ?? "")}" />
          </label>
          <label class="fuel-specific-field" ${entry?.tipo_gasto && entry.tipo_gasto !== "Combustible" ? "hidden" : ""}>
            Kilómetros realizados desde la carga anterior
            <input name="kilometros_realizados" type="number" min="0" step="1" inputmode="numeric" value="${escapeHtml(entry?.kilometros_realizados ?? "")}" />
          </label>
          <label>
            Pagado con crédito
            <select name="credito">
              <option value="false" ${entry?.credito !== true ? "selected" : ""}>No</option>
              <option value="true" ${entry?.credito === true ? "selected" : ""}>Sí</option>
            </select>
          </label>
          ${editing ? auditSectionMarkup(entry, profiles, session) : ""}
          <p class="record-form__status" id="fuel-form-status" role="alert"></p>
          <button class="primary-button record-form__submit" type="submit">
            ${editing ? "Guardar cambios" : "Guardar gasto"}
          </button>
        </form>
      </section>
    </dialog>
  `;

  const dialog = formContainer.querySelector("#fuel-dialog");
  const form = formContainer.querySelector("#fuel-form");
  const expenseType = formContainer.querySelector("#fuel-expense-type");
  const otherExpenseType = formContainer.querySelector("#fuel-other-expense-type");
  const otherExpenseInput = otherExpenseType.querySelector("input");
  const fuelSpecificFields = formContainer.querySelectorAll(".fuel-specific-field");
  let closedByPopstate = false;

  function updateExpenseFields() {
    const isFuel = expenseType.value === "Combustible";
    const isOther = expenseType.value === "Otro";

    fuelSpecificFields.forEach((field) => {
      field.hidden = !isFuel;
      field.querySelectorAll("input").forEach((input) => {
        input.disabled = !isFuel;
      });
    });

    otherExpenseType.hidden = !isOther;
    otherExpenseInput.required = isOther;
    otherExpenseInput.disabled = !isOther;
  }

  expenseType.addEventListener("change", updateExpenseFields);
  updateExpenseFields();

  if (newButton) newButton.hidden = true;
  dialog.addEventListener("close", () => {
    dialog.returnValue = "";
    formContainer.innerHTML = "";
    if (newButton) newButton.hidden = false;
    onFormClose?.({ fromPopstate: closedByPopstate });
  });

  formContainer.querySelector("#cancel-fuel").addEventListener("click", () => {
    dialog.close("cancel");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = form.querySelector("[type='submit']");
    const formStatus = form.querySelector("#fuel-form-status");
    const values = Object.fromEntries(new FormData(form));
    values.tipo_gasto = String(values.tipo_gasto ?? "Combustible").trim();
    values.tipo_gasto_otro =
      values.tipo_gasto === "Otro"
        ? String(values.tipo_gasto_otro ?? "").trim()
        : null;

    if (values.tipo_gasto === "Otro" && !values.tipo_gasto_otro) {
      formStatus.textContent = "Especificá el tipo de gasto.";
      otherExpenseInput.focus();
      return;
    }

    if (values.precio === "") {
      formStatus.textContent = "Ingresá el total pagado.";
      form.querySelector('[name="precio"]').focus();
      return;
    }

    values.precio = values.precio === "" ? null : Number(values.precio);
    if (values.tipo_gasto === "Combustible") {
      values.kilometros =
        values.kilometros === "" ? null : Number(values.kilometros);
      values.litros = values.litros === "" ? null : Number(values.litros);
      values.kilometros_realizados =
        values.kilometros_realizados === ""
          ? null
          : Number(values.kilometros_realizados);
    } else {
      values.kilometros = null;
      values.litros = null;
      values.kilometros_realizados = null;
    }
    values.credito = values.credito === "true";

    if (!navigator.onLine) {
      formStatus.textContent = OFFLINE_MUTATION_MESSAGE;
      return;
    }

    submit.disabled = true;
    formStatus.textContent = "Guardando...";

    const result = editing
      ? await updateFuelEntry(entry.id, values, session.user.id)
      : await createFuelEntry(values, session.user.id);

    if (result.error) {
      submit.disabled = false;
      formStatus.textContent = fuelErrorMessage(result.error);
      return;
    }

    dialog.close("saved");
    await onSaved?.();
  });

  dialog.showModal();
  onFormOpen?.(({ fromPopstate = false } = {}) => {
    closedByPopstate = fromPopstate;
    if (dialog.open) dialog.close("popstate");
  });
}
