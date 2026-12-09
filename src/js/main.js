import "../css/main.css";
import { supabase } from "./config/supabase.js";
import { getDashboardMetrics } from "./services/dashboard.js";
import { renderLogin } from "./pages/auth/login.js";
import { renderFuel } from "./pages/combustible/fuel.js";
import { renderHistory } from "./pages/historial/history.js";
import { renderTransfers } from "./pages/traslados/transfers.js";
import { showAlertDialog } from "./components/dialog.js";
import {
  syncAuthenticatedProfile,
  updateProfileDisplayName,
} from "./services/profiles.js";

const app = document.querySelector("#app");
const VALID_PAGES = new Set(["dashboard", "transfers", "fuel", "history"]);
const currencyFormatter = new Intl.NumberFormat("es-UY", {
  style: "currency",
  currency: "UYU",
});
const countFormatter = new Intl.NumberFormat("es-UY");

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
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

function resolveDisplayName(session, profileDisplayName) {
  const emailName = session.user.email?.split("@")[0] ?? "Usuario";
  return (
    profileDisplayName ||
    session.user.user_metadata?.full_name ||
    emailName.charAt(0).toUpperCase() + emailName.slice(1)
  );
}

function renderDashboardContent(session, profileDisplayName = null) {
  const displayName = resolveDisplayName(session, profileDisplayName);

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

function currentMonthRange() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Montevideo",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  const dateParts = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  const year = Number(dateParts.year);
  const month = Number(dateParts.month);

  return {
    startDate: `${dateParts.year}-${dateParts.month}-01`,
    endDate: new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10),
  };
}

async function loadDashboardMetrics() {
  const dashboard = document.querySelector(".dashboard");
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
  retryButton.onclick = () => loadDashboardMetrics();

  const { startDate, endDate } = currentMonthRange();
  const { data, error } = await getDashboardMetrics(startDate, endDate);

  if (error) {
    status.textContent = `No se pudieron cargar los indicadores: ${error.message}`;
    status.classList.add("dashboard__status--error");
    retryButton.hidden = false;
    return;
  }

  transferCount.textContent = countFormatter.format(Number(data.transfers_count));
  income.textContent = currencyFormatter.format(Number(data.income));
  pendingCount.textContent = countFormatter.format(Number(data.pending_count));
  fuelExpense.textContent = currencyFormatter.format(Number(data.fuel_expense));
  status.textContent = "Resumen del mes actualizado.";
}

function parseHashPage() {
  const page = window.location.hash.replace(/^#/, "").split("/")[0];
  return VALID_PAGES.has(page) ? page : "dashboard";
}

function createFormHistoryHooks(page) {
  return {
    onFormOpen: (closeHandler) => {
      activeFormCloseHandler = closeHandler;
      const formHash = `#${page}/formulario`;
      if (window.location.hash !== formHash) {
        window.history.pushState({ page, form: true }, "", formHash);
      }
    },
    onFormClose: ({ fromPopstate = false } = {}) => {
      activeFormCloseHandler = null;
      if (!fromPopstate && window.history.state?.form) {
        window.history.back();
      }
    },
  };
}

function navigateTo(page, options = {}, { replace = false } = {}) {
  if (!currentSession) return;
  const targetPage = VALID_PAGES.has(page) ? page : "dashboard";
  const targetHash = `#${targetPage}`;

  if (replace) {
    window.history.replaceState({ page: targetPage }, "", targetHash);
  } else if (window.location.hash !== targetHash) {
    window.history.pushState({ page: targetPage }, "", targetHash);
  }

  renderApp(currentSession, targetPage, options, currentProfileSyncError);
}

function renderApp(
  session,
  page = "dashboard",
  options = {},
  profileSyncError = null,
) {
  const {
    createTransfer = false,
    createFuel = false,
    paymentFilter = "",
  } = options;
  activePage = page;
  activeFormCloseHandler = null;
  const content =
    page === "transfers"
      ? '<main class="transfers-page" id="page-content"></main>'
      : page === "fuel"
        ? '<main class="fuel-page" id="page-content"></main>'
        : page === "history"
          ? '<main class="history-page" id="page-content"></main>'
        : `<main id="page-content">${renderDashboardContent(session, currentProfileDisplayName)}</main>`;

  app.innerHTML = `
    <div class="app-shell">
      <header class="app-header">
        <img src="/assets/logo_circular.png" alt="CarWall" />
        <button class="icon-button" id="logout-button" type="button" aria-label="Cerrar sesión">
          Cerrar
        </button>
      </header>

      ${content}
      ${
        profileSyncError
          ? `<p class="profile-sync-warning" role="status">No se pudo sincronizar el nombre de usuario: ${escapeHtml(profileSyncError)}. Los nombres de auditoría podrían no estar actualizados.</p>`
          : ""
      }

      <nav class="bottom-nav" aria-label="Navegación principal">
        <button class="bottom-nav__item ${page === "dashboard" ? "bottom-nav__item--active" : ""}" type="button" data-page="dashboard">
          <svg class="bottom-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 10.5 12 3l9 7.5" />
            <path d="M5 9.5V21h14V9.5" />
            <path d="M9.5 21v-6h5v6" />
          </svg>
          <span>Inicio</span>
        </button>
        <button class="bottom-nav__item ${page === "transfers" ? "bottom-nav__item--active" : ""}" type="button" data-page="transfers">
          <svg class="bottom-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M1 4h14v11H1z" />
            <path d="M15 8h4l4 4v3h-8z" />
            <circle cx="5.5" cy="18" r="2.5" />
            <circle cx="18.5" cy="18" r="2.5" />
          </svg>
          <span>Traslados</span>
        </button>
        <button class="bottom-nav__item ${page === "fuel" ? "bottom-nav__item--active" : ""}" type="button" data-page="fuel">
          <svg class="bottom-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16" />
            <path d="M2 21h15" />
            <path d="M7 7h5v4H7z" />
            <path d="M15 10h2a2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h0V9l-3-3" />
          </svg>
          <span>Combustible</span>
        </button>
        <button class="bottom-nav__item ${page === "history" ? "bottom-nav__item--active" : ""}" type="button" data-page="history">
          <svg class="bottom-nav__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
            <path d="M12 7v5l3 2" />
          </svg>
          <span>Historial</span>
        </button>
      </nav>
    </div>
  `;

  renderPwaControls();

  document
    .querySelector("#logout-button")
    .addEventListener("click", async (event) => {
      event.currentTarget.disabled = true;
      const { error } = await supabase.auth.signOut();

      if (error) {
        event.currentTarget.disabled = false;
        await showAlertDialog({
          title: "No se pudo cerrar la sesión",
          message: error.message,
        });
      }
    });

  document.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      navigateTo(button.dataset.page, {
        createTransfer: button.dataset.createTransfer === "true",
        createFuel: button.dataset.createFuel === "true",
        paymentFilter: button.dataset.paymentFilter || "",
      });
    });
  });

  if (page === "transfers") {
    renderTransfers(document.querySelector("#page-content"), session, {
      createTransferOnLoad: createTransfer,
      paymentFilterName: paymentFilter,
      ...createFormHistoryHooks("transfers"),
    });
  } else if (page === "fuel") {
    renderFuel(document.querySelector("#page-content"), session, {
      createFuelOnLoad: createFuel,
      ...createFormHistoryHooks("fuel"),
    });
  } else if (page === "history") {
    renderHistory(document.querySelector("#page-content"), session);
  } else {
    setupDashboardProfileEditor(session);
    loadDashboardMetrics();
  }
}

let renderedUserId = null;
let currentProfileDisplayName = null;
let currentSession = null;
let currentProfileSyncError = null;
let activePage = "dashboard";
let activeFormCloseHandler = null;

function setupDashboardProfileEditor(session) {
  const editButton = document.querySelector("#edit-profile-name-button");
  const form = document.querySelector("#profile-name-form");
  const input = document.querySelector("#profile-name-input");
  const cancelButton = document.querySelector("#cancel-profile-name-button");
  const status = document.querySelector("#profile-name-status");
  const greeting = document.querySelector("#dashboard-greeting");

  if (!editButton || !form || !input || !cancelButton || !status || !greeting) {
    return;
  }

  editButton.addEventListener("click", () => {
    input.value = resolveDisplayName(session, currentProfileDisplayName);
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
      status.textContent = `No se pudo guardar: ${error.message}`;
      status.classList.add("dashboard__name-status--error");
      return;
    }

    currentProfileDisplayName = data?.display_name ?? trimmedName;
    greeting.textContent = `Hola, ${currentProfileDisplayName}`;
    form.hidden = true;
    editButton.hidden = false;
    status.textContent = "";
  });
}

async function renderAuthenticatedSession(session) {
  const userId = session?.user?.id ?? null;
  if (!userId || renderedUserId === userId) return;

  renderedUserId = userId;
  currentSession = session;
  const { data: profile, error } = await syncAuthenticatedProfile(session.user);
  if (renderedUserId !== userId) return;

  currentProfileDisplayName = profile?.display_name ?? null;
  currentProfileSyncError = error?.message ?? null;
  navigateTo(parseHashPage(), {}, { replace: true });
}

async function login(credentials) {
  const { data, error } = await supabase.auth.signInWithPassword(credentials);

  if (error) {
    return {
      success: false,
      message:
        error.message === "Invalid login credentials"
          ? "Correo electrónico o contraseña incorrectos."
          : error.message,
    };
  }

  await renderAuthenticatedSession(data.session);
  return { success: true };
}

function renderInitialLoading() {
  app.innerHTML = `
    <div class="app-loading" role="status" aria-live="polite">
      <img class="app-loading__logo" src="/assets/logo_circular.png" alt="CarWall" />
      <p>Verificando sesión...</p>
    </div>
  `;
}

async function initialize() {
  renderInitialLoading();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session) {
    await renderAuthenticatedSession(session);
  } else {
    renderLogin(app, login);
  }
}

let deferredInstallPrompt = null;

function renderPwaControls() {
  const header = document.querySelector(".app-header");
  if (!header) return;

  const installButton = document.createElement("button");
  installButton.id = "install-app-button";
  installButton.className = "icon-button pwa-install-button";
  installButton.type = "button";
  installButton.textContent = "Instalar";
  installButton.hidden = true;

  installButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;

    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.hidden = true;
  });

  if (deferredInstallPrompt) {
    installButton.hidden = false;
  }

  header.insertBefore(installButton, document.querySelector("#logout-button"));
}

function updateOnlineStatus() {
  let status = document.querySelector("#pwa-online-status");
  if (!status) {
    status = document.createElement("div");
    status.id = "pwa-online-status";
    status.className = "pwa-online-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    document.body.append(status);
  }

  const isOnline = navigator.onLine;
  status.textContent = isOnline
    ? "Conexión restaurada"
    : "Sin conexión: muestra disponible en caché";
  status.classList.toggle("pwa-online-status--offline", !isOnline);
  status.classList.toggle("pwa-online-status--online", isOnline);
  status.classList.add("pwa-online-status--visible");

  window.clearTimeout(status.hideTimer);
  if (isOnline) {
    status.hideTimer = window.setTimeout(() => {
      status.classList.remove("pwa-online-status--visible");
    }, 3000);
  }
}

function initializePwa() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch((error) => {
        console.error("No se pudo registrar el Service Worker:", error);
      });
    });
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    const button = document.querySelector("#install-app-button");
    if (button) button.hidden = false;
  });

  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    const button = document.querySelector("#install-app-button");
    if (button) button.hidden = true;
  });

  window.addEventListener("online", updateOnlineStatus);
  window.addEventListener("offline", updateOnlineStatus);
  updateOnlineStatus();
}

window.addEventListener("popstate", () => {
  if (!currentSession) return;

  if (activeFormCloseHandler) {
    const closeHandler = activeFormCloseHandler;
    activeFormCloseHandler = null;
    closeHandler({ fromPopstate: true });
    return;
  }

  const nextPage = parseHashPage();
  if (nextPage !== activePage) {
    renderApp(currentSession, nextPage, {}, currentProfileSyncError);
  }
});

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT") {
    renderedUserId = null;
    currentSession = null;
    currentProfileDisplayName = null;
    currentProfileSyncError = null;
    activeFormCloseHandler = null;
    window.history.replaceState(null, "", "#");
    renderLogin(app, login);
  } else if (
    (event === "INITIAL_SESSION" || event === "SIGNED_IN") &&
    session
  ) {
    window.setTimeout(() => {
      void renderAuthenticatedSession(session);
    }, 0);
  }
});

initialize();
initializePwa();
