import "../css/main.css";
import { supabase } from "./config/supabase.js";
import { renderLogin } from "./pages/auth/login.js";
import { renderDashboard } from "./pages/dashboard/dashboard.js";
import { renderFuel } from "./pages/combustible/fuel.js";
import { renderHistory } from "./pages/historial/history.js";
import { renderTransfers } from "./pages/traslados/transfers.js";
import { showAlertDialog } from "./components/dialog.js";
import { syncAuthenticatedProfile } from "./services/profiles.js";
import { escapeHtml } from "./utils/html.js";
import { initializePwa, renderPwaControls } from "./utils/pwa.js";

const app = document.querySelector("#app");
const VALID_PAGES = new Set(["dashboard", "transfers", "fuel", "history"]);
const PAGE_CLASSES = {
  dashboard: "",
  transfers: "page transfers-page",
  fuel: "page fuel-page",
  history: "page history-page",
};

let renderedUserId = null;
let currentProfileDisplayName = null;
let currentSession = null;
let currentProfileSyncError = null;
let activePage = "dashboard";
let activeFormCloseHandler = null;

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

  const mainClass = PAGE_CLASSES[page] ?? "";

  app.innerHTML = `
    <div class="app-shell">
      <header class="app-header">
        <img src="${import.meta.env.BASE_URL}assets/logo_circular.png" alt="CarWall" />
        <button class="icon-button" id="logout-button" type="button" aria-label="Cerrar sesión">
          Cerrar
        </button>
      </header>

      <main${mainClass ? ` class="${mainClass}"` : ""} id="page-content"></main>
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

  document.querySelectorAll(".bottom-nav [data-page]").forEach((button) => {
    button.addEventListener("click", () => {
      navigateTo(button.dataset.page);
    });
  });

  const pageContainer = document.querySelector("#page-content");

  if (page === "transfers") {
    renderTransfers(pageContainer, session, {
      createTransferOnLoad: createTransfer,
      paymentFilterName: paymentFilter,
      ...createFormHistoryHooks("transfers"),
    });
  } else if (page === "fuel") {
    renderFuel(pageContainer, session, {
      createFuelOnLoad: createFuel,
      ...createFormHistoryHooks("fuel"),
    });
  } else if (page === "history") {
    renderHistory(pageContainer, session);
  } else {
    renderDashboard(pageContainer, session, {
      profileDisplayName: currentProfileDisplayName,
      onProfileNameUpdate: (newName) => {
        currentProfileDisplayName = newName;
      },
      onNavigate: (targetPage, navOptions) => navigateTo(targetPage, navOptions),
    });
  }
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
      <img class="app-loading__logo" src="${import.meta.env.BASE_URL}assets/logo_circular.png" alt="CarWall" />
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
