const MONTEVIDEO_TIME_ZONE = "America/Montevideo";

const currencyFormatter = new Intl.NumberFormat("es-UY", {
  style: "currency",
  currency: "UYU",
});

const countFormatter = new Intl.NumberFormat("es-UY");

const numberFormatter = new Intl.NumberFormat("es-UY", {
  maximumFractionDigits: 2,
});

const dateTimeFormatter = new Intl.DateTimeFormat("es-UY", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: MONTEVIDEO_TIME_ZONE,
});

const montevideoDateFormatter = new Intl.DateTimeFormat("en", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: MONTEVIDEO_TIME_ZONE,
});

const monthFormatter = new Intl.DateTimeFormat("es-UY", {
  month: "long",
});

export function formatCurrency(value) {
  return currencyFormatter.format(Number(value));
}

export function formatOptionalCurrency(value) {
  return value === null || value === undefined || value === ""
    ? "—"
    : formatCurrency(value);
}

export function formatCount(value) {
  return countFormatter.format(Number(value));
}

export function formatNumber(value) {
  return numberFormatter.format(Number(value));
}

export function formatOptionalNumber(value, suffix = "") {
  return value === null || value === undefined || value === ""
    ? "—"
    : `${formatNumber(value)}${suffix}`;
}

export function formatDate(value) {
  if (!value) return "—";
  const [year, month, day] = String(value).slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

export function formatDateTime(value, fallback = "—") {
  return value ? dateTimeFormatter.format(new Date(value)) : fallback;
}

export function formatMonthName(monthIndex, year = 2024) {
  return monthFormatter.format(new Date(Number(year), monthIndex, 1));
}

/**
 * Convierte una fecha (o la fecha actual) a YYYY-MM-DD en zona America/Montevideo.
 */
export function toMontevideoDateValue(value = new Date()) {
  const date = value instanceof Date ? value : new Date(value);
  const parts = Object.fromEntries(
    montevideoDateFormatter
      .formatToParts(date)
      .map(({ type, value: partValue }) => [type, partValue]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function localDateValue() {
  return toMontevideoDateValue(new Date());
}

/**
 * Devuelve el rango [inicio, fin exclusivo) del mes actual en America/Montevideo.
 */
export function currentMonthRange() {
  const today = localDateValue();
  const [yearStr, monthStr] = today.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);

  return {
    startDate: `${yearStr}-${monthStr}-01`,
    endDate: new Date(Date.UTC(year, month, 1)).toISOString().slice(0, 10),
  };
}
