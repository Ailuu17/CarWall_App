import { afterEach, describe, expect, it, vi } from "vitest";
import { escapeHtml } from "../src/js/utils/html.js";
import { isOfflineError } from "../src/js/utils/pwa.js";

describe("html.js - escapeHtml", () => {
  it("escapa caracteres especiales HTML", () => {
    expect(escapeHtml(`<script>alert("x" & 'y')</script>`)).toBe(
      "&lt;script&gt;alert(&quot;x&quot; &amp; &#39;y&#39;)&lt;/script&gt;",
    );
  });

  it("maneja null y undefined como cadena vacía", () => {
    expect(escapeHtml(null)).toBe("");
    expect(escapeHtml(undefined)).toBe("");
  });
});

describe("pwa.js - isOfflineError", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("detecta cuando navigator.onLine es false", () => {
    vi.stubGlobal("navigator", { onLine: false });
    expect(isOfflineError({ message: "Cualquier error" })).toBe(true);
  });

  it("detecta errores de red aunque navigator.onLine sea true", () => {
    vi.stubGlobal("navigator", { onLine: true });
    expect(isOfflineError({ message: "TypeError: Failed to fetch" })).toBe(true);
    expect(isOfflineError({ message: "NetworkError when attempting to fetch resource." })).toBe(true);
    expect(isOfflineError({ message: "Violación de restricción CHECK" })).toBe(false);
  });
});
