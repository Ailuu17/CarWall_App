El diseño debería transmitir **confianza, robustez, profesionalismo y rapidez**, similar a aplicaciones de logística y transporte. También debe estar optimizado para el uso principal desde **Android**, por un chofer que necesita registrar información rápidamente. Para ello quiero utilizar una interfaz tipo "Mobile First", con tarjetas grandes, botones visibles y navegación simple.

# **Diseño General**

### **Estructura visual**

* Header fijo con logo CarWall.  
* Fondo gris muy claro (\#F5F7FA).  
* Tarjetas blancas con sombra suave.  
* Color principal: Azul oscuro `#1d3455`.  
* Color de acción principal: Naranja `#c46f38`.  
* Tipografía simple:  
  * Inter  
  * Roboto  
  * Open Sans

### **Componentes globales**

✅ Botón Primario

* Azul oscuro  
* Texto blanco

✅ Botón Secundario

* Fondo naranja  
* Texto blanco  
* Bordes redondeados

✅ Indicadores

* Pendiente → Amarillo  
* Cobrado → Verde  
* Error → Rojo

---

# **1\. Login**

Objetivo: Entrar lo más rápido posible.

## **Wireframe**

┌─────────────────────┐  
│                 	│  
│   	LOGO      	│  
│  	CarWall    	│  
│                 	│  
│ Correo electrónico  │  
│ \[***\]   │***  
***│                 	│***  
***│ Contraseña      	│***  
***│ \[***\]   │  
│                 	│  
│ \[ Iniciar sesión \]  │  
│                 	│  
└─────────────────────┘

### **Elementos**

* Logo centrado  
* Email  
* Contraseña  
* Botón "Iniciar sesión"

Como inicialmente habrá sólo 2 usuarios, por ahora NO agregaría:

* Recuperar contraseña  
* Registro de usuarios

---

# **2\. Dashboard**

La pantalla que verá el usuario después del login. 

## **Estructura**

┌─────────────────────┐  
│ Hola, Juan      	│  
│                 	│  
│ \[Nuevo Traslado\]	│  
│ \[Cargar Combustible\]│  
│                 	│  
├─────────────────────┤  
│ Traslados del mes   │  
│    	58       	│  
├─────────────────────┤  
│ Ingresos del mes	│  
│ \$125.000        	│  
├─────────────────────┤  
│ Pendientes      	│  
│ 7               	│  
├─────────────────────┤  
│ Combustible mes 	│  
│ \$42.000         	│  
└─────────────────────┘

### **Navegación inferior**

🏠 Inicio  
🚚 Traslados  
⛽ Combustible  
📜 Historial

Muy similar a apps bancarias o Mercado Libre: fácil de usar con una sola mano.

---

# **3\. Listado de Traslados**

Es probablemente la pantalla más utilizada.

## **Encabezado**

Traslados  
\[ Buscar... \]

## **Filtros**

Fecha ▼  
Pago ▼  
Cliente ▼

## **Registros**

┌──────────────────────┐  
│ 03/12/2026       	│  
│ Cliente: Rodríguez   │  
│ Chevrolet Corsa  	│  
│ \$4.500           	│  
│ Pendiente ⚠️     	│  
└──────────────────────┘  
┌──────────────────────┐  
│ 02/12/2026       	│  
│ Cliente: Pérez   	│  
│ Fiat Uno         	│  
│ \$6.500           	│  
│ Efectivo ✅      	│  
└──────────────────────┘

### **Acciones**

Al tocar una tarjeta:

👁 Ver  
✏ Editar  
🗑 Eliminar  
---

# **4\. Nuevo Traslado**

La carga debe requerir la menor cantidad de clics posible. [\[onedrive.live.com\]](https://onedrive.live.com/?cid=A3429F79FED95023&id=A3429F79FED95023!sba995df773f84815a50f4224d239dbc9)

## **Formulario**

Fecha  
\[ 03/12/2026 \]  
Km carga  
\[  	\]  
Km llegada  
\[  	\]  
Cliente  
\[  	\]  
Vehículo  
\[  	\]  
Costo  
\[  	\]  
Medio de pago  
\[▼ Pendiente\]  
\[ Guardar \]

### **Mejoras de UX**

* Fecha cargada automáticamente.  
* Teclado numérico para kilómetros y costo.  
* Botón guardar fijo abajo.

---

# **5\. Editar Traslado**

Prácticamente igual a Nuevo Traslado.

Agregar:

─────────────  
Creado por:  
Juan  
Fecha creación:  
01/12/2026  
Última modificación:  
02/12/2026  
Modificado por:  
Carlos

Porque el proyecto exige auditoría básica.

---

# **6\. Listado de Combustible**

Misma filosofía que Traslados.

## **Encabezado**

Combustible  
\[ Buscar \]

## **Tarjeta**

┌─────────────────────┐  
│ 03/12/2026      	│  
│ Km: 125.000     	│  
│ Litros: 70      	│  
│ Precio: \$5.200  	│  
└─────────────────────┘

### **Filtros**

Mes ▼  
Año ▼  
---

# **7\. Nueva Carga de Combustible**

## **Formulario**

Fecha  
Kilometraje actual  
Precio  
Litros  
Kilómetros realizados  
\[ Guardar \]

### **Información calculada**

Opcional mostrar:

Rendimiento:  
10,2 km/l

en tiempo real mientras se escribe.

---

# **8\. Historial**

Este módulo corresponde al "Registro y cambios" mencionado en el contexto. 

## **Vista**

Historial  
┌─────────────────────┐  
│ Traslado \#152   	│  
│ Creado por Juan 	│  
│ 01/12/2026 10:22	│  
└─────────────────────┘  
┌─────────────────────┐  
│ Traslado \#152   	│  
│ Modificado por Ana  │  
│ 02/12/2026 15:11	│  
└─────────────────────┘

### **Filtros**

Tipo ▼  
Usuario ▼  
Fecha ▼  
---

# **Mi recomendación final**

Para CarWall haría una interfaz muy parecida al estilo de:

* Mercado Pago  
* Bancos modernos  
* Apps de logística  
* Uber Driver

Pero con una identidad más industrial:

* Azul oscuro dominante.  
* Naranja para acciones.  
* Tarjetas grandes.  
* Íconos simples.  
* Mucho espacio en blanco.  
* Navegación inferior fija.  
* Diseño 100% optimizado para celular.

Además, para tu MVP de universidad, diseñaría primero estas **5 pantallas clave**:

1. Login  
2. Dashboard  
3. Listado de Traslados  
4. Nuevo/Editar Traslado (misma pantalla reutilizada)  
5. Combustible (listado \+ formulario)

Y dejaría Historial como sexta pantalla, ya que es la menos crítica para la operación diaria.

---

### **Lo que transmite tu logo**

El azul oscuro aporta:

* Profesionalismo  
* Confianza  
* Seriedad  
* Estabilidad

El naranja aporta:

* Movimiento  
* Acción  
* Trabajo en ruta  
* Visibilidad (muy asociado a seguridad vial y maquinaria)

Y justamente esos valores coinciden con lo que escribiste para CarWall:

✅ Confianza  
 ✅ Profesionalismo  
 ✅ Robustez  
 ✅ Rapidez  
 ✅ Organización

---

## **Mi recomendación de paleta final**

### **Principal:** Azul CarWall `#1d3455` 

### **Acción principal:** Naranja CarWall `#c46f38`

### **Éxito:** \#2E8B57

### **Advertencia:** \#FFC107

### **Error:** \#D32F2F

### **Fondo:** \#F5F7FA

### **Tarjetas:** \#FFFFFF

### **Texto principal:** \#1F2937

---

## **Para el Dashboard**

Yo haría algo muy parecido a esto:

┌──────────────────────┐

│  Logo CarWall    	│

├──────────────────────┤

Bienvenido

\[ Nuevo Traslado \]

  	(naranja)

\[ Cargar Combustible \]

  	(azul)

┌──────────────────┐

│ Traslados Mes	│

│   	58     	│

└──────────────────┘

┌──────────────────┐

│ Ingresos Mes 	│

│ \$125.000     	│

└──────────────────┘

┌──────────────────┐

│ Pendientes   	│

│   	4 ⚠️   	│

└──────────────────┘

Con las estadísticas en tarjetas blancas y mucho espacio en blanco alrededor.

