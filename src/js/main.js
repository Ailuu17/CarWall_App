import "../css/main.css";
import { supabase } from "./config/supabase.js";
import { getDashboardMetrics } from "./services/dashboard.js";
import { renderLogin } from "./pages/auth/login.js";
import { renderFuel } from "./pages/combustible/fuel.js";
import { renderHistory } from "./pages/historial/history.js";
import { renderTransfers } from "./pages/traslados/transfers.js";
import { syncAuthenticatedProfile } from "./services/profiles.js";

const app = document.querySelector("#app");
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

function renderDashboardContent(session) {
  const emailName = session.user.email?.split("@")[0] ?? "Usuario";
  const displayName =
    session.user.user_metadata?.full_name ||
    emailName.charAt(0).toUpperCase() + emailName.slice(1);

  return `
    <section class="dashboard">
      <p class="dashboard__greeting">Hola, ${escapeHtml(displayName)}</p>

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
        <article class="stat-card stat-card--warning">
          <span class="stat-card__label">Pendientes</span>
          <strong class="stat-card__value" id="dashboard-pending-count">—</strong>
        </article>
        <article class="stat-card">
          <span class="stat-card__label">Combustible del mes</span>
          <strong class="stat-card__value" id="dashboard-fuel-expense">$—</strong>
        </article>
      </section>
      <p class="dashboard__status" id="dashboard-status" role="status" aria-live="polite">
        Cargando resumen...
      </p>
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
  if (!status) return;
  const transferCount = dashboard.querySelector("#dashboard-transfer-count");
  const income = dashboard.querySelector("#dashboard-income");
  const pendingCount = dashboard.querySelector("#dashboard-pending-count");
  const fuelExpense = dashboard.querySelector("#dashboard-fuel-expense");

  const { startDate, endDate } = currentMonthRange();
  const { data, error } = await getDashboardMetrics(startDate, endDate);

  if (error) {
    status.textContent = `No se pudieron cargar los indicadores: ${error.message}`;
    status.classList.add("dashboard__status--error");
    return;
  }

  transferCount.textContent = countFormatter.format(Number(data.transfers_count));
  income.textContent = currencyFormatter.format(Number(data.income));
  pendingCount.textContent = countFormatter.format(Number(data.pending_count));
  fuelExpense.textContent = currencyFormatter.format(Number(data.fuel_expense));
  status.textContent = "Resumen del mes actualizado.";
}

function renderApp(
  session,
  page = "dashboard",
  createTransfer = false,
  createFuel = false,
  profileSyncError = null,
) {
  const content =
    page === "transfers"
      ? '<main class="transfers-page" id="page-content"></main>'
      : page === "fuel"
        ? '<main class="fuel-page" id="page-content"></main>'
        : page === "history"
          ? '<main class="history-page" id="page-content"></main>'
        : `<main id="page-content">${renderDashboardContent(session)}</main>`;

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
          <span aria-hidden="true">⌂</span>
          <span>Inicio</span>
        </button>
        <button class="bottom-nav__item ${page === "transfers" ? "bottom-nav__item--active" : ""}" type="button" data-page="transfers">
          <span aria-hidden="true">▰</span>
          <span>Traslados</span>
        </button>
        <button class="bottom-nav__item ${page === "fuel" ? "bottom-nav__item--active" : ""}" type="button" data-page="fuel">
          <span aria-hidden="true">◉</span>
          <span>Combustible</span>
        </button>
        <button class="bottom-nav__item ${page === "history" ? "bottom-nav__item--active" : ""}" type="button" data-page="history">
          <span aria-hidden="true">≡</span>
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
        window.alert(`No se pudo cerrar la sesión: ${error.message}`);
      }
    });

  document.querySelectorAll("[data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      renderApp(
        session,
        button.dataset.page,
        button.dataset.createTransfer === "true",
        button.dataset.createFuel === "true",
        profileSyncError,
      );
    });
  });

  if (page === "transfers") {
    renderTransfers(
      document.querySelector("#page-content"),
      session,
      createTransfer,
    );
  } else if (page === "fuel") {
    renderFuel(document.querySelector("#page-content"), session, createFuel);
  } else if (page === "history") {
    renderHistory(document.querySelector("#page-content"), session);
  } else {
    loadDashboardMetrics();
  }
}

let renderedUserId = null;

async function renderAuthenticatedSession(session) {
  const userId = session?.user?.id ?? null;
  if (!userId || renderedUserId === userId) return;

  renderedUserId = userId;
  const { error } = await syncAuthenticatedProfile(session.user);
  if (renderedUserId !== userId) return;

  renderApp(session, "dashboard", false, false, error?.message ?? null);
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

async function initialize() {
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

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT") {
    renderedUserId = null;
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
