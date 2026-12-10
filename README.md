-- Propósito: Explicar el proyecto a desarrolladores y colaboradores

# CarWall

Sistema de gestión para una empresa de auxilio y traslado de vehículos y maquinaria agrícola.

## Tecnologías

- HTML
- CSS
- JavaScript
- Supabase
- PostgreSQL
- PWA

## Estructura del proyecto

La estructura inicial separa la interfaz, la lógica de la aplicación y los recursos de Supabase. Vite sirve el HTML durante el desarrollo y prepara los archivos optimizados para producción:

```text
CarWall_App/
├── assets/                 # Recursos de marca existentes
├── index.html              # Entrada HTML de Vite
├── package.json            # Scripts y dependencias
├── src/
│   ├── css/
│   │   └── main.css        # Estilos principales
│   └── js/
│       ├── components/     # Componentes reutilizables de interfaz
│       ├── config/         # Configuración e inicialización de servicios
│       ├── pages/          # Pantallas agrupadas por módulo
│       │   ├── auth/
│       │   ├── combustible/
│       │   ├── dashboard/
│       │   ├── historial/
│       │   └── traslados/
│       ├── services/       # Acceso a Supabase y operaciones de datos
│       ├── utils/          # Funciones auxiliares compartidas
│       └── main.js         # Entrada JavaScript
├── supabase/
│   └── migrations/         # Cambios futuros del esquema de base de datos
├── PROJECT_CONTEXT.md
└── PROJECT_PROGRESS.md
```

El código de cada módulo está organizado dentro de `src/`; los cambios de esquema se mantienen en `supabase/migrations/`. El archivo SQL base de la base de datos y los recursos existentes conservan su ubicación actual.

## Funcionalidades actuales

- Inicio de sesión con correo y contraseña mediante Supabase Auth
- Sesión persistente
- Cierre de sesión
- Aplicación PWA instalable con iconos propios, modo de pantalla completa y caché básica sin conexión
- Dashboard protegido por autenticación con indicadores mensuales de traslados, ingresos, pagos pendientes y gasto en combustible
- Módulo de traslados con búsqueda, filtros, ordenamiento, alta, edición y archivo lógico
- Módulo de combustible con búsqueda, filtros mensuales y por crédito, gasto del período, alta, edición y archivo lógico
- Historial global de creaciones y modificaciones de traslados y cargas, con filtros por tipo, usuario y fecha

## Configuración de Supabase

1. Copiar `.env.example` como `.env`.
2. Completar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. Reiniciar el servidor de Vite después de modificar `.env`.

La clave publicable de Supabase puede utilizarse en el frontend. No agregar una clave `service_role` a este archivo ni al código cliente.

### Preparar la base de datos para Traslados

En proyectos de Supabase existentes, aplicar una vez los SQL de
`supabase/migrations/20261208000000_add_archivado_to_traslados.sql` y
`supabase/migrations/20261208000100_allow_authenticated_read_medios_pago.sql`
desde el SQL Editor antes de usar Traslados. Para Combustible, aplicar también
`supabase/migrations/20261208000200_add_archivado_to_combustible.sql`.
La migración de Combustible agrega
`archivado` con valor predeterminado `false` e incorpora un índice parcial para
consultar las cargas activas; las cargas existentes se mantienen activas. Las
políticas RLS actuales de actualización para usuarios autenticados también
cubren el archivado.
La segunda migración de Traslados habilita únicamente la lectura del catálogo
de medios de pago por usuarios autenticados.
Para habilitar los indicadores del Dashboard en proyectos existentes, aplicar
`supabase/migrations/20261208000300_add_dashboard_metrics.sql` desde el SQL
Editor. La función suma únicamente registros activos del mes en curso,
respetando RLS; los ingresos incluyen también los traslados pendientes.
Para mostrar nombres en lugar de UUID abreviados en la auditoría, aplicar
`supabase/migrations/20261208000400_add_user_profiles.sql` desde el SQL Editor.
Cada inicio de sesión sincroniza el nombre visible del usuario en `profiles`;
los usuarios autenticados pueden leer los nombres, pero cada uno solo puede
crear o modificar su propio perfil según RLS. El perfil expone únicamente el
nombre visible, no el correo ni datos directos de `auth.users`.
Para registrar si una carga fue pagada con crédito, aplicar
`supabase/migrations/20261210000000_add_credito_to_combustible.sql` desde el SQL
Editor. Las cargas existentes quedan con `credito = false`.

Para instalaciones nuevas, `BaseDeDatos.sql` incluye el esquema, las políticas
RLS y la función de indicadores, incluidos los perfiles y la columna `credito`.

## Instalación

Requisitos: Node.js 18 o superior.

1. Instalar las dependencias con `npm install`.
2. Iniciar el servidor local con `npm run dev`.
3. Abrir en el navegador la URL que muestra Vite (por defecto, `http://localhost:5173`).

Para generar la versión de producción, ejecutar `npm run build`. El resultado se guarda en `dist/`; `npm run preview` permite revisarlo localmente.

### Publicación como PWA

Publicar el contenido completo de `dist/` en un hosting con HTTPS. El Service Worker
solo queda habilitado en el origen publicado o en `localhost`; no basta con abrir
`index.html` directamente desde el explorador de archivos. Después de publicar,
Chrome Android podrá ofrecer la instalación y la aplicación podrá conservar una
versión básica de su interfaz disponible sin conexión.

## Usuarios

La aplicación está diseñada inicialmente para un máximo de tres usuarios simultáneos.

## Estado del proyecto

En desarrollo.