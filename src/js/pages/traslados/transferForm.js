import { createTransfer, updateTransfer } from "../../services/transfers.js";
import { auditSectionMarkup } from "../../components/audit.js";
import { localDateValue } from "../../utils/format.js";
import { escapeHtml } from "../../utils/html.js";
import { isOfflineError, OFFLINE_MUTATION_MESSAGE } from "../../utils/pwa.js";

export function transferErrorMessage(error) {
  if (isOfflineError(error)) {
    return OFFLINE_MUTATION_MESSAGE;
  }

  if (["42703", "PGRST204"].includes(error.code)) {
    return "No se encontró la columna de archivo lógico. Aplica la migración de Supabase supabase/migrations/20261208000000_add_archivado_to_traslados.sql y vuelve a cargar la página.";
  }

  return error.message || "Ocurrió un error inesperado al guardar el traslado.";
}

/**
 * Abre el modal de creación o edición de traslado.
 */
export function openTransferForm({
  formContainer,
  newButton,
  session,
  transfer = null,
  paymentMethods = [],
  profiles = new Map(),
  onSaved = null,
  onFormOpen = null,
  onFormClose = null,
}) {
  const editing = Boolean(transfer);
  const today = localDateValue();
  const paymentOptions = [
    `<option value="" ${
      editing &&
      (transfer.medio_pago_id === null || transfer.medio_pago_id === undefined)
        ? "selected"
        : ""
    }>Sin medio</option>`,
    ...paymentMethods.map(
      (method) => `
        <option value="${method.id}" ${
          transfer
            ? transfer.medio_pago_id === method.id
              ? "selected"
              : ""
            : method.medio.toLocaleLowerCase("es-UY") === "pendiente"
              ? "selected"
              : ""
        }>
          ${escapeHtml(method.medio)}
        </option>
      `,
    ),
  ].join("");

  formContainer.innerHTML = `
    <dialog class="app-dialog app-dialog--form" id="transfer-dialog" aria-labelledby="transfer-form-title">
      <section class="form-card">
        <div class="form-card__heading">
          <h1 id="transfer-form-title">${editing ? "Editar traslado" : "Nuevo traslado"}</h1>
          <button class="icon-button" id="cancel-transfer" type="button">Cerrar</button>
        </div>
        <form class="record-form" id="transfer-form">
          <label>
            Fecha
            <input name="fecha" type="date" required value="${escapeHtml(transfer?.fecha ?? today)}" />
          </label>
          <label>
            Km / lugar de carga
            <input name="km_carga" type="text" maxlength="150" autofocus value="${escapeHtml(transfer?.km_carga ?? "")}" />
          </label>
          <label>
            Km / lugar de llegada
            <input name="km_llegada" type="text" maxlength="150" value="${escapeHtml(transfer?.km_llegada ?? "")}" />
          </label>
          <label>
            Cliente
            <input name="cliente" type="text" maxlength="150" autocomplete="off" value="${escapeHtml(transfer?.cliente ?? "")}" />
          </label>
          <label>
            Vehículo
            <input name="vehiculo" type="text" maxlength="200" autocomplete="off" value="${escapeHtml(transfer?.vehiculo ?? "")}" />
          </label>
          <label>
            Costo (UYU)
            <input name="costo" type="number" min="0" step="0.01" inputmode="decimal" value="${escapeHtml(transfer?.costo ?? "")}" />
          </label>
          <label>
            Medio de pago
            <select name="medio_pago_id">${paymentOptions}</select>
          </label>
          ${editing ? auditSectionMarkup(transfer, profiles, session) : ""}
          <p class="record-form__status" id="transfer-form-status" role="alert"></p>
          <button class="primary-button record-form__submit" type="submit">
            ${editing ? "Guardar cambios" : "Guardar traslado"}
          </button>
        </form>
      </section>
    </dialog>
  `;

  const dialog = formContainer.querySelector("#transfer-dialog");
  const form = formContainer.querySelector("#transfer-form");
  const textFields = ["km_carga", "km_llegada", "cliente", "vehiculo"];
  let closedByPopstate = false;

  if (newButton) newButton.hidden = true;
  dialog.addEventListener("close", () => {
    dialog.returnValue = "";
    formContainer.innerHTML = "";
    if (newButton) newButton.hidden = false;
    onFormClose?.({ fromPopstate: closedByPopstate });
  });

  formContainer.querySelector("#cancel-transfer").addEventListener("click", () => {
    dialog.close("cancel");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const submit = form.querySelector("[type='submit']");
    const formStatus = form.querySelector("#transfer-form-status");
    const rawValues = Object.fromEntries(new FormData(form));

    for (const fieldName of textFields) {
      const trimmed = String(rawValues[fieldName] ?? "").trim();
      rawValues[fieldName] = trimmed || null;
    }

    const values = {
      ...rawValues,
      costo: rawValues.costo === "" ? null : Number(rawValues.costo),
      medio_pago_id:
        rawValues.medio_pago_id === "" ? null : Number(rawValues.medio_pago_id),
    };

    if (!navigator.onLine) {
      formStatus.textContent = OFFLINE_MUTATION_MESSAGE;
      return;
    }

    submit.disabled = true;
    formStatus.textContent = "Guardando...";

    const result = editing
      ? await updateTransfer(transfer.id, values, session.user.id)
      : await createTransfer(values, session.user.id);

    if (result.error) {
      submit.disabled = false;
      formStatus.textContent = transferErrorMessage(result.error);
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
