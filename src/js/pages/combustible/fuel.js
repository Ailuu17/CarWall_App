import {
  archiveFuelEntry,
  getFuelEntries,
} from "../../services/fuel.js";
import { getProfilesByIds } from "../../services/profiles.js";
import { auditDefinitionItemsMarkup } from "../../components/audit.js";
import { showConfirmDialog } from "../../components/dialog.js";
import {
  formatCurrency,
  formatDate,
  formatMonthName,
  formatOptionalCurrency,
  formatOptionalNumber,
  localDateValue,
} from "../../utils/format.js";
import { escapeHtml } from "../../utils/html.js";
import { fuelErrorMessage, openFuelForm } from "./fuelForm.js";
import { OFFLINE_MUTATION_MESSAGE } from "../../utils/pwa.js";

function cardMarkup(entry, session, profiles) {
  const expenseType =
    entry.tipo_gasto === "Otro"
      ? entry.tipo_gasto_otro || "Otro"
      : entry.tipo_gasto || "Combustible";

  return `
    <article class="record-card fuel-card">
      <div class="record-card__heading">
        <time datetime="${escapeHtml(entry.fecha_llenado)}">${formatDate(entry.fecha_llenado)}</time>
        <strong>${formatOptionalCurrency(entry.precio)}</strong>
      </div>
      <dl class="fuel-card__data">
        <dt>Tipo de gasto</dt>
        <dd>${escapeHtml(expenseType)}</dd>
        ${expenseType === "Combustible" || entry.tipo_gasto === "Combustible" ? `
        <dt>Kilometraje</dt>
        <dd>${formatOptionalNumber(entry.kilometros, " km")}</dd>
        <dt>Litros</dt>
        <dd>${formatOptionalNumber(entry.litros, " L")}</dd>
        <dt>Kilómetros realizados</dt>
        <dd>${formatOptionalNumber(entry.kilometros_realizados, " km")}</dd>` : ""}
        <dt>Pagado con crédito</dt>
        <dd>${entry.credito ? "Sí" : "No"}</dd>
      </dl>
      <details class="record-card__details">
        <summary>Ver auditoría</summary>
        <dl>
          ${auditDefinitionItemsMarkup(entry, profiles, session)}
        </dl>
      </details>
      <div class="record-card__actions">
        <button class="secondary-button" type="button" data-action="edit" data-id="${escapeHtml(entry.id)}">
          Editar
        </button>
        <button class="archive-button" type="button" data-action="archive" data-id="${escapeHtml(entry.id)}">
          Archivar
        </button>
      </div>
    </article>
  `;
}

export async function renderFuel(container, session, options = {}) {
  const {
    createFuelOnLoad = false,
    onFormOpen = null,
    onFormClose = null,
  } = typeof options === "boolean" ? { createFuelOnLoad: options } : options;
  const today = localDateValue();
  const currentMonth = today.slice(5, 7);
  const currentYear = today.slice(0, 4);

  container.innerHTML = `
    <section class="fuel">
      <div class="page__heading">
        <div>
          <h1>Combustible y gastos</h1>
          <p>Consulta y administra combustible y otros gastos del camión.</p>
        </div>
        <button class="primary-button page__new" id="new-fuel" type="button">
          Nuevo gasto
        </button>
      </div>

      <section class="fuel-summary" aria-live="polite">
        <span id="fuel-period-label">Gasto del período</span>
        <strong id="fuel-period-total">—</strong>
      </section>

      <div class="filter-panel fuel-filters" aria-label="Buscar y filtrar cargas">
        <label class="filter-panel__search">
          Buscar
          <input id="fuel-search" type="search" placeholder="Tipo de gasto, kilometraje o litros" />
        </label>
        <label>
          Mes
          <select id="fuel-month">
            <option value="">Todos</option>
            ${Array.from({ length: 12 }, (_, index) => {
              const value = String(index + 1).padStart(2, "0");
              const label = formatMonthName(index);
              return `<option value="${value}" ${value === currentMonth ? "selected" : ""}>${escapeHtml(label)}</option>`;
            }).join("")}
          </select>
        </label>
        <label>
          Año
          <select id="fuel-year">
            <option value="${currentYear}" selected>${currentYear}</option>
            <option value="">Todos</option>
          </select>
        </label>
        <label>
          Pagado con crédito
          <select id="fuel-credit-filter">
            <option value="">Todos</option>
            <option value="true">Sí</option>
            <option value="false">No</option>
          </select>
        </label>
        <label>
          Tipo de gasto
          <select id="fuel-type-filter">
            <option value="">Todos</option>
            <option value="Combustible">Combustible</option>
            <option value="Patente">Patente</option>
            <option value="Seguro">Seguro</option>
            <option value="Mantenimiento">Mantenimiento</option>
            <option value="Peajes">Peajes</option>
            <option value="Otro">Otros</option>
          </select>
        </label>
        <label>
          Ordenar por
          <select id="fuel-sort-field">
            <option value="fecha_llenado">Fecha</option>
            <option value="kilometros">Kilometraje</option>
            <option value="precio">Total pagado</option>
            <option value="litros">Litros</option>
            <option value="kilometros_realizados">Km realizados</option>
          </select>
        </label>
        <label>
          Dirección
          <select id="fuel-sort-direction">
            <option value="desc">Descendente</option>
            <option value="asc">Ascendente</option>
          </select>
        </label>
      </div>

      <div class="status-row">
        <p class="status-message" id="fuel-status" role="status" aria-live="polite">
          Cargando cargas...
        </p>
        <button class="secondary-button retry-button" id="fuel-retry" type="button" hidden>
          Reintentar
        </button>
      </div>
      <div class="record-list" id="fuel-list"></div>
      <div id="fuel-form-container"></div>
    </section>
  `;

  const status = container.querySelector("#fuel-status");
  const retryButton = container.querySelector("#fuel-retry");
  const list = container.querySelector("#fuel-list");
  const formContainer = container.querySelector("#fuel-form-container");
  const newButton = container.querySelector("#new-fuel");
  const search = container.querySelector("#fuel-search");
  const monthFilter = container.querySelector("#fuel-month");
  const yearFilter = container.querySelector("#fuel-year");
  const creditFilter = container.querySelector("#fuel-credit-filter");
  const typeFilter = container.querySelector("#fuel-type-filter");
  const sortField = container.querySelector("#fuel-sort-field");
  const sortDirection = container.querySelector("#fuel-sort-direction");
  const periodLabel = container.querySelector("#fuel-period-label");
  const periodTotal = container.querySelector("#fuel-period-total");
  let entries = [];
  let profiles = new Map();
  let profileLoadWarning = "";

  function drawList() {
    const month = monthFilter.value;
    const year = yearFilter.value;
    const query = search.value.trim().toLocaleLowerCase("es-UY");
    const normalizedQuery = query.replace(/,/g, ".");
    const periodEntries = entries.filter((entry) => {
      const [entryYear, entryMonth] = entry.fecha_llenado.split("-");
      return (!month || entryMonth === month) && (!year || entryYear === year);
    });
    const periodCost =
      periodEntries.reduce(
        (total, entry) => total + Math.round(Number(entry.precio) * 100),
        0,
      ) / 100;
    const periodName = month
      ? formatMonthName(Number(month) - 1, year || currentYear)
      : "período";
    periodLabel.textContent = month && year
      ? `Gasto de ${periodName} de ${year}`
      : month
        ? `Gasto de ${periodName}`
        : year
          ? `Gasto de ${year}`
          : "Gasto total registrado";
    periodTotal.textContent = formatCurrency(periodCost);

    const filtered = periodEntries.filter((entry) => {
      const matchesCredit =
        !creditFilter.value || entry.credito === (creditFilter.value === "true");
      const matchesType =
        !typeFilter.value ||
        (entry.tipo_gasto ?? "Combustible") === typeFilter.value;
      const searchable = [
        entry.fecha_llenado,
        entry.tipo_gasto ?? "Combustible",
        entry.tipo_gasto_otro,
        entry.kilometros,
        entry.litros,
        entry.kilometros_realizados,
        entry.precio,
      ]
        .join(" ")
        .toLocaleLowerCase("es-UY");
      return (
        matchesCredit &&
        matchesType &&
        (!query ||
          searchable.includes(query) ||
          searchable.includes(normalizedQuery))
      );
    });

    const field = sortField.value;
    const direction = sortDirection.value === "asc" ? 1 : -1;
    filtered.sort((first, second) => {
      const firstValue = first[field];
      const secondValue = second[field];

      if (field !== "fecha_llenado") {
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
      `${filtered.length} ${filtered.length === 1 ? "gasto" : "gastos"}`,
      profileLoadWarning,
    ]
      .filter(Boolean)
      .join(" · ");
    list.innerHTML = filtered.length
      ? filtered.map((entry) => cardMarkup(entry, session, profiles)).join("")
      : '<p class="record-list__empty">No hay cargas que coincidan con los filtros.</p>';
  }

  async function refreshEntries() {
    status.textContent = "Cargando cargas...";
    status.classList.remove("status-message--error");
    retryButton.hidden = true;
    const { data, error } = await getFuelEntries();

    if (error) {
      status.textContent = fuelErrorMessage(error);
      status.classList.add("status-message--error");
      retryButton.hidden = false;
      retryButton.onclick = () => refreshEntries();
      list.innerHTML = "";
      newButton.disabled = ["42703", "PGRST204"].includes(error.code);
      return false;
    }

    newButton.disabled = false;
    entries = data;
    const profileResult = await getProfilesByIds(
      entries.flatMap((entry) => [entry.creado_por, entry.modificado_por]),
    );
    profiles = profileResult.data;
    profileLoadWarning = profileResult.error
      ? `No se pudieron cargar los nombres de auditoría: ${profileResult.error.message}`
      : "";
    const selectedYear = yearFilter.value;
    const years = new Set([currentYear]);
    entries.forEach((entry) => years.add(entry.fecha_llenado.slice(0, 4)));
    yearFilter.innerHTML = [
      `<option value="${currentYear}" selected>${currentYear}</option>`,
      '<option value="">Todos</option>',
      ...[...years]
        .filter((year) => year !== currentYear)
        .sort((first, second) => second.localeCompare(first))
        .map((year) => `<option value="${escapeHtml(year)}">${escapeHtml(year)}</option>`),
    ].join("");
    yearFilter.value =
      selectedYear === "" || years.has(selectedYear) ? selectedYear : currentYear;
    drawList();
    return true;
  }

  function latestFuelEntry() {
    const fuelEntries = entries.filter(
      (entry) => (entry.tipo_gasto ?? "Combustible") === "Combustible",
    );
    if (!fuelEntries.length) return null;
    return fuelEntries.toSorted(
      (first, second) =>
        second.fecha_llenado.localeCompare(first.fecha_llenado) ||
        Number(second.kilometros) - Number(first.kilometros),
    )[0];
  }

  function openForm(entry = null) {
    openFuelForm({
      formContainer,
      newButton,
      session,
      entry,
      latestEntry: !entry ? latestFuelEntry() : null,
      profiles,
      onSaved: refreshEntries,
      onFormOpen,
      onFormClose,
    });
  }

  newButton.addEventListener("click", () => openForm());
  [search, monthFilter, yearFilter, creditFilter, typeFilter, sortField, sortDirection].forEach((control) => {
    control.addEventListener("input", drawList);
    control.addEventListener("change", drawList);
  });

  list.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const entry = entries.find((item) => item.id === button.dataset.id);
    if (!entry) return;

    if (button.dataset.action === "edit") {
      openForm(entry);
      return;
    }

    if (button.dataset.action === "archive") {
      const confirmed = await showConfirmDialog({
        title: "Archivar gasto",
        message: `¿Archivar el gasto del ${formatDate(entry.fecha_llenado)}?`,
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
      const { error } = await archiveFuelEntry(entry.id, session.user.id);

      if (error) {
        button.disabled = false;
        status.textContent = `No se pudo archivar la carga: ${fuelErrorMessage(error)}`;
        status.classList.add("status-message--error");
        return;
      }

      await refreshEntries();
    }
  });

  const loaded = await refreshEntries();
  if (createFuelOnLoad && loaded) openForm();
}
