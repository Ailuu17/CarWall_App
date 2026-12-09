# Configuración de Supabase

Las credenciales de conexión del frontend se definen en el archivo `.env` en la raíz del proyecto (ignorado por Git según `.gitignore`).

Podés partir copiando `.env.example` a `.env` y completando los valores reales de tu proyecto de Supabase (en *Project Settings -> API*):

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu_clave_publicable
```

> **Importante:** Vite solo expone al navegador las variables con el prefijo `VITE_`. Al desplegar la aplicación en producción, configurá estas mismas dos variables en el entorno del hosting.
