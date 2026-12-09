-- Propósito: Lista de verificación de bugs, inconsistencias, pendientes y mejoras detectadas en la revisión técnica para ir marcando como resueltas.

# Por revisar — CarWall

> Fecha de revisión: 08/12/2026  
> Referencia: [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md), [PROJECT_PROGRESS.md](PROJECT_PROGRESS.md) y [Diseño_pantallas.md](Diseño_pantallas.md)

---

## 1. Bugs e inconsistencias críticas (Prioridad alta)

- [x] **Corregir acceso rápido "Nuevo traslado" en `src/js/pages/traslados/transfers.js`**
  - Mover `if (createTransferOnLoad && loaded) openForm();` fuera del listener de clic del botón `archive` (líneas 434-435) hacia el final de `renderTransfers` (junto a `await refreshTransfers()` en la línea 439), igual que en `src/js/pages/combustible/fuel.js`.
- [x] **Evitar reset de pantalla y doble render en `onAuthStateChange` (`src/js/main.js`)**
  - Filtrado por eventos (`SIGNED_OUT`, `INITIAL_SESSION`, `SIGNED_IN`) ignorando `TOKEN_REFRESHED` y control con `renderedUserId` para evitar doble render con `initialize()` / `login()`.
- [x] **Corregir política RLS duplicada y SQL redundante en `supabase/BaseDeDatos.sql`**
  - Verificar `"Usuarios autenticados pueden ver medios de pago"` (ya aparecía una sola vez en líneas 167-171).
  - Limpiar el `ALTER TABLE public.traslados ADD COLUMN IF NOT EXISTS archivado` redundante (líneas 56-57) dado que `CREATE TABLE traslados` ya incluye `archivado` (línea 52).
- [x] **Corregir `CONFIG_SUPABASE.md` y evitar exponer credenciales en docs**
  - Unificar nombres de variables a `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (actualmente dice `SUPABASE_URL` y `SUPABASE_ANON_KEY`, incompatibles con Vite y distintos a `.env.example`).
  - Quitar la URL y clave reales de `CONFIG_SUPABASE.md` (dejar solo placeholders o instrucciones apuntando a `.env`).
- [x] **Resolver el límite silencioso de 1000 filas en Traslados y Combustible**
  - Paginado por bloques de 1000 filas en cliente (`.range()`) en `getTransfers()` (`src/js/services/transfers.js`) y `getFuelEntries()` (`src/js/services/fuel.js`), igual que en `src/js/services/history.js`. (Queda como mejora futura pasar a paginación/filtrado en servidor cuando crezca el volumen).

---

## 2. Inconsistencias entre documentación, diseño y código

- [x] **Actualizar paleta de colores en `PROJECT_CONTEXT.md`**
  - Alinear `#123B67` / `#F28C28` con `#1d3455` / `#c46f38` usados en `Diseño_pantallas.md`, `PROJECT_PROGRESS.md` y `src/css/main.css` (corregido typo `#1d34557` → `#1d3455`).
- [x] **Revisar contradicción documental sobre cálculo de rendimiento km/L**
  - Aclarado como observación en `PROJECT_PROGRESS.md` (sesión 07/12) que el cálculo automático fue una evaluación inicial descartada para esta versión (consistente con `PROJECT_CONTEXT.md` y la sesión 08/12).
- [x] **Mejorar iconos de navegación inferior y corregir tamaño desigual en `Inicio`**
  - Reemplazados los símbolos Unicode (`⌂`, `▰`, `◉`, `≡`) en `src/js/main.js` por iconos SVG inline uniformes.
  - Eliminada la regla `.bottom-nav__item:first-child { font-size: 1.1rem; }` en `src/css/main.css` para igualar el tamaño del texto `"Inicio"` con los demás botones.
- [x] **Sincronizar el saludo del Dashboard con la tabla `profiles`**
  - Leído/mostrado `display_name` desde `profiles` en `renderDashboardContent` (`src/js/main.js`), evitando que `syncAuthenticatedProfile` (`src/js/services/profiles.js`) sobrescriba nombres existentes, y agregada edición inline de nombre visible desde el Dashboard (Opción B).
- [x] **Limpiar archivos duplicados o residuales**
  - Eliminados los 3 logos duplicados de `assets/` (`logo_circular.png`, `logo_cuadrado.jpg`, `logo_sin_fondo.png`), conservando los de `public/assets/` y los demás recursos de marca en `assets/`.
  - Eliminado `Vite.txt` de la raíz.

---

## 3. Faltantes funcionales y mejoras de UX móvil

- [ ] **Soportar navegación con botón "Atrás" en Android (`location.hash` / `history.pushState`)**
  - Sincronizar la vista activa (y la apertura de formularios) con la URL/historial del navegador para que tocar "Atrás" en Android cierre el formulario o vuelva al Dashboard en lugar de salir de la PWA.
- [ ] **Hacer clicable la tarjeta "Pendientes" del Dashboard**
  - Al tocar la tarjeta de pagos pendientes en el Dashboard, navegar a Traslados con el filtro de medio de pago preseleccionado en `"Pendiente"`.
- [ ] **Diferenciar registros archivados en el módulo Historial**
  - Incluir `archivado` en la consulta de `getHistoryEvents()` (`src/js/services/history.js`) para etiquetar claramente `"Archivado"` (en lugar de mostrarlo igual que `"Modificado"`).
- [ ] **Agregar botón "Reintentar" ante errores de red**
  - Permitir recargar desde el mismo estado de error en Dashboard, Traslados, Combustible e Historial (muy útil en ruta con señal intermitente).
- [ ] **Mostrar estado visual de carga inicial mientras se verifica la sesión**
  - Evitar que `#app` quede en blanco mientras resuelve `supabase.auth.getSession()` en `initialize()` (`src/js/main.js`).
- [ ] **Mejorar ubicación de formularios y validaciones de entrada**
  - Evitar renderizar los formularios de Nuevo/Editar debajo de toda la lista (mostrar como vista dedicada, panel superior o modal para no mantener ni scrollear todo el listado en celular).
  - Aplicar `.trim()` a campos de texto (`cliente`, `vehiculo`, `km_carga`, `km_llegada`) antes de guardar y validar que no queden solo espacios.
  - Normalizar separador decimal en búsquedas numéricas de Combustible (ej. buscar `"70,5"` y encontrar `70.5`).
  - Evaluar mostrar como referencia informativa el último kilometraje registrado al cargar combustible (para ayudar al chofer a calcular `kilometros_realizados` sin equivocarse).
  - Reemplazar `window.confirm` / `window.alert` por confirmaciones/avisos integrados en la interfaz PWA.

---

## 4. Arquitectura, división de código y CSS

- [ ] **Extraer utilidades compartidas a `src/js/utils/` (carpeta actualmente vacía)**
  - Crear utilidades únicas para `escapeHtml`, formateo de moneda UYU, formateo de números, formateo de fecha/hora y cálculo de fecha actual.
  - Unificar `localDateValue()` (`transfers.js` y `fuel.js`) para que use explícitamente `timeZone: "America/Montevideo"` igual que `main.js` y `history.js`, en lugar de depender de la zona horaria del dispositivo.
- [ ] **Extraer lógica de Dashboard y PWA fuera de `src/js/main.js`**
  - Mover el Dashboard a `src/js/pages/dashboard/` (carpeta actualmente vacía).
  - Mover el registro del Service Worker, prompt de instalación y estado online/offline a un módulo dedicado (ej. `src/js/utils/pwa.js`).
- [ ] **Extraer componentes reutilizables a `src/js/components/` (carpeta actualmente vacía)**
  - Crear componente compartido para el bloque de auditoría (`Creado por / Modificado por`) usado tanto en `transfers.js` como en `fuel.js`.
  - Dividir `transfers.js` (440 líneas) y `fuel.js` (423 líneas) separando listado/filtros del formulario de alta/edición.
- [ ] **Refactorizar estilos repetidos en `src/css/main.css` (1033 líneas)**
  - Unificar clases duplicadas entre `.transfer-*`, `.fuel-*` y `.history-*` en clases base compartidas (`.page`, `.filter-panel`, `.record-card`, `.form-card`, `.audit-box`, `.status-message`).
- [ ] **Corregir `aria-live="polite"` en `index.html`**
  - Quitar `aria-live="polite"` de `<div id="app">` (`index.html` línea 21) y mantenerlo únicamente en las regiones de estado específicas (`#dashboard-status`, `#transfer-status`, etc.).

---

## 5. Base de datos, PWA y calidad a mediano plazo

- [ ] **Reforzar restricciones y políticas en SQL (`supabase/BaseDeDatos.sql` y nueva migración si aplica)**
  - Agregar `CHECK (char_length(btrim(...)) > 0)` en campos de texto obligatorios de `traslados`.
  - Agregar `CHECK (kilometros >= 0)` y `CHECK (kilometros_realizados >= 0)` en `combustible`.
  - Agregar `WITH CHECK (true)` explícito en las políticas `FOR UPDATE` de `traslados` y `combustible`.
  - Evaluar triggers `BEFORE INSERT OR UPDATE` en PostgreSQL para `creado_en`, `creado_por`, `modificado_en` y `modificado_por` para no depender del reloj del dispositivo del usuario.
- [ ] **Mejorar estrategia de caché y manejo de errores en `public/sw.js`**
  - Manejar `.catch()` cuando falla la red para recursos no cacheados (líneas 65-71).
  - Definir estrategia de limpieza/versionado de assets compilados por Vite (para no acumular bundles viejos en `carwall-shell-v1` tras cada deploy).
  - Avisar claramente al usuario cuando intenta guardar/editar sin conexión (o evaluar cola offline con IndexedDB a futuro si se requiere registrar viajes sin señal).
- [ ] **Agregar herramientas básicas de calidad (linter y tests)**
  - Evaluar incorporar `eslint` y tests unitarios (ej. `vitest`) para utilidades de fechas `America/Montevideo`, filtros, ordenamientos y cálculos de montos antes de sumar módulos futuros (facturación, exportación PDF/Excel).
