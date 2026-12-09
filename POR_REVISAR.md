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

- [x] **Soportar navegación con botón "Atrás" en Android (`location.hash` / `history.pushState`)**
  - Sincronizada la vista activa y la apertura/cierre de formularios con `location.hash` y `history.pushState` / `popstate` en `src/js/main.js`, `src/js/pages/traslados/transfers.js` y `src/js/pages/combustible/fuel.js`.
- [x] **Hacer clicable la tarjeta "Pendientes" del Dashboard**
  - Convertida en botón interactivo (`stat-card--interactive`) en `src/js/main.js` para navegar a Traslados con el filtro de medio de pago preseleccionado en `"Pendiente"`.
- [x] **Diferenciar registros archivados en el módulo Historial**
  - Incluido `archivado` en `getHistoryEvents()` (`src/js/services/history.js`) y etiquetado `"Archivado"` con estilo diferenciado en `src/js/pages/historial/history.js`.
- [x] **Agregar botón "Reintentar" ante errores de red**
  - Agregado botón `"Reintentar"` en los estados de error de Dashboard, Traslados, Combustible e Historial.
- [x] **Mostrar estado visual de carga inicial mientras se verifica la sesión**
  - Agregado estado visual `.app-loading` en `initialize()` (`src/js/main.js`) mientras resuelve `supabase.auth.getSession()`.
- [x] **Mejorar ubicación de formularios y validaciones de entrada**
  - Convertidos los formularios de Nuevo/Editar en modales nativos `<dialog>` (`showModal()`) en Traslados y Combustible.
  - Aplicado `.trim()` y validación de solo espacios con `aria-invalid` y foco en `cliente`, `vehiculo`, `km_carga` y `km_llegada`.
  - Normalizado el separador decimal (`,` → `.`) en búsquedas numéricas de Combustible.
  - Agregada referencia informativa del último kilometraje registrado al crear una carga de combustible.
  - Reemplazados `window.confirm` y `window.alert` por diálogos modales nativos integrados (`src/js/components/dialog.js`).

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
