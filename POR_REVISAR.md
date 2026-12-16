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

- [x] **Extraer utilidades compartidas a `src/js/utils/`**
  - Creados `src/js/utils/html.js` (`escapeHtml`) y `src/js/utils/format.js` (formateo de moneda UYU, conteo/números, fechas/horas y `localDateValue()` / `currentMonthRange()` usando explícitamente `timeZone: "America/Montevideo"`).
- [x] **Extraer lógica de Dashboard y PWA fuera de `src/js/main.js`**
  - Movido el Dashboard a `src/js/pages/dashboard/dashboard.js`.
  - Movido el registro del Service Worker, prompt de instalación y estado online/offline a `src/js/utils/pwa.js`.
- [x] **Extraer componentes reutilizables a `src/js/components/`**
  - Creado `src/js/components/audit.js` para compartir el bloque de auditoría (`auditDefinitionItemsMarkup` y `auditSectionMarkup`) entre Traslados y Combustible.
  - Divididos `src/js/pages/traslados/transfers.js` y `src/js/pages/combustible/fuel.js` extrayendo sus formularios a `src/js/pages/traslados/transferForm.js` y `src/js/pages/combustible/fuelForm.js`.
- [x] **Refactorizar estilos repetidos en `src/css/main.css`**
  - Unificadas las clases duplicadas entre `.transfer-*`, `.fuel-*` y `.history-*` en clases base compartidas (`.page`, `.filter-panel`, `.record-list`, `.record-card`, `.form-card`, `.audit-box`, `.status-message`).
- [x] **Corregir `aria-live="polite"` en `index.html`**
  - Eliminado `aria-live="polite"` de `<div id="app">` en `index.html`, manteniéndolo únicamente en las regiones de estado específicas (`#dashboard-status`, `#transfer-status`, `#fuel-status`, `#history-status`, `#profile-name-status`, `#pwa-online-status`, etc.).

---

## 5. Base de datos, PWA y calidad a mediano plazo

- [x] **Reforzar restricciones y políticas en SQL (`supabase/BaseDeDatos.sql` y nueva migración si aplica)**
  - Agregados `CHECK (... IS NULL OR char_length(btrim(...)) > 0)` en `km_carga`, `km_llegada`, `cliente` y `vehiculo` de `traslados` (permitiendo `NULL` en campos opcionales y rechazando cadenas de solo espacios).
  - Agregados `CHECK (kilometros >= 0)` y `CHECK (kilometros_realizados >= 0)` en `combustible`.
  - Agregado `WITH CHECK (true)` explícito en las políticas `FOR UPDATE` de `traslados` y `combustible`.
  - Implementada la función trigger `public.set_audit_fields()` (`BEFORE INSERT OR UPDATE`) en `traslados` y `combustible` para fijar `creado_en`, `creado_por`, `modificado_en` y `modificado_por` en el servidor sin depender del reloj del dispositivo (y creada la migración `supabase/migrations/20261215000000_reinforce_constraints_rls_and_audit_triggers.sql`).
- [x] **Mejorar estrategia de caché y manejo de errores en `public/sw.js`**
  - Agregado manejo de errores (`.catch(() => Response.error())`) en `public/sw.js` para recursos no cacheados cuando falla la red.
  - Separada la caché del shell (`carwall-shell-v2`) y de bundles compilados por Vite (`carwall-assets-v2`) con poda automática (`MAX_ASSET_CACHE_ENTRIES = 30`) y limpieza de cachés obsoletas en `activate`.
  - Agregada validación previa de conectividad (`!navigator.onLine`) y detección de errores de red (`isOfflineError`) en altas, ediciones, archivado y actualización de nombre visible para avisar claramente al usuario cuando intenta guardar sin conexión (la cola offline con IndexedDB queda evaluada como mejora futura si se requiere registrar sin señal).
- [x] **Agregar herramientas básicas de calidad (linter y tests)**
  - Incorporados `eslint` (`eslint.config.js`) y `vitest` (`tests/format.test.js`, `tests/html-and-pwa.test.js`) con scripts `lint`, `test` y `test:run` en `package.json`, cubriendo utilidades de fechas `America/Montevideo`, formateo de montos/números, `escapeHtml` y detección de errores offline.

---

## 6. Bugs e inconsistencias detectadas en revisión final (15/12/2026)

- [ ] **Corregir visualización de campos opcionales `null` en Historial (`src/js/pages/historial/history.js`)**
  - En `eventDescription()`, `formatCurrency(event.record.costo)` y `formatNumber(...)` sobre `kilometros` y `litros` muestran ceros ficticios (`$ 0,00`, `0 km`, `0 L`) cuando el campo es `null`; debe mostrarse `—` u omitir el dato faltante.
- [ ] **Corregir visualización y diálogo de archivo con `null` en Traslados (`src/js/pages/traslados/transfers.js`)**
  - En `cardMarkup()`, mostrar `—` cuando `cliente`, `vehiculo`, `km_carga` o `km_llegada` sean `null` (consistente con `costo` y Combustible).
  - En la confirmación de archivado, evitar el mensaje `"¿Archivar el traslado de null?"` cuando `transfer.cliente` es `null`.
- [ ] **Corregir ordenamiento numérico con valores `null` (`src/js/pages/traslados/transfers.js` y `src/js/pages/combustible/fuel.js`)**
  - Al ordenar por `costo`, `kilometros`, `precio`, `litros` o `kilometros_realizados`, `Number(null)` se evalúa como `0`, mezclando registros sin dato con valores reales bajos; colocar los `null` al final o separarlos explícitamente.
- [ ] **Filtrar `kilometros !== null` en `latestFuelEntry()` (`src/js/pages/combustible/fuel.js`)**
  - Considerar únicamente cargas con `kilometros` registrado al buscar la referencia de último kilometraje para el formulario de nueva carga.
- [ ] **Evitar aviso `"Conexión restaurada"` al iniciar con conexión (`src/js/utils/pwa.js`)**
  - En `initializePwa()`, mostrar el banner solo si al iniciar no hay conexión (`!navigator.onLine`), y mostrar `"Conexión restaurada"` únicamente al volver de un estado offline.
- [ ] **Limpiar comentarios e inconsistencias menores en SQL y documentación**
  - Actualizar los comentarios antiguos de `modificado_en` en `supabase/BaseDeDatos.sql` (ahora lo asigna el trigger `set_audit_fields()`) y evaluar quitar el `UPDATE public.traslados` de limpieza del script base.
  - Alinear la referencia a `Logo_CarWall.png` en `PROJECT_CONTEXT.md` con los activos reales en `public/assets/` (`logo_circular.png` y `logo_cuadrado.jpg`).

---

## 7. Mejoras de estructura y pruebas (Revisión final 15/12/2026)

- [ ] **Extraer helper compartido de paginación en `src/js/services/`**
  - Unificar el bucle `for (let from = 0; ; from += pageSize)` repetido en `getTransfers()`, `getFuelEntries()` y `getAllRecords()` (`history.js`) en una función reutilizable (por ejemplo `fetchAllPages`).
- [ ] **Ampliar pruebas unitarias para casos con `null` y lógica de módulos**
  - Agregar tests en `tests/` para `history.js` (construcción de eventos y formato con campos `null` / archivados) y para la normalización de datos en `transferForm.js` y `fuelForm.js`.
