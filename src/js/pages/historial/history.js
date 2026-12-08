import { getHistoryEvents } from "../../services/history.js";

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

function actorLabel(userId, session) {
  if (!userId) return "Usuario no disponible";
  if (userId === session.user.id) {
    return session.user.email || "Usuario actual";
  }
  return `Usuario ${userId.slice(0, 8)}`;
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

function eventMarkup(event, session) {
  const description = eventDescription(event);

  return `
    <article class="history-event">
      <div class="history-event__heading">
        <div>
          <span class="history-event__type">${description.typeLabel}</span>
          <h2>${escapeHtml(description.title)}</h2>
        </div>
        <span class="history-event__action">${event.action}</span>
      </div>
      <p class="history-event__detail">${escapeHtml(description.detail)}</p>
      <div class="history-event__meta">
        <span>${escapeHtml(actorLabel(event.actorId, session))}</span>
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

function renderActorOptions(events, session) {
  const actors = [...new Set(events.map((event) => event.actorId).filter(Boolean))]
    .sort((left, right) =>
      actorLabel(left, session).localeCompare(actorLabel(right, session), "es"),
    );

  return actors
    .map(
      (actorId) =>
        `<option value="${escapeHtml(actorId)}">${escapeHtml(actorLabel(actorId, session))}</option>`,
    )
    .join("");
}

export async function renderHistory(container, session) {
  container.innerHTML = `
    <section class="history">
      <div class="history__heading">
        <div>
          <h1>Historial</h1>
          <p>Creaciones y modificaciones de traslados y cargas.</p>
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
      <p class="history__status" id="history-status" role="status" aria-live="polite">
        Cargando historial...
      </p>
      <div class="history-list" id="history-list"></div>
    </section>
  `;

  const status = container.querySelector("#history-status");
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
    return;
  }

  filters.actor.insertAdjacentHTML("beforeend", renderActorOptions(events, session));

  function updateList() {
    const visibleEvents = filteredEvents(events, {
      type: filters.type.value,
      actor: filters.actor.value,
      from: filters.from.value,
      to: filters.to.value,
    });

    list.innerHTML = visibleEvents.length
      ? visibleEvents.map((event) => eventMarkup(event, session)).join("")
      : '<p class="history-list__empty">No hay eventos que coincidan con los filtros.</p>';
    status.textContent = `${visibleEvents.length} ${visibleEvents.length === 1 ? "evento" : "eventos"}`;
  }

  Object.values(filters).forEach((filter) => {
    filter.addEventListener("change", updateList);
  });

  updateList();
}
