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

La estructura inicial separa la interfaz, la lógica de la aplicación y los recursos de Supabase sin agregar un framework ni herramientas de compilación:

```text
CarWall_App/
├── Assets/                 # Recursos de marca existentes
├── src/
│   ├── css/                # Estilos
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
│       └── utils/          # Funciones auxiliares compartidas
├── supabase/
│   └── migrations/         # Cambios futuros del esquema de base de datos
├── PROJECT_CONTEXT.md
└── PROJECT_PROGRESS.md
```

Las carpetas de `src/` y `supabase/migrations/` son el esqueleto inicial; sus archivos se agregarán al implementar cada parte. La entrada HTML, el manifiesto y el service worker de la PWA se incorporarán en la raíz cuando comience esa implementación. El archivo SQL actual de la base de datos y los recursos existentes se mantienen en su ubicación actual por ahora.

## Funcionalidades actuales

- Autenticación de usuarios
- Gestión de traslados
- Gestión de combustible
- Dashboard básico

## Instalación

1. Clonar el repositorio.
2. Configurar las variables de entorno de Supabase.
3. Abrir el proyecto en VS Code.
4. Ejecutar el servidor local.

## Usuarios

La aplicación está diseñada inicialmente para un máximo de tres usuarios simultáneos.

## Estado del proyecto

En desarrollo.