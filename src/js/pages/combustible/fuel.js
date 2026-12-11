import {
  archiveFuelEntry,
  createFuelEntry,
  getFuelEntries,
  updateFuelEntry,
} from "../../services/fuel.js";
import {
  auditActorLabel,
  getProfilesByIds,
} from "../../services/profiles.js";
import { showConfirmDialog } from "../../components/dialog.js";

const currencyFormatter = new Intl.NumberFormat("es-UY", {
  style: "currency",
  currency: "UYU",
});
const numberFormatter = new Intl.NumberFormat("es-UY", {
  maximumFractionDigits: 2,
});
const monthFormatter = new Intl.DateTimeFormat("es-UY", { month: "long" });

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

function formatOptionalCurrency(value) {
  return value === null || value === undefined || value === ""
    ? "—"
    : currencyFormatter.format(Number(value));
}

function formatOptionalNumber(value, suffix = "") {
  return value === null || value === undefined || value === ""
    ? "—"
    : `${numberFormatter.format(Number(value))}${suffix}`;
}

function localDateValue() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}

function fuelErrorMessage(error) {
  if (["42703", "PGRST204"].includes(error.code)) {
    if (`${error.message} ${error.details ?? ""}`.toLocaleLowerCase("es-UY").includes("credito")) {
      return "No se encontró la columna de crédito. Aplica la migración de Supabase supabase/migrations/20261210000000_add_credito_to_combustible.sql y vuelve a cargar la página.";
    }

    return "No se encontró la columna de archivo lógico. Aplica la migración de Supabase supabase/migrations/20261208000200_add_archivado_to_combustible.sql y vuelve a cargar la página.";
  }

  return error.message || "Ocurrió un error inesperado al guardar la carga.";
}

function cardMarkup(entry, session, profiles) {
  return `
    <article class="fuel-card">
      <div class="fuel-card__heading">
        <time datetime="${escapeHtml(entry.fecha_llenado)}">${formatDate(entry.fecha_llenado)}</time>
        <strong>${formatOptionalCurrency(entry.precio)}</strong>
      </div>
      <dl class="fuel-card__data">
        <dt>Kilometraje</dt>
        <dd>${formatOptionalNumber(entry.kilometros, " km")}</dd>
        <dt>Litros</dt>
        <dd>${formatOptionalNumber(entry.litros, " L")}</dd>
        <dt>Kilómetros realizados</dt>
        <dd>${formatOptionalNumber(entry.kilometros_realizados, " km")}</dd>
        <dt>Pagado con crédito</dt>
        <dd>${entry.credito ? "Sí" : "No"}</dd>
      </dl>
      <details class="fuel-card__details">
        <summary>Ver auditoría</summary>
        <dl>
          <dt>Creado por</dt>
          <dd>${escapeHtml(auditActorLabel(entry.creado_por, profiles, session))}</dd>
          <dt>Fecha de creación</dt>
          <dd>${escapeHtml(formatDateTime(entry.creado_en))}</dd>
          <dt>Modificado por</dt>
          <dd>${escapeHtml(auditActorLabel(entry.modificado_por, profiles, session))}</dd>
          <dt>Fecha de modificación</dt>
          <dd>${escapeHtml(formatDateTime(entry.modificado_en))}</dd>
        </dl>
      </details>
      <div class="fuel-card__actions">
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
      <div class="fuel__heading">
        <div>
          <h1>Combustible</h1>
          <p>Consulta y administra las cargas de combustible.</p>
        </div>
        <button class="primary-button fuel__new" id="new-fuel" type="button">
          Nueva carga
        </button>
      </div>

      <section class="fuel-summary" aria-live="polite">
        <span id="fuel-period-label">Gasto del período</span>
        <strong id="fuel-period-total">—</strong>
      </section>

      <div class="fuel-filters" aria-label="Buscar y filtrar cargas">
        <label class="fuel-filters__search">
          Buscar
          <input id="fuel-search" type="search" placeholder="Kilometraje o litros" />
        </label>
        <label>
          Mes
          <select id="fuel-month">
            <option value="">Todos</option>
            ${Array.from({ length: 12 }, (_, index) => {
              const date = new Date(2024, index, 1);
              const value = String(index + 1).padStart(2, "0");
              const label = monthFormatter.format(date);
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
        <p class="fuel__status" id="fuel-status" role="status" aria-live="polite">
          Cargando cargas...
        </p>
        <button class="secondary-button retry-button" id="fuel-retry" type="button" hidden>
          Reintentar
        </button>
      </div>
      <div class="fuel-list" id="fuel-list"></div>
      <div id="fuel-form-container"></div>
    </section>
  `;

  const status = container.querySelector("#fuel-status");
  const retryButton = container.querySelector("#fuel-retry");
  const list = container.querySelector("#fuel-list");
  const formContainer = container.querySelector("#fuel-form-container");
  const search = container.querySelector("#fuel-search");
  const monthFilter = container.querySelector("#fuel-month");
  const yearFilter = container.querySelector("#fuel-year");
  const creditFilter = container.querySelector("#fuel-credit-filter");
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
      ? monthFormatter.format(new Date(Number(year || currentYear), Number(month) - 1, 1))
      : "período";
    periodLabel.textContent = month && year
      ? `Gasto de ${periodName} de ${year}`
      : month
        ? `Gasto de ${periodName}`
        : year
          ? `Gasto de ${year}`
          : "Gasto total registrado";
    periodTotal.textContent = currencyFormatter.format(periodCost);

    const filtered = periodEntries.filter((entry) => {
      const matchesCredit =
        !creditFilter.value || entry.credito === (creditFilter.value === "true");
      const searchable = [
        entry.fecha_llenado,
        entry.kilometros,
        entry.litros,
        entry.kilometros_realizados,
        entry.precio,
      ]
        .join(" ")
        .toLocaleLowerCase("es-UY");
      return (
        matchesCredit &&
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

    status.classList.remove("fuel__status--error");
    status.textContent = [
      `${filtered.length} ${filtered.length === 1 ? "carga" : "cargas"}`,
      profileLoadWarning,
    ]
      .filter(Boolean)
      .join(" · ");
    list.innerHTML = filtered.length
      ? filtered.map((entry) => cardMarkup(entry, session, profiles)).join("")
      : '<p class="fuel-list__empty">No hay cargas que coincidan con los filtros.</p>';
  }

  async function refreshEntries() {
    status.textContent = "Cargando cargas...";
    status.classList.remove("fuel__status--error");
    retryButton.hidden = true;
    const { data, error } = await getFuelEntries();

    if (error) {
      status.textContent = fuelErrorMessage(error);
      status.classList.add("fuel__status--error");
      retryButton.hidden = false;
      retryButton.onclick = () => refreshEntries();
      list.innerHTML = "";
      container.querySelector("#new-fuel").disabled = [
        "42703",
        "PGRST204",
      ].includes(error.code);
      return false;
    }

    container.querySelector("#new-fuel").disabled = false;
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
    if (!entries.length) return null;
    return [...entries].sort(
      (first, second) =>
        second.fecha_llenado.localeCompare(first.fecha_llenado) ||
        Number(second.kilometros) - Number(first.kilometros),
    )[0];
  }

  function openForm(entry = null) {
    const editing = Boolean(entry);
    const latestEntry = !editing ? latestFuelEntry() : null;
    formContainer.innerHTML = `
      <dialog class="app-dialog app-dialog--form" id="fuel-dialog" aria-labelledby="fuel-form-title">
        <section class="fuel-form-card">
          <div class="fuel-form-card__heading">
            <h1 id="fuel-form-title">${editing ? "Editar carga" : "Nueva carga"}</h1>
            <button class="icon-button" id="cancel-fuel" type="button">Cerrar</button>
          </div>
          ${
            latestEntry &&
            latestEntry.kilometros !== null &&
            latestEntry.kilometros !== undefined
              ? `<p class="fuel-form__hint">Último kilometraje registrado: <strong>${numberFormatter.format(Number(latestEntry.kilometros))} km</strong> (${formatDate(latestEntry.fecha_llenado)})</p>`
              : ""
          }
          <form class="fuel-form" id="fuel-form">
            <label>
              Fecha de llenado
              <input name="fecha_llenado" type="date" required value="${escapeHtml(entry?.fecha_llenado ?? today)}" />
            </label>
            <label>
              Kilometraje actual
              <input name="kilometros" type="number" min="0" step="1" inputmode="numeric" autofocus value="${escapeHtml(entry?.kilometros ?? "")}" />
            </label>
            <label>
              Total pagado (UYU)
              <input name="precio" type="number" min="0" step="0.01" inputmode="decimal" value="${escapeHtml(entry?.precio ?? "")}" />
            </label>
            <label>
              Litros
              <input name="litros" type="number" min="0.01" step="0.01" inputmode="decimal" value="${escapeHtml(entry?.litros ?? "")}" />
            </label>
            <label>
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
            ${
              editing
                ? `
                  <section class="fuel-audit" aria-label="Auditoría">
                    <h3>Auditoría</h3>
                    <p>Creado por: ${escapeHtml(auditActorLabel(entry.creado_por, profiles, session))}</p>
                    <p>Fecha de creación: ${escapeHtml(formatDateTime(entry.creado_en))}</p>
                    <p>Modificado por: ${escapeHtml(auditActorLabel(entry.modificado_por, profiles, session))}</p>
                    <p>Fecha de modificación: ${escapeHtml(formatDateTime(entry.modificado_en))}</p>
                  </section>
                `
                : ""
            }
            <p class="fuel-form__status" id="fuel-form-status" role="alert"></p>
            <button class="primary-button fuel-form__submit" type="submit">
              ${editing ? "Guardar cambios" : "Guardar carga"}
            </button>
          </form>
        </section>
      </dialog>
    `;

    const dialog = formContainer.querySelector("#fuel-dialog");
    const form = formContainer.querySelector("#fuel-form");
    let closedByPopstate = false;

    container.querySelector("#new-fuel").hidden = true;
    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
      formContainer.innerHTML = "";
      container.querySelector("#new-fuel").hidden = false;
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
      values.precio = values.precio === "" ? null : Number(values.precio);
      values.kilometros =
        values.kilometros === "" ? null : Number(values.kilometros);
      values.litros = values.litros === "" ? null : Number(values.litros);
      values.kilometros_realizados =
        values.kilometros_realizados === ""
          ? null
          : Number(values.kilometros_realizados);
      values.credito = values.credito === "true";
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
      await refreshEntries();
    });

    dialog.showModal();
    onFormOpen?.(({ fromPopstate = false } = {}) => {
      closedByPopstate = fromPopstate;
      if (dialog.open) dialog.close("popstate");
    });
  }

  container.querySelector("#new-fuel").addEventListener("click", () => openForm());
  [search, monthFilter, yearFilter, creditFilter, sortField, sortDirection].forEach((control) => {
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
        title: "Archivar carga de combustible",
        message: `¿Archivar la carga del ${formatDate(entry.fecha_llenado)}?`,
        confirmLabel: "Archivar",
        cancelLabel: "Cancelar",
        destructive: true,
      });
      if (!confirmed) return;

      button.disabled = true;
      const { error } = await archiveFuelEntry(entry.id, session.user.id);

      if (error) {
        button.disabled = false;
        status.textContent = `No se pudo archivar la carga: ${fuelErrorMessage(error)}`;
        status.classList.add("fuel__status--error");
        return;
      }

      await refreshEntries();
    }
  });

  const loaded = await refreshEntries();
  if (createFuelOnLoad && loaded) openForm();
}
