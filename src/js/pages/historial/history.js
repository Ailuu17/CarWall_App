import { getHistoryEvents } from "../../services/history.js";
import {
  auditActorLabel,
  getProfilesByIds,
} from "../../services/profiles.js";

const dateTimeFormatter = new Intl.DateTimeFormat("es-UY", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "America/Montevideo",
});
const numberFormatter = new Intl.NumberFormat("es-UY", {
  maximumFractionDigits: 2,
});
const currencyFormatter = new Intl.NumberFormat("es-UY", {
  style: "currency",
  currency: "UYU",
});
const localDateFormatter = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: "America/Montevideo",
});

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

function eventDateValue(value) {
  if (!value) return "";
  const parts = Object.fromEntries(
    localDateFormatter
      .formatToParts(new Date(value))
      .map(({ type, value: partValue }) => [type, partValue]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function formatDateTime(value) {
  return value ? dateTimeFormatter.format(new Date(value)) : "Fecha no disponible";
}

function eventDescription(event) {
  if (event.type === "transfer") {
    return {
      typeLabel: "Traslado",
      title: event.record.cliente || "Cliente no disponible",
      detail: [
        event.record.vehiculo,
        currencyFormatter.format(Number(event.record.costo)),
      ]
        .filter(Boolean)
        .join(" · "),
    };
  }

  return {
    typeLabel: "Combustible",
    title: `${numberFormatter.format(Number(event.record.kilometros))} km`,
    detail: `${numberFormatter.format(Number(event.record.litros))} L · ${currencyFormatter.format(Number(event.record.precio))}`,
  };
}

function eventMarkup(event, session, profiles) {
  const description = eventDescription(event);
  const isArchived = event.action === "Archivado";

  return `
    <article class="history-event ${isArchived ? "history-event--archived" : ""}">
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
        <time datetime="${escapeHtml(event.occurredAt)}">${escapeHtml(formatDateTime(event.occurredAt))}</time>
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
      <div class="history__heading">
        <div>
          <h1>Historial</h1>
          <p>Creaciones, modificaciones y archivos de traslados y cargas.</p>
        </div>
      </div>
      <div class="history-filters" aria-label="Filtros del historial">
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
        <p class="history__status" id="history-status" role="status" aria-live="polite">
          Cargando historial...
        </p>
        <button class="secondary-button retry-button" id="history-retry" type="button" hidden>
          Reintentar
        </button>
      </div>
      <div class="history-list" id="history-list"></div>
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
    status.classList.add("history__status--error");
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
      : '<p class="history-list__empty">No hay eventos que coincidan con los filtros.</p>';
    status.textContent = `${visibleEvents.length} ${visibleEvents.length === 1 ? "evento" : "eventos"}${profileWarning}`;
  }

  Object.values(filters).forEach((filter) => {
    filter.addEventListener("change", updateList);
  });

  updateList();
}
