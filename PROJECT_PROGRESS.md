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
- Diseñar los wireframes.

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
- Diseñar los wireframes de las pantallas principales.

### Problemas detectados

- No se detectaron problemas.
