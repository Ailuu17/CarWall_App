ALTER TABLE public.combustible
ADD COLUMN IF NOT EXISTS tipo_gasto TEXT,
ADD COLUMN IF NOT EXISTS tipo_gasto_otro TEXT;

UPDATE public.combustible
SET tipo_gasto = 'Combustible'
WHERE tipo_gasto IS NULL;

UPDATE public.combustible
SET tipo_gasto_otro = NULL
WHERE tipo_gasto IS DISTINCT FROM 'Otro';

UPDATE public.combustible
SET
    tipo_gasto = 'Otro',
    tipo_gasto_otro = 'Lavado'
WHERE tipo_gasto = 'Lavado';

ALTER TABLE public.combustible
ALTER COLUMN tipo_gasto SET DEFAULT 'Combustible',
ALTER COLUMN tipo_gasto SET NOT NULL;

ALTER TABLE public.combustible
DROP CONSTRAINT IF EXISTS chk_tipo_gasto,
DROP CONSTRAINT IF EXISTS chk_tipo_gasto_otro;

ALTER TABLE public.combustible
ADD CONSTRAINT chk_tipo_gasto
    CHECK (tipo_gasto IN (
        'Combustible',
        'Patente',
        'Seguro',
        'Mantenimiento',
        'Peajes',
        'Otro'
    )),
ADD CONSTRAINT chk_tipo_gasto_otro
    CHECK (
        tipo_gasto <> 'Otro'
        OR (
            tipo_gasto_otro IS NOT NULL
            AND char_length(btrim(tipo_gasto_otro)) > 0
        )
    );

CREATE INDEX IF NOT EXISTS idx_combustible_tipo_gasto
ON public.combustible (tipo_gasto)
WHERE archivado = FALSE;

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
