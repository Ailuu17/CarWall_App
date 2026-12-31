let deferredInstallPrompt = null;

export const OFFLINE_MUTATION_MESSAGE =
  "Sin conexión a internet. Conéctate para guardar o modificar registros.";

/**
 * Indica si un error corresponde a falta de conectividad o fallo de red.
 */
export function isOfflineError(error) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return true;
  }

  const text = `${error?.message ?? ""} ${error?.details ?? ""}`.toLowerCase();
  return (
    text.includes("failed to fetch") ||
    text.includes("networkerror") ||
    text.includes("network request failed") ||
    text.includes("load failed")
  );
}

/**
 * Inserta el botón de instalación PWA en la cabecera si corresponde.
 */
export function renderPwaControls() {
  const header = document.querySelector(".app-header");
  if (!header) return;

  const installButton = document.createElement("button");
  installButton.id = "install-app-button";
  installButton.className = "icon-button pwa-install-button";
  installButton.type = "button";
  installButton.textContent = "Instalar";
  installButton.hidden = !deferredInstallPrompt;

  installButton.addEventListener("click", async () => {
    if (!deferredInstallPrompt) return;

    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    installButton.hidden = true;
  });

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

/**
 * Registra el Service Worker y escucha eventos de instalación y conectividad.
 */
export function initializePwa() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch((error) => {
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
