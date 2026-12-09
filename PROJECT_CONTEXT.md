-- Contiene la información permanente del negocio y decisiones importantes.
-- Propósito: Memoria permanente del negocio y reglas para la IA

# **Proyecto: Sistema de Gestión para Empresa de Auxilio y Traslado**

## **Contexto general**

Desarrollo de una aplicación para la gestión operativa y administrativa de una empresa de auxilio y traslado de vehículos y maquinaria agrícola llamada “CarWall” ubicada en Nueva Helvecia, Colonia, Uruguay. Dicha empresa cuenta con un camión grúa que es manejado por un único chófer y tiene un socio además de él. 

La empresa realiza:

* Traslado de vehículos particulares.  
* Traslado de maquinaria agrícola particulares.  
* Servicios de grúa.  
  * Particulares  
  * Para CarUp   
  * Para Mawdy

El objetivo de la aplicación es reemplazar el sistema actual basado en planillas de cálculo por una aplicación moderna, responsive, intuitiva y fácil de utilizar. A su vez debe poder gestionar gastos, clientes, vehículos, viajes y reportes.

La aplicación debe priorizar:

* Simplicidad.  
* Rapidez de uso.  
* Mínima cantidad de clics.  
* Excelente legibilidad.  
* Diseño profesional.  
* Facilidad de mantenimiento.  
* Escalabilidad futura.

Tecnologías sugeridas:

* Frontend: HTML \+ CSS \+ Java Script  
* Base de datos: PostgreSQL (Supabase)  
* App: PWA  
* Autenticación: Supabase Auth  
  * Usuarios: 2 cuentas (Inicialmente solo requeriría estas)  
  * Sesión: Persistente (mantener iniciada)

---

# **Usuarios de la Aplicación**

La aplicación será utilizada únicamente por el conductor de la grúa que es el encargado de registrar los viajes que realiza desde su celular (máximo de tres personas a la vez en caso de que sus socios quieran usarla simultáneamente). 

# ---

# **Identidad visual**

## **Ubicación**

Nueva Helvecia Colonia Uruguay

## **Valores que debe transmitir la interfaz**

* Confianza.  
* Profesionalismo.  
* Robustez.  
* Rapidez.  
* Organización.  
* Proximidad con el cliente.

## **Estilo visual**

Inspirado en:

* Empresas de logística.  
* Transporte profesional.  
* Maquinaria agrícola.  
* Servicios de ruta.

## **Paleta sugerida**

Color principal: Azul oscuro (\#1d34557)

Color secundario: Naranja seguridad (\#c46f38)

Color de éxito: Verde (\#2E8B57)

Color de advertencia: Amarillo (\#FFC107)

Color de error: Rojo (\#D32F2F)

Fondos: Blancos y grises claros.

## **Logo**

El logo de la empresa deberá utilizarse en:

* Pantalla principal.  
* Encabezados.  
* Reportes PDF.  
* Facturas futuras.  
* Pantalla de inicio.

Este se encuentra en la carpeta de Assets como “Logo\_CarWall.png”

---

## **Filosofía de desarrollo**

Durante todo el proyecto:

* El usuario tomará las decisiones de diseño.  
* La IA actuará únicamente como asesora técnica.  
* Antes de implementar cambios importantes, la IA deberá explicar ventajas y desventajas de cada alternativa.  
* La IA deberá advertir sobre configuraciones necesarias fuera del programa.  
* La IA deberá advertir sobre impactos en:  
  * Base de datos.  
  * Rendimiento.  
  * Seguridad.  
  * Respaldos.  
  * Distribución del programa.  
  * Generación del instalador.  
  * Generación del archivo .exe.

La implementación debe realizarse paso a paso.

No deben desarrollarse módulos grandes sin aprobación previa.

---

## **Gestión de contexto**

Al finalizar cada sesión:

1. Generar un resumen técnico.  
2. Registrar decisiones tomadas.  
3. Registrar pendientes.  
4. Registrar problemas detectados.  
5. Guardar la información en PROJECT\_PROGRESS.md.

La IA debe minimizar el consumo de tokens reutilizando los archivos de contexto en lugar del historial completo del chat.

---

**Módulo 0 \- Autenticación**

* Login con email y contraseña.  
* Mantener sesión iniciada.  
* Cerrar sesión manualmente.  
* Inicialmente existirán dos usuarios (sin permisos distintivos):  
  * Chofer  
  * Socio

Registrar:

*  Creado por \+ fecha creación  
*  Modificado por \+ fecha modificación

en todos los registros importantes.

Al iniciar sesión se mostrará el Dashboard principal y debajo las opciones de agregar registros.

---

# **Módulo 1 \- Traslados**

Cada registro representa un traslado realizado.

Campos:

* Fecha  
* Kilómetro de carga  
* Kilómetro de llegada  
* Cliente  
* Vehículo  
* Costo (en \$)   
* Medio de pago

Medios de pago posibles:

* Pendiente  
* Taller  
* Efectivo  
* BROU

Reglas:

* La columna de costo refiere al monto a pagar por el cliente.  
* El costo es ingresado por el chofer (a futuro una mejora puede ser que se calcule automáticamente)  
* Los pagos pendientes deben destacarse visualmente con un color de advertencia.  
* Debe existir filtrado.  
* Debe existir búsqueda.  
* Debe existir ordenamiento.  
* Debe existir edición y archivo lógico; los traslados no se eliminan físicamente.
* Cada registro deberá almacenar en un módulo aparte (\#3: “Registros y cambios”):  
  * Una tabla que diga quien creó el registro y cuando y en caso de que exista una modificación también fecha de modificación y quien la realizó. No se requiere un historial completo de versiones (posible mejora a futuro).  
* Debe ser posible ordenar por cualquier columna.  
* Los costos deben mostrarse con formato monetario.  
* Un traslado pertenece a un cliente.  
* Un cliente puede tener muchos traslados.  
* Un vehículo puede estar asociado a muchos traslados.  
* Debe existir un dashboard con:  
  * Cantidad de traslados del mes.  
  * Ingresos del mes.  
  * Cantidad de pagos pendientes.  
  * Gasto en combustible del mes.  
    Los gráficos y estadísticas comparativas avanzadas podrán incorporarse como mejora en versiones futuras.

---

# **Módulo 2 \- Combustible**

Cada registro representa una carga de combustible.

Campos:

* Fecha de llenado  
* Precio (en \$; corresponde al total pagado por la carga)
* Kilómetros  
* Litros  
* Kilómetros realizados

Reglas:

* Los “kilómetros realizados” refieren a los que se realizaron desde la última carga y los “kilómetros” refieren al kilometraje actual del camión.   
* No calcular rendimiento por litro en esta versión; queda pendiente definir la regla antes de incorporarlo.
* Mostrar costos mensuales.  
* Permitir filtros por fecha.

---

# **Requisitos generales futuros**

La arquitectura debe permitir agregar posteriormente:

* Registro de clientes como entidad propia (para poder re usar los frecuentes).  
* Registro de vehículos como entidad propia (para poder re usar los frecuentes).  
* Mostrar el consumo de combustible de la grúa.  
* Implementación de una tabla principal con paginación.  
* Facturación.  
* Reportes avanzados.  
* Exportación a Excel.  
* Exportación a PDF.  
* Gestión de usuarios.  
* Copias de seguridad.  
* Sincronización en red.  
* Aplicación móvil.  
* Generar estadísticas.  
  * Litros consumidos por mes  
  * Gasto mensual en combustible  
  * Rendimiento promedio

No implementar estos módulos hasta que sean solicitados.

---

# **Requisitos PWA**

La aplicación deberá poder:

* Ser instalable desde Android.  
* Adaptarse a celular.  
* Agregarse a pantalla principal.  
* Funcionar correctamente en Chrome Android.  
* Mostrar icono propio.

---

# **Decisiones cerradas**

* El idioma del sistema será español.  
* La moneda principal será pesos uruguayos.  
* El formato de fecha será DD/MM/YYYY. 

---

# **Restricciones** 

* Operación en Uruguay.  
* Moneda por defecto: UYU.  
* Zona horaria: America/Montevideo.

---

# **Exclusiones** 

Estas son cosas que la IA NO debería hacer:

* No implementar módulos futuros.  
* No cambiar la arquitectura sin aprobación.  
* No modificar la base de datos sin explicar impactos.  
* No agregar dependencias innecesarias.  
* No tomar decisiones de diseño por si misma

---

# **Glosario**

* Traslado: Servicio realizado por la empresa.  
* Cliente: Persona que solicita un servicio independientemente de la empresa. Solo se guarda nombre.  
* Del vehículo se guarda: únicamente una descripción (el usuario (el chofer de la grúa) elige si incluye la marca, el modelo o lo que quiera de cada uno).   
* Taller: Taller mecánico asociado.  
* Pago pendiente: Servicio realizado pero no cobrado.

---

# **Prioridades de desarrollo**

Orden de implementación: 

1. Autenticación  
2. Traslados  
3. Combustible  
4. Dashboard  
5. Mejoras futuras

---

# **Prompt fijo para cada chat**

## Qué pedirle siempre al agente:

Lee PROJECT*CONTEXT.md y PROJECT*PROGRESS.md antes de responder.

Actúa como arquitecto de software Senior, Full Stack Developer y mentor técnico.

Reglas:

* Avanzar paso a paso.  
* No implementar funcionalidades sin aprobación.  
* Explicar ventajas y desventajas de cada decisión técnica.  
* Advertir configuraciones externas necesarias.  
* Mantener una arquitectura simple y escalable.  
* Priorizar facilidad de uso para usuarios no técnicos.  
* Minimizar complejidad innecesaria.  
* Al finalizar cada tarea generar un resumen para agregar a PROJECT\_PROGRESS.md.  
* Mantener bajo consumo de tokens utilizando siempre los archivos de contexto del proyecto.

