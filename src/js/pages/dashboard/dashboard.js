import { getDashboardMetrics } from "../../services/dashboard.js";
import { updateProfileDisplayName } from "../../services/profiles.js";
import {
  currentMonthRange,
  formatCount,
  formatCurrency,
} from "../../utils/format.js";
import { isOfflineError, OFFLINE_MUTATION_MESSAGE } from "../../utils/pwa.js";
import { escapeHtml } from "../../utils/html.js";

function resolveDisplayName(session, profileDisplayName) {
  const emailName = session.user.email?.split("@")[0] ?? "Usuario";
  return (
    profileDisplayName ||
    session.user.user_metadata?.full_name ||
    emailName.charAt(0).toUpperCase() + emailName.slice(1)
  );
}

function dashboardMarkup(displayName) {
  return `
    <section class="dashboard">
      <div class="dashboard__header-row">
        <p class="dashboard__greeting" id="dashboard-greeting">Hola, ${escapeHtml(displayName)}</p>
        <button class="dashboard__edit-name" id="edit-profile-name-button" type="button">
          Editar nombre
        </button>
      </div>
      <form class="dashboard__name-form" id="profile-name-form" hidden>
        <label class="dashboard__name-label" for="profile-name-input">Nombre visible</label>
        <div class="dashboard__name-controls">
          <input
            id="profile-name-input"
            name="display_name"
            type="text"
            maxlength="60"
            required
            value="${escapeHtml(displayName)}"
          />
          <button class="dashboard__name-save" type="submit">Guardar</button>
          <button class="dashboard__name-cancel" id="cancel-profile-name-button" type="button">
            Cancelar
          </button>
        </div>
        <p class="dashboard__name-status" id="profile-name-status" role="status" aria-live="polite"></p>
      </form>

      <div class="quick-actions">
        <button class="quick-action quick-action--primary" type="button" data-page="transfers" data-create-transfer="true">
          Nuevo traslado
        </button>
        <button class="quick-action quick-action--secondary" type="button" data-page="fuel" data-create-fuel="true">
          Cargar combustible
        </button>
      </div>

      <section class="dashboard__stats" aria-label="Resumen mensual">
        <article class="stat-card">
          <span class="stat-card__label">Traslados del mes</span>
          <strong class="stat-card__value" id="dashboard-transfer-count">—</strong>
        </article>
        <article class="stat-card">
          <span class="stat-card__label">Ingresos del mes</span>
          <strong class="stat-card__value" id="dashboard-income">$—</strong>
          <span class="stat-card__note">Incluye traslados pendientes</span>
        </article>
        <button
          class="stat-card stat-card--warning stat-card--interactive"
          type="button"
          data-page="transfers"
          data-payment-filter="Pendiente"
        >
          <span class="stat-card__label">Pendientes</span>
          <strong class="stat-card__value" id="dashboard-pending-count">—</strong>
        </button>
        <article class="stat-card">
          <span class="stat-card__label">Combustible del mes</span>
          <strong class="stat-card__value" id="dashboard-fuel-expense">$—</strong>
        </article>
      </section>
      <div class="dashboard__status-row">
        <p class="dashboard__status" id="dashboard-status" role="status" aria-live="polite">
          Cargando resumen...
        </p>
        <button class="secondary-button retry-button" id="dashboard-retry" type="button" hidden>
          Reintentar
        </button>
      </div>
    </section>
  `;
}

async function loadDashboardMetrics(container) {
  const dashboard = container.querySelector(".dashboard");
  const status = dashboard?.querySelector("#dashboard-status");
  const retryButton = dashboard?.querySelector("#dashboard-retry");
  if (!status || !retryButton) return;

  const transferCount = dashboard.querySelector("#dashboard-transfer-count");
  const income = dashboard.querySelector("#dashboard-income");
  const pendingCount = dashboard.querySelector("#dashboard-pending-count");
  const fuelExpense = dashboard.querySelector("#dashboard-fuel-expense");

  status.textContent = "Cargando resumen...";
  status.classList.remove("dashboard__status--error");
  retryButton.hidden = true;
  retryButton.onclick = () => loadDashboardMetrics(container);

  const { startDate, endDate } = currentMonthRange();
  const { data, error } = await getDashboardMetrics(startDate, endDate);

  if (error) {
    status.textContent = `No se pudieron cargar los indicadores: ${error.message}`;
    status.classList.add("dashboard__status--error");
    retryButton.hidden = false;
    return;
  }

  transferCount.textContent = formatCount(data.transfers_count);
  income.textContent = formatCurrency(data.income);
  pendingCount.textContent = formatCount(data.pending_count);
  fuelExpense.textContent = formatCurrency(data.fuel_expense);
  status.textContent = "Resumen del mes actualizado.";
}

function setupProfileEditor(container, session, initialDisplayName, onProfileNameUpdate) {
  let profileDisplayName = initialDisplayName;
  const editButton = container.querySelector("#edit-profile-name-button");
  const form = container.querySelector("#profile-name-form");
  const input = container.querySelector("#profile-name-input");
  const cancelButton = container.querySelector("#cancel-profile-name-button");
  const status = container.querySelector("#profile-name-status");
  const greeting = container.querySelector("#dashboard-greeting");

  if (!editButton || !form || !input || !cancelButton || !status || !greeting) {
    return;
  }

  editButton.addEventListener("click", () => {
    input.value = resolveDisplayName(session, profileDisplayName);
    status.textContent = "";
    status.classList.remove("dashboard__name-status--error");
    form.hidden = false;
    editButton.hidden = true;
    input.focus();
  });

  cancelButton.addEventListener("click", () => {
    form.hidden = true;
    editButton.hidden = false;
    status.textContent = "";
    status.classList.remove("dashboard__name-status--error");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const trimmedName = input.value.trim();
    if (!trimmedName) {
      status.textContent = "Ingresá un nombre válido.";
      status.classList.add("dashboard__name-status--error");
      input.focus();
      return;
    }

    if (!navigator.onLine) {
      status.textContent = OFFLINE_MUTATION_MESSAGE;
      status.classList.add("dashboard__name-status--error");
      return;
    }

    const submitButton = form.querySelector(".dashboard__name-save");
    submitButton.disabled = true;
    cancelButton.disabled = true;
    status.textContent = "Guardando nombre...";
    status.classList.remove("dashboard__name-status--error");

    const { data, error } = await updateProfileDisplayName(
      session.user.id,
      trimmedName,
    );

    submitButton.disabled = false;
    cancelButton.disabled = false;

    if (error) {
      status.textContent = isOfflineError(error)
        ? OFFLINE_MUTATION_MESSAGE
        : `No se pudo guardar: ${error.message}`;
      status.classList.add("dashboard__name-status--error");
      return;
    }

    profileDisplayName = data?.display_name ?? trimmedName;
    onProfileNameUpdate?.(profileDisplayName);
    greeting.textContent = `Hola, ${profileDisplayName}`;
    form.hidden = true;
    editButton.hidden = false;
    status.textContent = "";
  });
}

/**
 * Renderiza el panel principal (Inicio) con acciones rápidas, edición de nombre y métricas del mes.
 */
export function renderDashboard(
  container,
  session,
  { profileDisplayName = null, onProfileNameUpdate = null, onNavigate = null } = {},
) {
  const displayName = resolveDisplayName(session, profileDisplayName);
  container.innerHTML = dashboardMarkup(displayName);

  container.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      onNavigate?.(button.dataset.page, {
        createTransfer: button.dataset.createTransfer === "true",
        createFuel: button.dataset.createFuel === "true",
        paymentFilter: button.dataset.paymentFilter || "",
      });
    });
  });

  setupProfileEditor(container, session, profileDisplayName, onProfileNameUpdate);
  loadDashboardMetrics(container);
}
