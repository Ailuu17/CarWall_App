CREATE POLICY "Usuarios autenticados pueden ver medios de pago"
ON public.medios_pago
FOR SELECT
TO authenticated
USING (true);
