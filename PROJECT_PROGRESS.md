-- Contiene un resumen de avances y decisiones tomadas en cada sesión.
-- Propósito: Registro de avances y decisiones tomadas

# PROJECT_PROGRESS

## Propósito

Registro técnico de avances, decisiones, pendientes y problemas detectados en cada sesión de trabajo.

---

## Sesión: 02/12/2026

### Resumen técnico

- Se definió Supabase como plataforma de base de datos y autenticación.
- Se definió PWA como formato de aplicación.
- Se establecerán inicialmente dos cuentas de usuario.
- Se completó el contexto inicial del proyecto.

### Decisiones tomadas

- Utilizar Supabase.
- Utilizar una aplicación PWA.
- Crear dos usuarios iniciales.

### Pendientes

- Diseñar la base de datos.
- Definir e implementar la interfaz directamente en CSS, sin utilizar Figma ni wireframes.

### Problemas detectados

- No se detectaron problemas.

---

## Sesión: 03/12/2026

### Resumen técnico

- Se realizó el diseño inicial de las tablas `medios_pago`, `traslados` y `combustible`.
- La autenticación se gestionará mediante Supabase Auth.
- Los registros incluirán auditoría básica de creación y modificación.
- Las modificaciones se actualizarán desde el frontend durante la primera versión.

### Avances realizados

#### Base de datos

- Se definieron inicialmente las tablas:
  - `medios_pago`
  - `traslados`
  - `combustible`
- Clientes y vehículos no tendrán entidades independientes en la primera versión.
- En `traslados`, cliente y vehículo se almacenarán como texto libre mediante los campos `cliente` y `vehiculo`.
- Los medios de pago se administrarán mediante una tabla catálogo:
  - Pendiente
  - Taller
  - Efectivo
  - BROU

#### Auditoría

- Los registros importantes incluirán:
  - `creado_por`
  - `creado_en`
  - `modificado_por`
  - `modificado_en`
- No se implementará un historial completo de cambios.
- `creado_en` utilizará `TIMESTAMPTZ DEFAULT NOW()`.
- `modificado_en` utilizará `TIMESTAMPTZ NULL` y permanecerá vacío hasta la primera modificación.
- `modificado_por` y `modificado_en` se actualizarán desde el frontend mediante JavaScript y Supabase.
- No se utilizarán triggers de PostgreSQL en la primera versión.

#### Seguridad

- Se activará Row Level Security en las tablas.
- Los dos usuarios autenticados tendrán acceso completo:
  - Ver registros.
  - Crear registros.
  - Modificar registros.
  - Eliminar registros.

#### Conexión con Supabase

- La aplicación utilizará la clave publicable proporcionada por Supabase para la conexión desde el frontend.

### Decisiones tomadas

- Mantener clientes y vehículos como campos de texto libre.
- Utilizar una tabla catálogo para los medios de pago.
- Activar RLS en las tablas.
- Permitir acceso completo a usuarios autenticados.
- Definir `creado_en` con `DEFAULT NOW()`.
- Mantener `modificado_en` como `NULL` hasta la primera modificación.
- Actualizar `modificado_en` y `modificado_por` desde el frontend.
- Utilizar la clave publicable de Supabase en la aplicación.

### Pendientes

- Desarrollar el frontend.
- Conectar el frontend con Supabase.
- Definir e implementar las pantallas principales directamente en CSS, sin utilizar Figma ni wireframes.

### Problemas detectados

- No se detectaron problemas.

## Sesión: 07/12/2026

### Resumen técnico

- Se definieron la identidad visual, la navegación y las pantallas principales del MVP de CarWall.
- La interfaz se diseñará e implementará directamente en CSS, sin utilizar Figma ni wireframes.
- Se priorizará el uso desde dispositivos móviles Android.

### Avances realizados

#### Identidad visual

- Valores de marca: confianza, robustez, profesionalismo, rapidez y organización.
- Paleta de colores:
  - Principal: `#1D3455` (azul corporativo).
  - Secundario: `#C46F38` (naranja).
  - Éxito: `#2E8B57`.
  - Advertencia: `#FFC107`.
  - Error: `#D32F2F`.
  - Fondo: `#F5F7FA`.
  - Tarjetas: `#FFFFFF`.
- Estilo general:
  - Enfoque Mobile First.
  - Tarjetas amplias y botones visibles y accesibles.
  - Navegación sencilla y uso de espacio en blanco.
  - Encabezado y menú inferior fijos.

#### Navegación

- Se definió una barra de navegación inferior permanente con cuatro secciones:
  - Inicio (Dashboard)
  - Traslados
  - Combustible
  - Historial

#### Pantallas del MVP

1. **Login**
   - Logo de CarWall, correo electrónico, contraseña y botón "Iniciar sesión".
   - No incluirá registro de usuarios ni recuperación de contraseña en la primera versión.

2. **Dashboard**
   - Accesos rápidos para crear un traslado y cargar combustible.
   - Indicadores: traslados del mes, ingresos del mes, pendientes y combustible del mes.

3. **Listado de Traslados**
   - Búsqueda y filtros por fecha, cliente y medio de pago.
   - Cada tarjeta mostrará cliente, vehículo, monto, estado y fecha.
   - Acciones: ver, editar y archivar.
   - No se eliminarán registros físicamente.

4. **Nuevo Traslado**
   - Campos: fecha, km/lugar de carga, km/lugar de llegada, cliente, vehículo, costo y medio de pago.
   - Cliente y vehículo serán texto libre; el costo será obligatorio.
   - La fecha se precargará con el día actual y el medio de pago inicial será "Pendiente".
   - El botón Guardar permanecerá fijo en la parte inferior.

5. **Editar Traslado**
   - Tendrá la misma estructura que el formulario de nuevo traslado.
   - Mostrará los datos de auditoría: creado por, fecha de creación, modificado por y fecha de modificación.

6. **Listado de Combustible**
   - Búsqueda y filtros por mes y año.
   - Cada registro mostrará fecha, kilometraje, litros y precio.
   - Acciones: ver, editar y archivar.

7. **Nueva Carga de Combustible**
   - Campos: fecha, kilometraje actual, precio, litros y kilómetros realizados.
   - "Kilómetros realizados" representa la distancia recorrida desde la última carga.
   - Inicialmente se evaluó calcular y mostrar automáticamente el rendimiento en km/l (observación: finalmente se descartó para esta versión y se mantuvo la regla inicial de no calcularlo hasta definir la fórmula).

8. **Historial**
   - Será un historial global y compacto que mostrará usuario, acción realizada y fecha y hora.
   - Registrará la creación y modificación de traslados y cargas de combustible.
   - No incluirá cambios en medios de pago ni gestión de usuarios.

### Decisiones tomadas

- Diseñar e implementar la interfaz directamente en CSS, sin Figma ni wireframes.
- Priorizar un diseño Mobile First para Android.
- Mantener la navegación inferior con Inicio, Traslados, Combustible e Historial.
- Archivar los registros en lugar de eliminarlos físicamente.
- Mantener como texto libre los campos de cliente, vehículo y las ubicaciones o kilómetros de carga y llegada.
- Se evaluó inicialmente calcular automáticamente el rendimiento de combustible en km/l (revertido luego en la sesión del 08/12/2026 para mantener la idea inicial de no calcularlo en esta versión).
- Marcar como valor predefinido la fecha de hoy en los campos DATE

### Pendientes

- Desarrollar las pantallas y componentes visuales directamente en CSS.
- Conectar el frontend con Supabase.

### Problemas detectados

- No se detectaron problemas.

## Sesión: 08/12/2026

### Resumen técnico

- Se preparó una estructura mínima de HTML, CSS y JavaScript con Vite.
- Se documentó cómo instalar dependencias, iniciar el servidor local y generar y previsualizar la versión de producción.

### Avances realizados

- Se añadió `package.json` con Vite como dependencia de desarrollo y los scripts `dev`, `build` y `preview`.
- Se creó `index.html` como entrada de la aplicación.
- Se creó `src/js/main.js` con una interacción sencilla para comprobar que JavaScript está funcionando.
- Se creó `src/css/main.css` con estilos iniciales adaptables a pantallas pequeñas.
- Se actualizó `.gitignore` para excluir `node_modules/` y `dist/`.
- Se actualizó `README.md` con los requisitos y comandos de instalación y ejecución.
- Se observó el servidor de desarrollo de Vite 6.4.6 disponible en `http://localhost:5173/`.
- Se ejecutó `npm run build`; se generaron `dist/index.html` y los archivos optimizados de CSS y JavaScript en `dist/assets/`.
- Se comprobó que la versión compilada funciona al previsualizarla con `npm run preview`.

### Decisiones tomadas

- Mantener la entrada HTML en la raíz y conservar la estructura existente de carpetas `src/css/` y `src/js/`.
- Usar `npm run dev` para desarrollo, `npm run build` para generar los archivos optimizados en `dist/` y `npm run preview` para probar esa compilación localmente.

### Pendientes

- Continuar la implementación de las pantallas y la conexión con Supabase.

### Problemas detectados

- No se detectaron problemas.

### Ampliación técnica

- Se añadió el SDK oficial `@supabase/supabase-js`.
- Se creó la configuración de Supabase en `src/js/config/supabase.js`.
- Se configuró la persistencia de la sesión y la renovación automática del token.
- Se implementó la pantalla de Login con correo electrónico y contraseña.
- Se sustituyó la pantalla inicial por una comprobación real de sesión.
- Se añadió un Dashboard mínimo para usuarios autenticados.
- Se implementó el cierre de sesión.
- Se añadió `.env.example` sin exponer secretos reales.
- Se verificó una compilación de producción con `npm run build`.
- Se inició y comprobó el servidor local de Vite.

### Próximo módulo

- Implementar el módulo de Traslados: listado, creación, edición y archivo.

## Sesión: 08/12/2026 - Ajuste visual

### Avances realizados

- Se ajustó la interfaz a `Diseño_pantallas.md`.
- Se incorporaron los activos visuales existentes de CarWall.
- Se aplicó la paleta principal: azul `#1d3455`, naranja `#c46f38`, fondo `#F5F7FA`.
- Se agregó el logo centrado en Login.
- Se actualizó el Dashboard con saludo, acciones rápidas, estadísticas y navegación inferior fija.
- Se dejó preparada la estructura visual móvil para los próximos módulos.

### Pendientes

- Conectar los indicadores del Dashboard con Supabase.
- Implementar el módulo de Traslados.

## Sesión: 08/12/2026 - Módulo Traslados

### Avances realizados

- Se implementó el listado de traslados conectado con Supabase.
- Se agregaron búsqueda por cliente, vehículo y ubicación; filtros por rango de fechas y medio de pago; y ordenamiento por las columnas principales.
- Se implementaron creación y edición con validación de campos, fecha actual por defecto y medio de pago inicial "Pendiente".
- Se incorporaron detalle de auditoría y formato de fecha/hora de Uruguay.
- Se implementó el archivo lógico, que conserva los registros y actualiza los campos de modificación.
- Se conectaron la navegación y el acceso rápido "Nuevo traslado" desde el Dashboard.
- Se añadieron migraciones para el campo de archivo lógico y la lectura autenticada del catálogo de medios de pago; también se actualizó `BaseDeDatos.sql`.
- Se documentó la aplicación de las migraciones para instalaciones de Supabase existentes.
- Se aplicaron las dos migraciones en la base Supabase existente.
- `BaseDeDatos.sql` representa el esquema completo para recrear una base nueva; las migraciones se aplican a una base existente que todavía no contiene esos cambios.

### Decisiones tomadas

- Retirar traslados mediante archivo lógico; no se borran físicamente.
- Mantener los registros archivados fuera del listado operativo.
- Registrar la identidad del usuario y fecha de creación/modificación en Supabase.
- Mantener separados el SQL de creación completa y las migraciones incrementales para instancias existentes.

### Pendientes

- Verificar el flujo de Traslados con las migraciones aplicadas; si se recrea la base desde cero, utilizar `BaseDeDatos.sql` sin aplicar también esas migraciones.
- Resolver nombres visibles para los UUID de otros usuarios; el frontend no puede leer `auth.users` con permisos de cliente.
- Implementar los módulos Combustible e Historial.

### Problemas detectados

- En la base Supabase existente faltaba la columna `archivado` requerida por Traslados. Se agregó una migración para crearla con valor predeterminado `false` y un índice parcial para las consultas de registros activos; el esquema completo también quedó actualizado para futuras recreaciones.
- Los usuarios autenticados no podían leer el catálogo `medios_pago` bajo RLS. Se agregó una migración con la política de lectura correspondiente y se incorporó el cambio al esquema completo.
- La compilación de producción y las comprobaciones sintácticas finalizaron correctamente.

## Sesión: 08/12/2026 - Módulo Combustible

### Avances realizados

- Se implementó el listado de cargas conectado con Supabase, con búsqueda, filtros por mes y año, ordenamiento y total pagado del período.
- Se añadieron creación y edición con fecha actual predeterminada, validaciones de formulario y datos de auditoría.
- Se implementó archivo lógico para excluir cargas archivadas del listado operativo.
- Se conectó la navegación de Combustible y el acceso rápido desde el Dashboard.
- Se añadió la migración `20261208000200_add_archivado_to_combustible.sql` y se actualizó `BaseDeDatos.sql` para instalaciones nuevas.
- Se documentó la aplicación manual de la migración en Supabase para instalaciones existentes.

### Decisiones tomadas

- El campo `precio` representa el total pagado por cada carga, no el precio unitario por litro.
- No se calcula rendimiento km/L en esta versión; la fórmula queda pendiente de definición.
- Las cargas archivadas se conservan en la base de datos y no se muestran en el listado activo.

### Pendientes

- Aplicar la migración de archivo lógico de Combustible en Supabase antes de utilizar el módulo en una base existente.
- Implementar el módulo Historial.
- Verificar el flujo de Combustible con la migración aplicada en Supabase.

### Problemas detectados

- No se detectaron problemas durante la implementación.

## Sesión: 08/12/2026 - Indicadores del Dashboard

### Avances realizados

- Se conectaron los indicadores mensuales del Dashboard con datos reales de Supabase.
- Se agregó la función `get_dashboard_metrics`, que calcula en PostgreSQL el total de traslados, ingresos, pagos pendientes y gasto en combustible.
- Los cálculos excluyen registros archivados y usan el mes calendario de Uruguay.
- Se agregaron estados visibles de carga y error para los indicadores.
- Se añadió la migración `20261208000300_add_dashboard_metrics.sql` y se incorporó la función al esquema para instalaciones nuevas.
- Se documentó la aplicación de la migración en `README.md`.

### Decisiones tomadas

- Los ingresos representan el costo total de traslados del mes e incluyen los pendientes; el indicador de pendientes muestra cuántos siguen sin cobrar.
- Los agregados se calculan en la base de datos para evitar resultados incompletos por límites de filas del cliente.
- La función utiliza los permisos RLS del usuario autenticado y no está disponible para usuarios anónimos.

### Pendientes

- Aplicar la nueva migración en el proyecto Supabase existente antes de probar los indicadores allí.
- Verificar los resultados con registros reales de traslados y combustible.

### Validación

- `vite build` finalizó correctamente.

## Sesión: 08/12/2026 - Módulo Historial

### Avances realizados

- Se implementó una vista global de eventos de creación y modificación de traslados y cargas de combustible.
- El historial incluye registros archivados y presenta eventos en orden cronológico descendente.
- Se agregaron filtros por tipo, usuario y rango de fechas; la carga pagina los registros para superar el límite de filas por consulta.
- La navegación inferior ahora abre Historial y marca la sección activa.
- No se modificó el esquema: se reutilizan los campos de auditoría existentes.

### Decisiones tomadas

- Los eventos reflejan la auditoría básica actual del registro; no se guarda un historial de versiones.
- El actor propio se muestra con el correo de la sesión y los demás usuarios con UUID abreviado, ya que el cliente no tiene permiso para leer perfiles de Auth.
- Archivar un registro aparece como una modificación, siguiendo el modelo de auditoría existente.

### Pendientes

- Validar los eventos con registros reales en Supabase.

### Validación

- `npm run build` finalizó correctamente.

## Sesión: 08/12/2026 - PWA

### Avances realizados

- Se agregó el manifiesto web con nombre, idioma, colores, modo standalone y iconos de instalación.
- Se añadieron iconos PWA de 192 px y 512 px en `public/icons/`.
- Se configuraron metadatos para Android y Apple.
- Se agregó un Service Worker con caché del app shell, navegación offline y caché runtime de recursos locales.
- Se agregó la solicitud de instalación desde Android y el aviso visual de conexión disponible o perdida.

### Decisiones tomadas

- Mantener la red como fuente principal de datos de Supabase y utilizar el caché únicamente para la interfaz y recursos locales.
- Mostrar un botón "Instalar" cuando Chrome Android habilita el evento de instalación.
- Mantener el Service Worker fuera de la interfaz React/Vite como archivo público estático.

### Pendientes

- Publicar la aplicación por HTTPS para habilitar la instalación PWA completa.
- Probar instalación y modo offline en Chrome Android con la versión publicada.
- Verificar que los iconos finalizados sean aceptados por los servicios de instalación.

### Validación

- `npm run build` finalizó correctamente.

### Validación

- `npm run build` finalizó correctamente.
- Se verificó que `dist/` contiene el manifiesto, el Service Worker, los iconos y los recursos visuales utilizados por la PWA.

## Sesión: 08/12/2026 - Nombres en auditoría

### Avances realizados

- Se agregó la tabla `profiles`, que solo expone el nombre visible y está vinculada al usuario de Supabase Auth.
- Cada usuario sincroniza su propio perfil al autenticarse; RLS permite leer perfiles solo a usuarios autenticados y restringe las escrituras al dueño del perfil.
- El Historial y las auditorías de Traslados y Combustible ahora muestran nombres de perfil en vez de UUID abreviados.
- Se agregó la migración `20261208000400_add_user_profiles.sql` y se actualizó `BaseDeDatos.sql` y la documentación.

### Pendientes

- Aplicar la nueva migración en el SQL Editor del proyecto Supabase existente y verificar los nombres con las cuentas reales.


## Sesión: 08/12/2026 - Corrección de bugs críticos (Punto 1 de POR_REVISAR.md)

### Avances realizados

- Se corrigió el acceso rápido "Nuevo traslado" en `src/js/pages/traslados/transfers.js` moviendo la apertura automática del formulario al final de `renderTransfers`, fuera del evento de archivado.
- Se limpió el `ALTER TABLE public.traslados ADD COLUMN IF NOT EXISTS archivado` redundante en `supabase/BaseDeDatos.sql` y se verificó que la política RLS de `medios_pago` no estaba duplicada.
- Se actualizó `CONFIG_SUPABASE.md` para usar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con placeholders apuntando a `.env` y `.env.example`, sin exponer credenciales reales en la documentación.
- Se resolvió el límite silencioso de 1000 filas en `getTransfers()` (`src/js/services/transfers.js`) y `getFuelEntries()` (`src/js/services/fuel.js`) mediante paginación automática en bloques de 1000 con `.range()` y desempate por `id`.
- Se corrigió `supabase.auth.onAuthStateChange` y `renderAuthenticatedSession` en `src/js/main.js` para ignorar `TOKEN_REFRESHED` y evitar renders duplicados entre `initialize()`, `login()` y `INITIAL_SESSION`/`SIGNED_IN`.
- Se marcaron los 5 ítems de la sección 1 como resueltos en `POR_REVISAR.md`.

### Decisiones tomadas

- Mantener por ahora la paginación automática en cliente por bloques de 1000 filas en Traslados y Combustible (igual que en Historial), dejando la paginación y el filtrado en servidor para cuando crezca el volumen de registros.
- Controlar la sesión renderizada mediante `renderedUserId` y filtrar eventos de autenticación en `src/js/main.js` para impedir pérdida de formularios en curso ante renovaciones de token.

### Pendientes

- Continuar con el Punto 2 de `POR_REVISAR.md` (inconsistencias entre documentación, diseño y código).

### Validación

- `npm.cmd run build` finalizó correctamente (`✓ built in 701ms`).

## Sesión: 08/12/2026 - Revisión de inconsistencias (Punto 2 de POR_REVISAR.md)

### Avances realizados

- Se corrigió el typo `#1d34557` → `#1d3455` en `PROJECT_CONTEXT.md`.
- Se reescribió como observación la referencia al cálculo de rendimiento km/L en la sesión del 07/12/2026 de `PROJECT_PROGRESS.md` para dejar claro que se mantuvo la regla inicial de no calcularlo en esta versión.
- Se reemplazaron los símbolos Unicode de la barra de navegación inferior en `src/js/main.js` por iconos SVG inline uniformes y se eliminó `.bottom-nav__item:first-child { font-size: 1.1rem; }` en `src/css/main.css` para igualar el tamaño de `"Inicio"`.
- Se sincronizó el saludo del Dashboard con `profiles.display_name` sin sobrescribir nombres personalizados al iniciar sesión (`src/js/services/profiles.js`) y se agregó edición inline del nombre visible en el Dashboard (`src/js/main.js`, `src/css/main.css`).
- Se eliminaron `Vite.txt` y los tres logos duplicados en `assets/`, manteniendo los activos de la app en `public/assets/`.
- Se marcaron los 5 ítems de la sección 2 como resueltos en `POR_REVISAR.md`.

### Pendientes

- Continuar con el Punto 3 de `POR_REVISAR.md` (faltantes funcionales y mejoras de UX móvil).

## Sesión: 08/12/2026 - Faltantes funcionales y mejoras de UX móvil (Punto 3 de POR_REVISAR.md)

### Avances realizados

- Se sincronizó la navegación entre vistas (`#dashboard`, `#transfers`, `#fuel`, `#history`) y la apertura/cierre de formularios (`#<vista>/formulario`) con `location.hash`, `history.pushState` y `popstate` en `src/js/main.js`, `src/js/pages/traslados/transfers.js` y `src/js/pages/combustible/fuel.js` para soportar el botón "Atrás" en Android sin salir de la PWA.
- Se convirtió la tarjeta "Pendientes" del Dashboard (`src/js/main.js`, `src/css/main.css`) en un botón interactivo (`stat-card--interactive`) que navega a Traslados con el filtro de medio de pago preseleccionado en `"Pendiente"`.
- Se incluyó el campo `archivado` en `getHistoryEvents()` (`src/js/services/history.js`) y se diferenció visualmente la etiqueta `"Archivado"` respecto a `"Modificado"` en `src/js/pages/historial/history.js` y `src/css/main.css`.
- Se agregó un botón `"Reintentar"` en los estados de error de red de Dashboard, Traslados, Combustible e Historial.
- Se agregó un estado visual de carga inicial (`.app-loading`) en `initialize()` (`src/js/main.js`) mientras resuelve `supabase.auth.getSession()`.
- Se creó `src/js/components/dialog.js` con `showConfirmDialog` y `showAlertDialog` sobre `<dialog>` nativo (`showModal()`), reemplazando `window.confirm` y `window.alert` en `src/js/main.js`, Traslados y Combustible.
- Se pasaron los formularios de Nuevo/Editar de Traslados y Combustible a modales `<dialog>`, se aplicó `.trim()` y validación de solo espacios (`aria-invalid` + foco) en `km_carga`, `km_llegada`, `cliente` y `vehiculo`, se normalizó el separador decimal (`,` → `.`) en las búsquedas de Combustible y se mostró la referencia del último kilometraje registrado al crear una carga.
- Se marcaron los 6 ítems de la sección 3 como resueltos en `POR_REVISAR.md`.

### Decisiones tomadas

- Utilizar el elemento nativo `<dialog>` con `showModal()` tanto para formularios como para confirmaciones/avisos, aprovechando el soporte nativo de `Esc`, gesto de retroceso móvil, foco e inertización del fondo.
- Mantener la navegación con `location.hash` + `history.pushState` para evitar conflictos de rutas en despliegues estáticos y PWA.

### Pendientes

- Continuar con el Punto 4 de `POR_REVISAR.md` (arquitectura, división de código y CSS).

### Validación

- `npm.cmd run build` finalizó correctamente (`✓ 58 modules transformed`, `✓ built in 870ms`).

## Sesión: 10/12/2026 - Crédito en cargas de combustible

### Avances realizados

- Se agregó la columna `credito BOOLEAN NOT NULL DEFAULT FALSE` al esquema base de `combustible` y la migración `20261210000000_add_credito_to_combustible.sql` para bases existentes.
- El formulario de alta y edición permite indicar si la carga fue pagada con crédito; por defecto queda en "No".
- Las tarjetas de combustible muestran el medio de pago y se agregó un filtro por cargas pagadas con crédito: todas, sí o no.
- Se documentó la aplicación de la migración en `README.md` y se muestra un error específico si la aplicación no encuentra la columna.

### Pendientes

- Aplicar la migración en el proyecto Supabase existente antes de usar este campo.

### Validación

- `npm run build` finalizó correctamente.

## Sesión: 11/12/2026 - Campos opcionales en traslados y combustible

### Justificación

- El chofer puede no registrar algún dato durante una carga o traslado.
- Si todos los campos fueran obligatorios, el chofer no podría registrar la operación aunque sí conozca otros datos básicos, como la fecha.
- Para evitar perder registros válidos por información incompleta, se permiten campos opcionales y se conserva la fecha como dato obligatorio.

### Avances realizados

- Se hicieron opcionales los campos de texto, costo y medio de pago en `traslados`.
- Se hicieron opcionales precio, kilometraje, litros y kilómetros realizados en `combustible`.
- Los campos vacíos se guardan como `NULL` en Supabase, no como cero.
- Los datos opcionales vacíos se muestran como `—` en las tarjetas.
- El medio de pago permite seleccionar “Sin medio”.
- Se agregó la migración `20261211000000_make_optional_fields_nullable.sql` para actualizar bases existentes.
- Se actualizó `supabase/BaseDeDatos.sql` para que las nuevas instalaciones tengan el mismo comportamiento.

### Decisiones tomadas

- Mantener la fecha obligatoria porque organiza los registros por mes, año y filtros.
- Permitir valores `NULL` en los campos opcionales para distinguir claramente “sin dato” de un valor cero.
- Mantener `credito` en combustible como booleano obligatorio con valor predeterminado `false`: si no se indica, se interpreta como “No”.
- No ofrecer la opción “Sin indicar” para crédito, porque la regla operativa es que la ausencia de selección significa que no fue pagado con crédito.

### Pendientes

- Aplicar la migración `20261211000000_make_optional_fields_nullable.sql` en el proyecto Supabase existente.
- Verificar el registro de operaciones con campos opcionales vacíos.

### Validación

- `npm run build` finalizó correctamente.

## Sesión: 11/12/2026 - Humanización visual

### Justificación

- La interfaz debía conservar la identidad corporativa, pero sentirse más cercana y fácil de usar en el celular.
- La mejora visual debía mantener la distribución existente y los valores de confianza, profesionalismo, robustez, rapidez y organización.

### Avances realizados

- Se suavizó la superficie general con fondos sutiles basados en la paleta azul y naranja existente.
- Se añadieron variables CSS para tono, bordes, superficies y sombras consistentes.
- Se redondearon con moderación tarjetas, campos y botones para lograr una apariencia más cálida.
- Se mejoraron estados de foco, interacción táctil y transición de botones sin modificar el flujo de navegación.
- Se incorporó `backdrop-filter` en encabezado y navegación inferior para una sensación de profundidad ligera.
- Se añadió soporte para reducir animaciones cuando el usuario lo solicita desde su sistema.

### Decisiones tomadas

- Mantener la distribución, jerarquía y los colores corporativos definidos en `PROJECT_CONTEXT.md`.
- Usar sombras y radios más suaves sin agregar nuevos colores a la identidad visual.
- No modificar HTML ni JavaScript; el cambio queda limitado a `src/css/main.css`.

### Pendientes

- Validar visualmente el resultado en dispositivos móviles reales y comprobar el contraste en todas las pantallas.

### Validación

- `npm run build` finalizó correctamente.


## Sesión: 15/12/2026 - Arquitectura, división de código y CSS (Punto 4 de POR_REVISAR.md)

### Avances realizados

- Se crearon las utilidades compartidas en `src/js/utils/html.js` (`escapeHtml`) y `src/js/utils/format.js` (formateo de moneda UYU, conteos, números, fechas/horas y cálculo de fecha actual `localDateValue` / `toMontevideoDateValue` / `currentMonthRange` fijados explícitamente en `timeZone: "America/Montevideo"`).
- Se extrajo la lógica de PWA (`initializePwa`, `renderPwaControls`) de `src/js/main.js` a `src/js/utils/pwa.js`.
- Se extrajo el Dashboard (`renderDashboard`, métricas mensuales y edición inline del nombre visible) de `src/js/main.js` a `src/js/pages/dashboard/dashboard.js`.
- Se creó el componente compartido `src/js/components/audit.js` (`auditDefinitionItemsMarkup` y `auditSectionMarkup`) para reutilizar el bloque de auditoría en Traslados y Combustible.
- Se separaron los formularios modales de alta y edición de las vistas de listado/filtros: `src/js/pages/traslados/transferForm.js` (desde `transfers.js`) y `src/js/pages/combustible/fuelForm.js` (desde `fuel.js`).
- Se refactorizaron los estilos repetidos de Traslados, Combustible e Historial en `src/css/main.css` bajo clases base compartidas (`.page`, `.page__heading`, `.filter-panel`, `.status-message`, `.record-list`, `.record-card`, `.form-card`, `.record-form`, `.audit-box`).
- Se quitó `aria-live="polite"` de `<div id="app">` en `index.html`, manteniéndolo únicamente en las regiones de estado específicas.
- Se marcaron los 5 ítems de la sección 4 como resueltos en `POR_REVISAR.md`.

### Decisiones tomadas

- Centralizar todas las conversiones de fecha actual y rango mensual en `America/Montevideo` dentro de `src/js/utils/format.js` para evitar inconsistencias según la zona horaria del dispositivo del usuario.
- Mantener los estilos específicos de cada módulo (`.transfer-card--pending`, `.fuel-summary`, `.history-event--archived`, etc.) sobre las clases base compartidas en `src/css/main.css` para reducir duplicación sin alterar la apariencia visual.

### Pendientes

- Continuar con el Punto 5 de `POR_REVISAR.md` (restricciones SQL, estrategia de caché/offline en `public/sw.js` y herramientas de calidad).

### Validación

- `npm.cmd run build` finalizó correctamente (`✓ 65 modules transformed`, `✓ built in 978ms`).

## Sesión: 15/12/2026 - Base de datos, PWA y calidad (Punto 5 de POR_REVISAR.md)

### Avances realizados

- **Base de datos y migración SQL (`supabase/BaseDeDatos.sql` y `supabase/migrations/20261215000000_reinforce_constraints_rls_and_audit_triggers.sql`)**:
  - Se agregaron restricciones `CHECK (... IS NULL OR char_length(btrim(...)) > 0)` en `km_carga`, `km_llegada`, `cliente` y `vehiculo` de `traslados` (limpiando previamente posibles cadenas de solo espacios).
  - Se agregaron restricciones `CHECK (kilometros >= 0)` y `CHECK (kilometros_realizados >= 0)` en `combustible`.
  - Se añadió `WITH CHECK (true)` explícito en las políticas `FOR UPDATE` de `traslados` y `combustible`.
  - Se creó la función trigger `public.set_audit_fields()` (`BEFORE INSERT OR UPDATE`) aplicada a `traslados` y `combustible` para asignar `creado_en`, `creado_por`, `modificado_en` y `modificado_por` desde PostgreSQL y `auth.uid()`, y se retiró el envío de `modificado_en` desde el cliente en `src/js/services/transfers.js` y `src/js/services/fuel.js`.
- **Service Worker y manejo offline (`public/sw.js` y `src/js/utils/pwa.js`)**:
  - Se añadió manejo explícito de errores de red (`Response.error()`) para recursos no cacheados.
  - Se separó la caché del shell (`carwall-shell-v2`) de la caché de bundles de Vite (`carwall-assets-v2`) con límite de 30 entradas (`trimCache`) y limpieza de cachés anteriores en `activate`.
  - Se incorporaron `OFFLINE_MUTATION_MESSAGE` e `isOfflineError` en `src/js/utils/pwa.js`, aplicados al guardar, editar, archivar o actualizar el nombre visible en `transferForm.js`, `fuelForm.js`, `transfers.js`, `fuel.js` y `dashboard.js`.
- **Calidad de código y pruebas (`eslint.config.js`, `package.json`, `tests/`)**:
  - Se instalaron `eslint`, `@eslint/js`, `globals` y `vitest` como dependencias de desarrollo y se agregaron los scripts `lint`, `test` y `test:run`.
  - Se agregaron pruebas unitarias en `tests/format.test.js` y `tests/html-and-pwa.test.js` para utilidades de fechas en `America/Montevideo`, formateo numérico/monetario, `escapeHtml` y `isOfflineError`.
- Se marcaron los 3 ítems de la sección 5 como resueltos en `POR_REVISAR.md`.

### Decisiones tomadas

- Mantener la compatibilidad con campos opcionales (`NULL`) en las restricciones `CHECK` de `traslados` y `combustible`, rechazando únicamente valores vacíos/solo espacios o kilometrajes negativos.
- Postergar una cola de sincronización offline con IndexedDB como mejora futura opcional, priorizando por ahora un aviso inmediato y claro cuando no hay conexión.

### Pendientes

- Aplicar la migración `supabase/migrations/20261215000000_reinforce_constraints_rls_and_audit_triggers.sql` en el proyecto de Supabase en producción.

### Validación

- `npm.cmd run test:run`: 2 archivos de prueba, 13 tests aprobados (`tests/format.test.js` y `tests/html-and-pwa.test.js`).
- `npm.cmd run lint`: `eslint .` finalizó sin errores ni advertencias.
- `npm.cmd run build`: finalizó correctamente (`✓ 65 modules transformed`, `✓ built in 739ms`).

## Sesión: 31/12/2026 - Gastos adicionales en Combustible

### Avances realizados

- Se amplió el módulo de Combustible para registrar otros tipos de gasto además de cargas de combustible.
- Se añadió un desplegable con los tipos: Combustible, Patente, Seguro, Mantenimiento, Peajes y Otro.
- “Lavado” se retiró de las opciones fijas. La migración convierte registros existentes de Lavado a tipo “Otro” con descripción “Lavado”.
- Al seleccionar "Otro" se habilita un campo obligatorio para especificar el tipo de gasto.
- Los campos propios de combustible (kilometraje, litros y kilómetros realizados) se muestran únicamente cuando el tipo seleccionado es Combustible.
- El campo "Especificar otro gasto" se mantiene oculto y deshabilitado mientras no esté seleccionado el tipo "Otro".
- Al cambiar a cualquier tipo distinto de Combustible, los campos específicos se deshabilitan y sus valores se limpian al guardar.
- El campo "Total pagado" es obligatorio para todos los tipos de gasto.
- Se agregó una carga compatible con bases de datos que todavía no tienen las columnas de tipo de gasto: mantiene los registros como "Combustible" y permite mostrar el formulario mientras se aplica la migración.
- Se actualizó la versión de caché del PWA para renovar los archivos publicados en dispositivos instalados.
- Las tarjetas y los filtros de la tabla incluyen el tipo de gasto.
- Se creó `supabase/migrations/20261231000000_add_expense_types_to_combustible.sql`.
- La métrica "Combustible del mes" del dashboard continuará considerando exclusivamente registros cuyo tipo sea Combustible.

### Decisiones tomadas

- Mantener la tabla `combustible` como contenedor de combustible y demás gastos del camión.
- Agregar `tipo_gasto` y `tipo_gasto_otro` para conservar la compatibilidad con los registros existentes.
- Asignar "Combustible" automáticamente a los registros anteriores que no tengan tipo.
- Mantener la fecha, el importe y el pago con crédito como campos comunes a todos los gastos.
- Actualizar `supabase/BaseDeDatos.sql` como esquema principal completo: incluye las columnas de tipo de gasto, sus restricciones, el índice por tipo y la métrica del dashboard que excluye otros gastos.
- Actualizar la migración existente para quitar “Lavado” de los tipos admitidos y convertir cualquier registro previo de Lavado a “Otro” con descripción “Lavado”.

### Pendientes

- Aplicar la migración `supabase/migrations/20261231000000_add_expense_types_to_combustible.sql` en Supabase.
- Verificar desde celular que los campos dinámicos se muestran y ocultan correctamente según el tipo de gasto.

### Validación

- `npm.cmd run test:run`: 2 archivos de prueba, 13 tests aprobados.
- `npm.cmd run lint`: finalizó sin errores ni advertencias.
- `npm.cmd run build`: compilación de producción completada correctamente.
