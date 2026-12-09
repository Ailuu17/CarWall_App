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

let dialogCounter = 0;

/**
 * Muestra un diálogo modal nativo para confirmar una acción.
 */
export function showConfirmDialog({
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  destructive = false,
}) {
  return new Promise((resolve) => {
    dialogCounter += 1;
    const titleId = `confirm-dialog-title-${dialogCounter}`;
    const descId = `confirm-dialog-desc-${dialogCounter}`;
    const dialog = document.createElement("dialog");
    dialog.className = "app-dialog app-dialog--confirm";
    dialog.setAttribute("aria-labelledby", titleId);
    dialog.setAttribute("aria-describedby", descId);

    dialog.innerHTML = `
      <div class="app-dialog__body">
        <h1 class="app-dialog__title" id="${titleId}">${escapeHtml(title)}</h1>
        <p class="app-dialog__message" id="${descId}">${escapeHtml(message)}</p>
        <form class="app-dialog__actions" method="dialog">
          <button class="secondary-button" type="submit" value="cancel" autofocus>
            ${escapeHtml(cancelLabel)}
          </button>
          <button class="${destructive ? "archive-button" : "primary-button"}" type="submit" value="confirm">
            ${escapeHtml(confirmLabel)}
          </button>
        </form>
      </div>
    `;

    dialog.addEventListener("close", () => {
      const confirmed = dialog.returnValue === "confirm";
      dialog.returnValue = "";
      dialog.remove();
      resolve(confirmed);
    });

    document.body.append(dialog);
    dialog.showModal();
  });
}

/**
 * Muestra un diálogo modal nativo informativo (reemplazo de window.alert).
 */
export function showAlertDialog({ title = "Aviso", message, buttonLabel = "Aceptar" }) {
  return new Promise((resolve) => {
    dialogCounter += 1;
    const titleId = `alert-dialog-title-${dialogCounter}`;
    const descId = `alert-dialog-desc-${dialogCounter}`;
    const dialog = document.createElement("dialog");
    dialog.className = "app-dialog app-dialog--confirm";
    dialog.setAttribute("aria-labelledby", titleId);
    dialog.setAttribute("aria-describedby", descId);

    dialog.innerHTML = `
      <div class="app-dialog__body">
        <h1 class="app-dialog__title" id="${titleId}">${escapeHtml(title)}</h1>
        <p class="app-dialog__message" id="${descId}">${escapeHtml(message)}</p>
        <form class="app-dialog__actions" method="dialog">
          <button class="primary-button" type="submit" value="ok" autofocus>
            ${escapeHtml(buttonLabel)}
          </button>
        </form>
      </div>
    `;

    dialog.addEventListener("close", () => {
      dialog.returnValue = "";
      dialog.remove();
      resolve();
    });

    document.body.append(dialog);
    dialog.showModal();
  });
}
