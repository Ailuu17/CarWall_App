import {
  archiveTransfer,
  createTransfer,
  getPaymentMethods,
  getTransfers,
  updateTransfer,
} from "../../services/transfers.js";
import {
  auditActorLabel,
  getProfilesByIds,
} from "../../services/profiles.js";
import { showConfirmDialog } from "../../components/dialog.js";

const currencyFormatter = new Intl.NumberFormat("es-UY", {
  style: "currency",
  currency: "UYU",
});

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function formatDate(value) {
  if (!value) return "—";
  const [year, month, day] = value.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

function formatDateTime(value) {
  return value
    ? new Date(value).toLocaleString("es-UY", {
        timeZone: "America/Montevideo",
      })
    : "—";
}

function localDateValue() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function transferErrorMessage(error) {
  if (["42703", "PGRST204"].includes(error.code)) {
    return "No se encontró la columna de archivo lógico. Aplica la migración de Supabase supabase/migrations/20261208000000_add_archivado_to_traslados.sql y vuelve a cargar la página.";
  }

  return error.message || "Ocurrió un error inesperado al guardar el traslado.";
}

function cardMarkup(transfer, session, profiles) {
  const payment = transfer.medios_pago?.medio ?? "Sin medio";
  const pending = payment === "Pendiente";

  return `
    <article class="transfer-card ${pending ? "transfer-card--pending" : ""}">
      <div class="transfer-card__heading">
        <time datetime="${escapeHtml(transfer.fecha)}">${formatDate(transfer.fecha)}</time>
        <strong>${currencyFormatter.format(Number(transfer.costo))}</strong>
      </div>
      <p class="transfer-card__client">${escapeHtml(transfer.cliente)}</p>
      <p class="transfer-card__vehicle">${escapeHtml(transfer.vehiculo)}</p>
      <span class="payment-badge ${pending ? "payment-badge--pending" : ""}">
        ${escapeHtml(payment)}
      </span>
      <details class="transfer-card__details">
        <summary>Ver datos y auditoría</summary>
        <dl>
          <dt>Kilómetro/lugar de carga</dt>
          <dd>${escapeHtml(transfer.km_carga)}</dd>
          <dt>Kilómetro/lugar de llegada</dt>
          <dd>${escapeHtml(transfer.km_llegada)}</dd>
          <dt>Creado por</dt>
          <dd>${escapeHtml(auditActorLabel(transfer.creado_por, profiles, session))}</dd>
          <dt>Fecha de creación</dt>
          <dd>${escapeHtml(formatDateTime(transfer.creado_en))}</dd>
          <dt>Modificado por</dt>
          <dd>${escapeHtml(auditActorLabel(transfer.modificado_por, profiles, session))}</dd>
          <dt>Fecha de modificación</dt>
          <dd>${escapeHtml(formatDateTime(transfer.modificado_en))}</dd>
        </dl>
      </details>
      <div class="transfer-card__actions">
        <button class="secondary-button" type="button" data-action="edit" data-id="${escapeHtml(transfer.id)}">
          Editar
        </button>
        <button class="archive-button" type="button" data-action="archive" data-id="${escapeHtml(transfer.id)}">
          Archivar
        </button>
      </div>
    </article>
  `;
}

export async function renderTransfers(container, session, options = {}) {
  const {
    createTransferOnLoad = false,
    paymentFilterName = "",
    onFormOpen = null,
    onFormClose = null,
  } = typeof options === "boolean" ? { createTransferOnLoad: options } : options;

  container.innerHTML = `
    <section class="transfers">
      <div class="transfers__heading">
        <div>
          <h1>Traslados</h1>
          <p>Consulta y administra los servicios realizados.</p>
        </div>
        <button class="primary-button transfers__new" id="new-transfer" type="button">
          Nuevo traslado
        </button>
      </div>

      <div class="transfer-filters" aria-label="Buscar y filtrar traslados">
        <label class="transfer-filters__search">
          Buscar
          <input id="transfer-search" type="search" placeholder="Cliente, vehículo o lugar" />
        </label>
        <label>
          Desde
          <input id="date-from" type="date" />
        </label>
        <label>
          Hasta
          <input id="date-to" type="date" />
        </label>
        <label>
          Medio de pago
          <select id="payment-filter">
            <option value="">Todos</option>
          </select>
        </label>
        <label>
          Ordenar por
          <select id="sort-field">
            <option value="fecha">Fecha</option>
            <option value="cliente">Cliente</option>
            <option value="vehiculo">Vehículo</option>
            <option value="km_carga">Km/lugar de carga</option>
            <option value="km_llegada">Km/lugar de llegada</option>
            <option value="costo">Costo</option>
            <option value="medio_pago">Medio de pago</option>
          </select>
        </label>
        <label>
          Dirección
          <select id="sort-direction">
            <option value="desc">Descendente</option>
            <option value="asc">Ascendente</option>
          </select>
        </label>
      </div>

      <div class="status-row">
        <p class="transfers__status" id="transfer-status" role="status" aria-live="polite">
          Cargando traslados...
        </p>
        <button class="secondary-button retry-button" id="transfer-retry" type="button" hidden>
          Reintentar
        </button>
      </div>
      <div class="transfer-list" id="transfer-list"></div>
      <div id="transfer-form-container"></div>
    </section>
  `;

  const status = container.querySelector("#transfer-status");
  const retryButton = container.querySelector("#transfer-retry");
  const list = container.querySelector("#transfer-list");
  const formContainer = container.querySelector("#transfer-form-container");
  const paymentFilter = container.querySelector("#payment-filter");
  const search = container.querySelector("#transfer-search");
  const dateFrom = container.querySelector("#date-from");
  const dateTo = container.querySelector("#date-to");
  const sortField = container.querySelector("#sort-field");
  const sortDirection = container.querySelector("#sort-direction");
  const { data: paymentMethods, error: paymentError } = await getPaymentMethods();

  if (paymentError) {
    status.textContent = `No se pudieron cargar los medios de pago: ${paymentError.message}`;
    status.classList.add("transfers__status--error");
    retryButton.hidden = false;
    retryButton.onclick = () => renderTransfers(container, session, options);
    container.querySelector("#new-transfer").disabled = true;
    return;
  }

  for (const method of paymentMethods) {
    const option = document.createElement("option");
    option.value = method.id;
    option.textContent = method.medio;
    paymentFilter.append(option);
  }

  if (paymentFilterName) {
    const normalizedTarget = paymentFilterName.trim().toLocaleLowerCase("es-UY");
    const matchedMethod = paymentMethods.find(
      (method) =>
        method.medio.trim().toLocaleLowerCase("es-UY") === normalizedTarget,
    );
    if (matchedMethod) {
      paymentFilter.value = String(matchedMethod.id);
    }
  }

  let transfers = [];
  let profiles = new Map();
  let profileLoadWarning = "";

  function drawList() {
    const query = search.value.trim().toLocaleLowerCase("es-UY");
    const filtered = transfers.filter((transfer) => {
      const searchable = [
        transfer.cliente,
        transfer.vehiculo,
        transfer.km_carga,
        transfer.km_llegada,
      ]
        .join(" ")
        .toLocaleLowerCase("es-UY");
      const paymentMatches =
        !paymentFilter.value ||
        String(transfer.medio_pago_id) === paymentFilter.value;

      return (
        (!query || searchable.includes(query)) &&
        (!dateFrom.value || transfer.fecha >= dateFrom.value) &&
        (!dateTo.value || transfer.fecha <= dateTo.value) &&
        paymentMatches
      );
    });

    const field = sortField.value;
    const direction = sortDirection.value === "asc" ? 1 : -1;
    filtered.sort((first, second) => {
      const firstValue =
        field === "medio_pago"
          ? first.medios_pago?.medio ?? ""
          : first[field] ?? "";
      const secondValue =
        field === "medio_pago"
          ? second.medios_pago?.medio ?? ""
          : second[field] ?? "";

      if (field === "costo") {
        return (Number(firstValue) - Number(secondValue)) * direction;
      }

      return (
        String(firstValue).localeCompare(String(secondValue), "es-UY", {
          numeric: true,
          sensitivity: "base",
        }) * direction
      );
    });

    status.classList.remove("transfers__status--error");
    status.textContent = [
      `${filtered.length} ${filtered.length === 1 ? "traslado" : "traslados"}`,
      profileLoadWarning,
    ]
      .filter(Boolean)
      .join(" · ");
    list.innerHTML = filtered.length
      ? filtered.map((transfer) => cardMarkup(transfer, session, profiles)).join("")
      : '<p class="transfer-list__empty">No hay traslados que coincidan con la búsqueda.</p>';
  }

  async function refreshTransfers() {
    status.textContent = "Cargando traslados...";
    status.classList.remove("transfers__status--error");
    retryButton.hidden = true;
    const { data, error } = await getTransfers();

    if (error) {
      status.textContent = transferErrorMessage(error);
      status.classList.add("transfers__status--error");
      retryButton.hidden = false;
      retryButton.onclick = () => refreshTransfers();
      list.innerHTML = "";
      container.querySelector("#new-transfer").disabled = [
        "42703",
        "PGRST204",
      ].includes(error.code);
      return false;
    }

    container.querySelector("#new-transfer").disabled = false;
    transfers = data;
    const profileResult = await getProfilesByIds(
      transfers.flatMap((transfer) => [
        transfer.creado_por,
        transfer.modificado_por,
      ]),
    );
    profiles = profileResult.data;
    profileLoadWarning = profileResult.error
      ? `No se pudieron cargar los nombres de auditoría: ${profileResult.error.message}`
      : "";
    drawList();
    return true;
  }

  function openForm(transfer = null) {
    const editing = Boolean(transfer);
    const today = localDateValue();
    const paymentOptions = paymentMethods
      .map(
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
      )
      .join("");

    formContainer.innerHTML = `
      <dialog class="app-dialog app-dialog--form" id="transfer-dialog" aria-labelledby="transfer-form-title">
        <section class="transfer-form-card">
          <div class="transfer-form-card__heading">
            <h1 id="transfer-form-title">${editing ? "Editar traslado" : "Nuevo traslado"}</h1>
            <button class="icon-button" id="cancel-transfer" type="button">Cerrar</button>
          </div>
          <form class="transfer-form" id="transfer-form">
            <label>
              Fecha
              <input name="fecha" type="date" required value="${escapeHtml(transfer?.fecha ?? today)}" />
            </label>
            <label>
              Km / lugar de carga
              <input name="km_carga" type="text" maxlength="150" required autofocus value="${escapeHtml(transfer?.km_carga ?? "")}" />
            </label>
            <label>
              Km / lugar de llegada
              <input name="km_llegada" type="text" maxlength="150" required value="${escapeHtml(transfer?.km_llegada ?? "")}" />
            </label>
            <label>
              Cliente
              <input name="cliente" type="text" maxlength="150" autocomplete="off" required value="${escapeHtml(transfer?.cliente ?? "")}" />
            </label>
            <label>
              Vehículo
              <input name="vehiculo" type="text" maxlength="200" autocomplete="off" required value="${escapeHtml(transfer?.vehiculo ?? "")}" />
            </label>
            <label>
              Costo (UYU)
              <input name="costo" type="number" min="0" step="0.01" inputmode="decimal" required value="${escapeHtml(transfer?.costo ?? "")}" />
            </label>
            <label>
              Medio de pago
              <select name="medio_pago_id" required>${paymentOptions}</select>
            </label>
            ${
              editing
                ? `
                  <section class="transfer-audit" aria-label="Auditoría">
                    <h3>Auditoría</h3>
                    <p>Creado por: ${escapeHtml(auditActorLabel(transfer.creado_por, profiles, session))}</p>
                    <p>Fecha de creación: ${escapeHtml(formatDateTime(transfer.creado_en))}</p>
                    <p>Modificado por: ${escapeHtml(auditActorLabel(transfer.modificado_por, profiles, session))}</p>
                    <p>Fecha de modificación: ${escapeHtml(formatDateTime(transfer.modificado_en))}</p>
                  </section>
                `
                : ""
            }
            <p class="transfer-form__status" id="transfer-form-status" role="alert"></p>
            <button class="primary-button transfer-form__submit" type="submit">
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

    container.querySelector("#new-transfer").hidden = true;
    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
      formContainer.innerHTML = "";
      container.querySelector("#new-transfer").hidden = false;
      onFormClose?.({ fromPopstate: closedByPopstate });
    });

    formContainer.querySelector("#cancel-transfer").addEventListener("click", () => {
      dialog.close("cancel");
    });

    textFields.forEach((fieldName) => {
      const input = form.elements.namedItem(fieldName);
      input?.addEventListener("input", () => {
        input.removeAttribute("aria-invalid");
        input.setCustomValidity("");
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const submit = form.querySelector("[type='submit']");
      const formStatus = form.querySelector("#transfer-form-status");
      const rawValues = Object.fromEntries(new FormData(form));

      for (const fieldName of textFields) {
        const trimmed = String(rawValues[fieldName] ?? "").trim();
        rawValues[fieldName] = trimmed;
        if (!trimmed) {
          const input = form.elements.namedItem(fieldName);
          input?.setAttribute("aria-invalid", "true");
          formStatus.textContent = "Completa todos los campos de texto sin dejar solo espacios.";
          input?.focus();
          return;
        }
      }

      const values = {
        ...rawValues,
        costo: Number(rawValues.costo),
        medio_pago_id: Number(rawValues.medio_pago_id),
      };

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
      await refreshTransfers();
    });

    dialog.showModal();
    onFormOpen?.(({ fromPopstate = false } = {}) => {
      closedByPopstate = fromPopstate;
      if (dialog.open) dialog.close("popstate");
    });
  }

  container.querySelector("#new-transfer").addEventListener("click", () => openForm());

  [search, dateFrom, dateTo, paymentFilter, sortField, sortDirection].forEach(
    (control) => {
      control.addEventListener("input", drawList);
      control.addEventListener("change", drawList);
    },
  );

  list.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const transfer = transfers.find((item) => item.id === button.dataset.id);
    if (!transfer) return;

    if (button.dataset.action === "edit") {
      openForm(transfer);
      return;
    }

    if (button.dataset.action === "archive") {
      const confirmed = await showConfirmDialog({
        title: "Archivar traslado",
        message: `¿Archivar el traslado de ${transfer.cliente}?`,
        confirmLabel: "Archivar",
        cancelLabel: "Cancelar",
        destructive: true,
      });
      if (!confirmed) return;

      button.disabled = true;
      const { error } = await archiveTransfer(transfer.id, session.user.id);

      if (error) {
        button.disabled = false;
        status.textContent = `No se pudo archivar el traslado: ${transferErrorMessage(error)}`;
        status.classList.add("transfers__status--error");
        return;
      }

      await refreshTransfers();
    }
  });

  const loaded = await refreshTransfers();
  if (createTransferOnLoad && loaded) openForm();
}
