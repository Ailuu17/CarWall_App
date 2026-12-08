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
