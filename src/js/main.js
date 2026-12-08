import "../css/main.css";
import { supabase } from "./config/supabase.js";
import { renderLogin } from "./pages/auth/login.js";

const app = document.querySelector("#app");

function renderDashboard(session) {
  const emailName = session.user.email?.split("@")[0] ?? "Usuario";
  const displayName =
    session.user.user_metadata?.full_name ||
    emailName.charAt(0).toUpperCase() + emailName.slice(1);

  app.innerHTML = `
    <div class="app-shell">
      <header class="app-header">
        <img src="/assets/logo_circular.png" alt="CarWall" />
        <button class="icon-button" id="logout-button" type="button" aria-label="Cerrar sesión">
          Cerrar
        </button>
      </header>

      <main class="dashboard">
        <p class="dashboard__greeting">Hola, ${displayName}</p>

        <div class="quick-actions">
          <button class="quick-action quick-action--primary" type="button">
            Nuevo traslado
          </button>
          <button class="quick-action quick-action--secondary" type="button">
            Cargar combustible
          </button>
        </div>

        <section class="dashboard__stats" aria-label="Resumen mensual">
          <article class="stat-card">
            <span class="stat-card__label">Traslados del mes</span>
            <strong class="stat-card__value">—</strong>
          </article>
          <article class="stat-card">
            <span class="stat-card__label">Ingresos del mes</span>
            <strong class="stat-card__value">$—</strong>
          </article>
          <article class="stat-card stat-card--warning">
            <span class="stat-card__label">Pendientes</span>
            <strong class="stat-card__value">—</strong>
          </article>
          <article class="stat-card">
            <span class="stat-card__label">Combustible del mes</span>
            <strong class="stat-card__value">$—</strong>
          </article>
        </section>
      </main>

      <nav class="bottom-nav" aria-label="Navegación principal">
        <button class="bottom-nav__item bottom-nav__item--active" type="button">
          <span aria-hidden="true">⌂</span>
          <span>Inicio</span>
        </button>
        <button class="bottom-nav__item" type="button">
          <span aria-hidden="true">▰</span>
          <span>Traslados</span>
        </button>
        <button class="bottom-nav__item" type="button">
          <span aria-hidden="true">◉</span>
          <span>Combustible</span>
        </button>
        <button class="bottom-nav__item" type="button">
          <span aria-hidden="true">≡</span>
          <span>Historial</span>
        </button>
      </nav>
    </div>
  `;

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

  renderDashboard(data.session);
  return { success: true };
}

async function initialize() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session) {
    renderDashboard(session);
  } else {
    renderLogin(app, login);
  }
}

supabase.auth.onAuthStateChange((event, session) => {
  if (event === "SIGNED_OUT") {
    renderLogin(app, login);
  } else if (session) {
    renderDashboard(session);
  }
});

initialize();
