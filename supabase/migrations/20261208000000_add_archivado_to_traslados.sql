ALTER TABLE public.traslados
ADD COLUMN IF NOT EXISTS archivado BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_traslados_activos_fecha
ON public.traslados (fecha DESC)
WHERE archivado = FALSE;
