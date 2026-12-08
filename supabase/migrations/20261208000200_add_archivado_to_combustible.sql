ALTER TABLE public.combustible
ADD COLUMN IF NOT EXISTS archivado BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_combustible_activo_fecha
ON public.combustible (fecha_llenado DESC)
WHERE archivado = FALSE;
