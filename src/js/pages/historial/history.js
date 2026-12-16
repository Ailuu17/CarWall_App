import { getHistoryEvents } from "../../services/history.js";
import {
  auditActorLabel,
  getProfilesByIds,
} from "../../services/profiles.js";
import {
  formatCurrency,
  formatDateTime,
  formatNumber,
  toMontevideoDateValue,
} from "../../utils/format.js";
import { escapeHtml } from "../../utils/html.js";

function eventDateValue(value) {
  return value ? toMontevideoDateValue(value) : "";
}

function eventDescription(event) {
  if (event.type === "transfer") {
    return {
      typeLabel: "Traslado",
      title: event.record.cliente || "Cliente no disponible",
      detail: [
        event.record.vehiculo,
        formatCurrency(event.record.costo),
      ]
        .filter(Boolean)
        .join(" · "),
    };
  }

  return {
    typeLabel: "Combustible",
    title: `${formatNumber(event.record.kilometros)} km`,
    detail: `${formatNumber(event.record.litros)} L · ${formatCurrency(event.record.precio)}`,
  };
}

function eventMarkup(event, session, profiles) {
  const description = eventDescription(event);
  const isArchived = event.action === "Archivado";

  return `
    <article class="record-card history-event ${isArchived ? "history-event--archived" : ""}">
      <div class="history-event__heading">
        <div>
          <span class="history-event__type">${description.typeLabel}</span>
          <h2>${escapeHtml(description.title)}</h2>
        </div>
        <span class="history-event__action ${isArchived ? "history-event__action--archived" : ""}">${event.action}</span>
      </div>
      <p class="history-event__detail">${escapeHtml(description.detail)}</p>
      <div class="history-event__meta">
        <span>${escapeHtml(auditActorLabel(event.actorId, profiles, session))}</span>
        <time datetime="${escapeHtml(event.occurredAt)}">${escapeHtml(formatDateTime(event.occurredAt, "Fecha no disponible"))}</time>
      </div>
    </article>
  `;
}

function filteredEvents(events, filters) {
  return events.filter((event) => {
    if (filters.type && event.type !== filters.type) return false;
    if (filters.actor && event.actorId !== filters.actor) return false;

    const eventDate = eventDateValue(event.occurredAt);
    if (filters.from && (!eventDate || eventDate < filters.from)) return false;
    if (filters.to && (!eventDate || eventDate > filters.to)) return false;
    return true;
  });
}

function renderActorOptions(events, session, profiles) {
  const actors = [...new Set(events.map((event) => event.actorId).filter(Boolean))]
    .sort((left, right) =>
      auditActorLabel(left, profiles, session).localeCompare(
        auditActorLabel(right, profiles, session),
        "es",
      ),
    );

  return actors
    .map(
      (actorId) =>
        `<option value="${escapeHtml(actorId)}">${escapeHtml(auditActorLabel(actorId, profiles, session))}</option>`,
    )
    .join("");
}

export async function renderHistory(container, session) {
  container.innerHTML = `
    <section class="history">
      <div class="page__heading">
        <div>
          <h1>Historial</h1>
          <p>Creaciones, modificaciones y archivos de traslados y cargas.</p>
        </div>
      </div>
      <div class="filter-panel history-filters" aria-label="Filtros del historial">
        <label>
          Tipo
          <select id="history-type">
            <option value="">Todos</option>
            <option value="transfer">Traslados</option>
            <option value="fuel">Combustible</option>
          </select>
        </label>
        <label>
          Usuario
          <select id="history-actor">
            <option value="">Todos</option>
          </select>
        </label>
        <label>
          Desde
          <input id="history-from" type="date" />
        </label>
        <label>
          Hasta
          <input id="history-to" type="date" />
        </label>
      </div>
      <div class="status-row">
        <p class="status-message" id="history-status" role="status" aria-live="polite">
          Cargando historial...
        </p>
        <button class="secondary-button retry-button" id="history-retry" type="button" hidden>
          Reintentar
        </button>
      </div>
      <div class="record-list" id="history-list"></div>
    </section>
  `;

  const status = container.querySelector("#history-status");
  const retryButton = container.querySelector("#history-retry");
  const list = container.querySelector("#history-list");
  const filters = {
    type: container.querySelector("#history-type"),
    actor: container.querySelector("#history-actor"),
    from: container.querySelector("#history-from"),
    to: container.querySelector("#history-to"),
  };

  const { data: events, error } = await getHistoryEvents();
  if (error) {
    status.textContent = `No se pudo cargar el historial: ${error.message}`;
    status.classList.add("status-message--error");
    retryButton.hidden = false;
    retryButton.onclick = () => renderHistory(container, session);
    return;
  }

  const { data: profiles, error: profilesError } = await getProfilesByIds(
    events.map((event) => event.actorId),
  );
  const profileWarning = profilesError
    ? ` No se pudieron cargar los nombres de auditoría: ${profilesError.message}`
    : "";
  filters.actor.insertAdjacentHTML(
    "beforeend",
    renderActorOptions(events, session, profiles),
  );

  function updateList() {
    const visibleEvents = filteredEvents(events, {
      type: filters.type.value,
      actor: filters.actor.value,
      from: filters.from.value,
      to: filters.to.value,
    });

    list.innerHTML = visibleEvents.length
      ? visibleEvents.map((event) => eventMarkup(event, session, profiles)).join("")
      : '<p class="record-list__empty">No hay eventos que coincidan con los filtros.</p>';
    status.textContent = `${visibleEvents.length} ${visibleEvents.length === 1 ? "evento" : "eventos"}${profileWarning}`;
  }

  Object.values(filters).forEach((filter) => {
    filter.addEventListener("change", updateList);
  });

  updateList();
}
