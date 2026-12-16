import {
  archiveTransfer,
  getPaymentMethods,
  getTransfers,
} from "../../services/transfers.js";
import { getProfilesByIds } from "../../services/profiles.js";
import { auditDefinitionItemsMarkup } from "../../components/audit.js";
import { showConfirmDialog } from "../../components/dialog.js";
import { formatDate, formatOptionalCurrency } from "../../utils/format.js";
import { escapeHtml } from "../../utils/html.js";
import { openTransferForm, transferErrorMessage } from "./transferForm.js";
import { OFFLINE_MUTATION_MESSAGE } from "../../utils/pwa.js";

function cardMarkup(transfer, session, profiles) {
  const payment = transfer.medios_pago?.medio ?? "Sin medio";
  const pending = payment === "Pendiente";

  return `
    <article class="record-card transfer-card ${pending ? "transfer-card--pending" : ""}">
      <div class="record-card__heading">
        <time datetime="${escapeHtml(transfer.fecha)}">${formatDate(transfer.fecha)}</time>
        <strong>${formatOptionalCurrency(transfer.costo)}</strong>
      </div>
      <p class="transfer-card__client">${escapeHtml(transfer.cliente)}</p>
      <p class="transfer-card__vehicle">${escapeHtml(transfer.vehiculo)}</p>
      <span class="payment-badge ${pending ? "payment-badge--pending" : ""}">
        ${escapeHtml(payment)}
      </span>
      <details class="record-card__details">
        <summary>Ver datos y auditoría</summary>
        <dl>
          <dt>Kilómetro/lugar de carga</dt>
          <dd>${escapeHtml(transfer.km_carga)}</dd>
          <dt>Kilómetro/lugar de llegada</dt>
          <dd>${escapeHtml(transfer.km_llegada)}</dd>
          ${auditDefinitionItemsMarkup(transfer, profiles, session)}
        </dl>
      </details>
      <div class="record-card__actions">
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
      <div class="page__heading">
        <div>
          <h1>Traslados</h1>
          <p>Consulta y administra los servicios realizados.</p>
        </div>
        <button class="primary-button page__new" id="new-transfer" type="button">
          Nuevo traslado
        </button>
      </div>

      <div class="filter-panel transfer-filters" aria-label="Buscar y filtrar traslados">
        <label class="filter-panel__search">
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
        <p class="status-message" id="transfer-status" role="status" aria-live="polite">
          Cargando traslados...
        </p>
        <button class="secondary-button retry-button" id="transfer-retry" type="button" hidden>
          Reintentar
        </button>
      </div>
      <div class="record-list" id="transfer-list"></div>
      <div id="transfer-form-container"></div>
    </section>
  `;

  const status = container.querySelector("#transfer-status");
  const retryButton = container.querySelector("#transfer-retry");
  const list = container.querySelector("#transfer-list");
  const formContainer = container.querySelector("#transfer-form-container");
  const newButton = container.querySelector("#new-transfer");
  const paymentFilter = container.querySelector("#payment-filter");
  const search = container.querySelector("#transfer-search");
  const dateFrom = container.querySelector("#date-from");
  const dateTo = container.querySelector("#date-to");
  const sortField = container.querySelector("#sort-field");
  const sortDirection = container.querySelector("#sort-direction");
  const { data: paymentMethods, error: paymentError } = await getPaymentMethods();

  if (paymentError) {
    status.textContent = `No se pudieron cargar los medios de pago: ${paymentError.message}`;
    status.classList.add("status-message--error");
    retryButton.hidden = false;
    retryButton.onclick = () => renderTransfers(container, session, options);
    newButton.disabled = true;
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

    status.classList.remove("status-message--error");
    status.textContent = [
      `${filtered.length} ${filtered.length === 1 ? "traslado" : "traslados"}`,
      profileLoadWarning,
    ]
      .filter(Boolean)
      .join(" · ");
    list.innerHTML = filtered.length
      ? filtered.map((transfer) => cardMarkup(transfer, session, profiles)).join("")
      : '<p class="record-list__empty">No hay traslados que coincidan con la búsqueda.</p>';
  }

  async function refreshTransfers() {
    status.textContent = "Cargando traslados...";
    status.classList.remove("status-message--error");
    retryButton.hidden = true;
    const { data, error } = await getTransfers();

    if (error) {
      status.textContent = transferErrorMessage(error);
      status.classList.add("status-message--error");
      retryButton.hidden = false;
      retryButton.onclick = () => refreshTransfers();
      list.innerHTML = "";
      newButton.disabled = ["42703", "PGRST204"].includes(error.code);
      return false;
    }

    newButton.disabled = false;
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
    openTransferForm({
      formContainer,
      newButton,
      session,
      transfer,
      paymentMethods,
      profiles,
      onSaved: refreshTransfers,
      onFormOpen,
      onFormClose,
    });
  }

  newButton.addEventListener("click", () => openForm());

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

      if (!navigator.onLine) {
        status.textContent = OFFLINE_MUTATION_MESSAGE;
        status.classList.add("status-message--error");
        return;
      }

      button.disabled = true;
      const { error } = await archiveTransfer(transfer.id, session.user.id);

      if (error) {
        button.disabled = false;
        status.textContent = `No se pudo archivar el traslado: ${transferErrorMessage(error)}`;
        status.classList.add("status-message--error");
        return;
      }

      await refreshTransfers();
    }
  });

  const loaded = await refreshTransfers();
  if (createTransferOnLoad && loaded) openForm();
}
