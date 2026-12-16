import { afterEach, describe, expect, it, vi } from "vitest";
import {
  currentMonthRange,
  formatCount,
  formatCurrency,
  formatDate,
  formatDateTime,
  formatMonthName,
  formatNumber,
  formatOptionalCurrency,
  formatOptionalNumber,
  localDateValue,
  toMontevideoDateValue,
} from "../src/js/utils/format.js";

describe("format.js - utilidades de fecha America/Montevideo", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("convierte UTC de madrugada al día anterior en Montevideo (UTC-3)", () => {
    // 2026-12-16T02:30:00Z -> 2026-12-15 23:30 en America/Montevideo
    expect(toMontevideoDateValue("2026-12-16T02:30:00Z")).toBe("2026-12-15");
  });

  it("mantiene el mismo día cuando ya es de mañana en Montevideo", () => {
    // 2026-12-15T12:00:00Z -> 2026-12-15 09:00 en America/Montevideo
    expect(toMontevideoDateValue("2026-12-15T12:00:00Z")).toBe("2026-12-15");
  });

  it("calcula localDateValue y currentMonthRange usando America/Montevideo", () => {
    vi.useFakeTimers();
    // 2026-01-01T01:30:00Z es todavía 2025-12-31 22:30 en Montevideo
    vi.setSystemTime(new Date("2026-01-01T01:30:00Z"));

    expect(localDateValue()).toBe("2025-12-31");
    expect(currentMonthRange()).toEqual({
      startDate: "2025-12-01",
      endDate: "2026-01-01",
    });
  });

  it("calcula correctamente el fin exclusivo en cambio de año y febrero", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-02-15T15:00:00Z"));
    expect(currentMonthRange()).toEqual({
      startDate: "2026-02-01",
      endDate: "2026-03-01",
    });
  });

  it("formatea fechas YYYY-MM-DD como DD/MM/YYYY y maneja vacíos", () => {
    expect(formatDate("2026-12-15")).toBe("15/12/2026");
    expect(formatDate(null)).toBe("—");
    expect(formatDate("")).toBe("—");
  });

  it("formatea fecha y hora en 24h para America/Montevideo", () => {
    expect(formatDateTime("2026-12-15T15:05:00Z")).toBe("15/12/2026, 12:05");
    expect(formatDateTime(null, "Sin dato")).toBe("Sin dato");
  });

  it("formatea nombres de mes en español", () => {
    expect(formatMonthName(0, 2026)).toMatch(/^enero$/i);
    expect(formatMonthName(11, 2026)).toMatch(/^diciembre$/i);
  });
});

describe("format.js - montos y números", () => {
  it("formatea valores opcionales como '—' cuando faltan, pero conserva el 0", () => {
    expect(formatOptionalCurrency(null)).toBe("—");
    expect(formatOptionalCurrency(undefined)).toBe("—");
    expect(formatOptionalCurrency("")).toBe("—");
    expect(formatOptionalCurrency(0)).toBe(formatCurrency(0));

    expect(formatOptionalNumber(null, " km")).toBe("—");
    expect(formatOptionalNumber("", " L")).toBe("—");
    expect(formatOptionalNumber(0, " km")).toBe(`${formatNumber(0)} km`);
  });

  it("formatea conteos y números con locale es-UY", () => {
    expect(formatCount(1250)).toBe("1.250");
    expect(formatNumber(45.5)).toBe("45,5");
    expect(formatCurrency(1500)).toContain("1.500");
  });
});
