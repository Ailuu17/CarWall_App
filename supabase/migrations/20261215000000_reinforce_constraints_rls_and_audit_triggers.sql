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
ALTER TABLE public.traslados
DROP CONSTRAINT IF EXISTS chk_km_carga_no_vacio,
DROP CONSTRAINT IF EXISTS chk_km_llegada_no_vacio,
DROP CONSTRAINT IF EXISTS chk_cliente_no_vacio,
DROP CONSTRAINT IF EXISTS chk_vehiculo_no_vacio;

ALTER TABLE public.traslados
ADD CONSTRAINT chk_km_carga_no_vacio
    CHECK (km_carga IS NULL OR char_length(btrim(km_carga)) > 0),
ADD CONSTRAINT chk_km_llegada_no_vacio
    CHECK (km_llegada IS NULL OR char_length(btrim(km_llegada)) > 0),
ADD CONSTRAINT chk_cliente_no_vacio
    CHECK (cliente IS NULL OR char_length(btrim(cliente)) > 0),
ADD CONSTRAINT chk_vehiculo_no_vacio
    CHECK (vehiculo IS NULL OR char_length(btrim(vehiculo)) > 0);

-- Restricciones de kilometrajes no negativos en combustible
ALTER TABLE public.combustible
DROP CONSTRAINT IF EXISTS chk_kilometros,
DROP CONSTRAINT IF EXISTS chk_kilometros_realizados;

ALTER TABLE public.combustible
ADD CONSTRAINT chk_kilometros
    CHECK (kilometros >= 0),
ADD CONSTRAINT chk_kilometros_realizados
    CHECK (kilometros_realizados >= 0);

-- WITH CHECK (true) explícito en políticas FOR UPDATE
ALTER POLICY "Usuarios autenticados pueden modificar traslados"
ON public.traslados
USING (true)
WITH CHECK (true);

ALTER POLICY "Usuarios autenticados pueden modificar combustible"
ON public.combustible
USING (true)
WITH CHECK (true);

-- Triggers de auditoría en servidor (evitan depender del reloj del cliente)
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

DROP TRIGGER IF EXISTS trg_traslados_audit ON public.traslados;
CREATE TRIGGER trg_traslados_audit
BEFORE INSERT OR UPDATE ON public.traslados
FOR EACH ROW
EXECUTE FUNCTION public.set_audit_fields();

DROP TRIGGER IF EXISTS trg_combustible_audit ON public.combustible;
CREATE TRIGGER trg_combustible_audit
BEFORE INSERT OR UPDATE ON public.combustible
FOR EACH ROW
EXECUTE FUNCTION public.set_audit_fields();
