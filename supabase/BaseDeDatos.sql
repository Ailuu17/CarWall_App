-- MEDIOS_PAGO
-- Crea la tabla con id y método de pago
CREATE TABLE medios_pago (
    id SMALLSERIAL PRIMARY KEY,
    medio VARCHAR(50) NOT NULL UNIQUE
);

-- Inserta los posibles valores creando la tabla de referencias ("Pendiente" --> 1)
INSERT INTO medios_pago (medio)
VALUES
('Pendiente'),
('Taller'),
('Efectivo'),
('BROU');

-- PERFILES
-- Solo se expone el nombre visible; cada usuario administra únicamente su perfil.
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL
        CHECK (char_length(btrim(display_name)) > 0)
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.profiles FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;

-- Activa capa de seguridad que permite decidir qué filas puede ver o modificar cada usuario. 
-- Usuario autenticado → puede acceder. Usuario no autenticado → no puede acceder. Todos los autenticados tienen = permisos
ALTER TABLE medios_pago ENABLE ROW LEVEL SECURITY;

-- TRASLADOS
-- Crea la tabla con sus columas y define el tipo de dato de cada una
CREATE TABLE traslados (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha DATE NOT NULL,
    km_carga VARCHAR(150), -- Debería ser INTEGER pero a veces ponen "cuidad" en vez del kilometraje
    km_llegada VARCHAR(150), -- Debería ser INTEGER pero a veces ponen "cuidad" en vez del kilometraje
    cliente VARCHAR(150),
    vehiculo VARCHAR(200),
    costo NUMERIC(10,2), -- NUMERIC permite definir (cantidad de dígitos, cantidad de decimales)
    medio_pago_id INTEGER
        REFERENCES medios_pago(id),
    creado_por UUID
        REFERENCES auth.users(id),
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    modificado_por UUID
        REFERENCES auth.users(id),
    modificado_en TIMESTAMPTZ NULL, -- Pq cuando se crea aún no tiene modificaciónes, se define en el frontend con js
    archivado BOOLEAN NOT NULL DEFAULT FALSE
);

-- Índice para optimizar las consultas de traslados activos (no archivados).
CREATE INDEX IF NOT EXISTS idx_traslados_activos_fecha
ON public.traslados (fecha DESC)
WHERE archivado = FALSE;

-- Restricciones
-- Costo no negativo y campos de texto sin solo espacios
ALTER TABLE traslados
ADD CONSTRAINT chk_costo
CHECK (costo >= 0);

-- Limpia posibles cadenas vacías o de solo espacios antes de agregar los CHECK
UPDATE public.traslados
SET
    km_carga = NULLIF(btrim(km_carga), ''),
    km_llegada = NULLIF(btrim(km_llegada), ''),
    cliente = NULLIF(btrim(cliente), ''),
    vehiculo = NULLIF(btrim(vehiculo), '')
WHERE
    (km_carga IS NOT NULL AND btrim(km_carga) = '')
    OR (km_llegada IS NOT NULL AND btrim(km_llegada) = '')
    OR (cliente IS NOT NULL AND btrim(cliente) = '')
    OR (vehiculo IS NOT NULL AND btrim(vehiculo) = '');

-- Restricciones de texto sin solo espacios en traslados (permitiendo NULL en campos opcionales)
ALTER TABLE traslados
ADD CONSTRAINT chk_km_carga_no_vacio
CHECK (km_carga IS NULL OR char_length(btrim(km_carga)) > 0);

ALTER TABLE traslados
ADD CONSTRAINT chk_km_llegada_no_vacio
CHECK (km_llegada IS NULL OR char_length(btrim(km_llegada)) > 0);

ALTER TABLE traslados
ADD CONSTRAINT chk_cliente_no_vacio
CHECK (cliente IS NULL OR char_length(btrim(cliente)) > 0);

ALTER TABLE traslados
ADD CONSTRAINT chk_vehiculo_no_vacio
CHECK (vehiculo IS NULL OR char_length(btrim(vehiculo)) > 0);

-- Activa capa de seguridad que permite decidir qué filas puede ver o modificar cada usuario. 
-- Usuario autenticado → puede acceder. Usuario no autenticado → no puede acceder. Todos los autenticados tienen = permisos
ALTER TABLE traslados ENABLE ROW LEVEL SECURITY;

-- COMBUSTIBLE
-- Crea la tabla con sus columas y define el tipo de dato de cada una
CREATE TABLE combustible (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- Cógigo largo y encriptado generado auto
    fecha_llenado DATE NOT NULL,
    precio NUMERIC(10,2), -- NUMERIC permite definir (cantidad de dígitos, cantidad de decimales)
    kilometros INTEGER,
    litros NUMERIC(8,2),
    kilometros_realizados INTEGER,
    tipo_gasto TEXT NOT NULL DEFAULT 'Combustible',
    tipo_gasto_otro TEXT,
    credito BOOLEAN NOT NULL DEFAULT FALSE,
    creado_por UUID
        REFERENCES auth.users(id),
    creado_en TIMESTAMPTZ DEFAULT NOW(),
    modificado_por UUID
        REFERENCES auth.users(id),
    modificado_en TIMESTAMPTZ NULL, -- Pq cuando se crea aún no tiene modificaciónes, se define en el frontend con js
    archivado BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX IF NOT EXISTS idx_combustible_activo_fecha
ON public.combustible (fecha_llenado DESC)
WHERE archivado = FALSE;

CREATE INDEX IF NOT EXISTS idx_combustible_tipo_gasto
ON public.combustible (tipo_gasto)
WHERE archivado = FALSE;

-- Restricciones
-- Litros de combustible no negativos
ALTER TABLE combustible
ADD CONSTRAINT chk_litros
CHECK (litros > 0);

-- Precio pagado no negativo
ALTER TABLE combustible
ADD CONSTRAINT chk_precio
CHECK (precio >= 0);

-- Kilometrajes no negativos
ALTER TABLE combustible
ADD CONSTRAINT chk_kilometros
CHECK (kilometros >= 0);

ALTER TABLE combustible
ADD CONSTRAINT chk_kilometros_realizados
CHECK (kilometros_realizados >= 0);

-- Tipos de gasto admitidos
ALTER TABLE combustible
ADD CONSTRAINT chk_tipo_gasto
CHECK (tipo_gasto IN (
    'Combustible',
    'Patente',
    'Seguro',
    'Mantenimiento',
    'Peajes',
    'Otro'
));

ALTER TABLE combustible
ADD CONSTRAINT chk_tipo_gasto_otro
CHECK (
    tipo_gasto <> 'Otro'
    OR (
        tipo_gasto_otro IS NOT NULL
        AND char_length(btrim(tipo_gasto_otro)) > 0
    )
);

-- Activa capa de seguridad que permite decidir qué filas puede ver o modificar cada usuario. 
-- Usuario autenticado → puede acceder. Usuario no autenticado → no puede acceder. Todos los autenticados tienen = permisos
ALTER TABLE combustible ENABLE ROW LEVEL SECURITY;


---


-- PERMISOS (RLS): Póliticas de seguridad básicas (permisos): dos usuarios que ven todo. Son necesarias pro el RLS 
-- Usuario autenticado → puede acceder. Usuario no autenticado → no puede acceder.
-- Traslados 
CREATE POLICY "Usuarios autenticados pueden ver traslados"
ON traslados
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Usuarios autenticados pueden insertar traslados"
ON traslados
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Usuarios autenticados pueden modificar traslados"
ON traslados
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- CREATE POLICY "Usuarios autenticados pueden eliminar traslados"
-- ON traslados
-- FOR DELETE
-- TO authenticated
-- USING (true);

-- Combustible
CREATE POLICY "Usuarios autenticados pueden ver combustible"
ON combustible
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Usuarios autenticados pueden insertar combustible"
ON combustible
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "Usuarios autenticados pueden modificar combustible"
ON combustible
FOR UPDATE
TO authenticated
USING (true)
WITH CHECK (true);

-- CREATE POLICY "Usuarios autenticados pueden eliminar combustible"
-- ON combustible
-- FOR DELETE
-- TO authenticated
-- USING (true);

-- Medios de pago
CREATE POLICY "Usuarios autenticados pueden ver medios de pago"
ON public.medios_pago
FOR SELECT
TO authenticated
USING (true);

-- Perfiles
CREATE POLICY "Usuarios autenticados pueden ver perfiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Usuarios pueden crear su propio perfil"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Usuarios pueden modificar su propio perfil"
ON public.profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);


---


-- Consultas para obtener métricas del dashboard
CREATE OR REPLACE FUNCTION public.get_dashboard_metrics(
    p_start_date DATE,
    p_end_date DATE
)
RETURNS TABLE (
    transfers_count BIGINT,
    income NUMERIC,
    pending_count BIGINT,
    fuel_expense NUMERIC
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
    SELECT
        COUNT(t.id) AS transfers_count,
        COALESCE(SUM(t.costo), 0) AS income,
        COUNT(t.id) FILTER (WHERE mp.medio = 'Pendiente') AS pending_count,
        COALESCE((
            SELECT SUM(c.precio)
            FROM public.combustible AS c
            WHERE c.archivado = FALSE
              AND c.tipo_gasto = 'Combustible'
              AND c.fecha_llenado >= p_start_date
              AND c.fecha_llenado < p_end_date
        ), 0) AS fuel_expense
    FROM public.traslados AS t
    LEFT JOIN public.medios_pago AS mp ON mp.id = t.medio_pago_id
    WHERE t.archivado = FALSE
      AND t.fecha >= p_start_date
      AND t.fecha < p_end_date;
$$;

REVOKE ALL ON FUNCTION public.get_dashboard_metrics(DATE, DATE) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_dashboard_metrics(DATE, DATE) FROM anon;
GRANT EXECUTE ON FUNCTION public.get_dashboard_metrics(DATE, DATE) TO authenticated;

-- Auditoría automática en servidor para no depender del reloj del dispositivo
CREATE OR REPLACE FUNCTION public.set_audit_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        NEW.creado_en := NOW();
        NEW.creado_por := COALESCE(auth.uid(), NEW.creado_por);
        NEW.modificado_en := NULL;
        NEW.modificado_por := NULL;
    ELSIF TG_OP = 'UPDATE' THEN
        NEW.creado_en := OLD.creado_en;
        NEW.creado_por := OLD.creado_por;
        NEW.modificado_en := NOW();
        NEW.modificado_por := COALESCE(auth.uid(), NEW.modificado_por);
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_traslados_audit
BEFORE INSERT OR UPDATE ON public.traslados
FOR EACH ROW
EXECUTE FUNCTION public.set_audit_fields();

CREATE TRIGGER trg_combustible_audit
BEFORE INSERT OR UPDATE ON public.combustible
FOR EACH ROW
EXECUTE FUNCTION public.set_audit_fields();