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
├── Assets/                 # Recursos de marca existentes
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

Las carpetas de `src/` y `supabase/migrations/` son el esqueleto inicial; sus archivos se agregarán al implementar cada parte. El archivo SQL actual de la base de datos y los recursos existentes se mantienen en su ubicación actual por ahora.

## Funcionalidades actuales

- Inicio de sesión con correo y contraseña mediante Supabase Auth
- Sesión persistente
- Cierre de sesión
- Dashboard básico protegido por autenticación

## Configuración de Supabase

1. Copiar `.env.example` como `.env`.
2. Completar `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`.
3. Reiniciar el servidor de Vite después de modificar `.env`.

La clave publicable de Supabase puede utilizarse en el frontend. No agregar una clave `service_role` a este archivo ni al código cliente.

## Instalación

Requisitos: Node.js 18 o superior.

1. Instalar las dependencias con `npm install`.
2. Iniciar el servidor local con `npm run dev`.
3. Abrir en el navegador la URL que muestra Vite (por defecto, `http://localhost:5173`).

Para generar la versión de producción, ejecutar `npm run build`. El resultado se guarda en `dist/`; `npm run preview` permite revisarlo localmente.

## Usuarios

La aplicación está diseñada inicialmente para un máximo de tres usuarios simultáneos.

## Estado del proyecto

En desarrollo.