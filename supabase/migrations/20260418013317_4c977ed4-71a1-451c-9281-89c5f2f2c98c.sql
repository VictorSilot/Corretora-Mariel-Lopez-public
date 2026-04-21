
-- Tabla para registrar visualizaciones/clicks en imóveis
CREATE TABLE IF NOT EXISTS public.property_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL,
  session_id text,
  viewed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_property_views_property_id ON public.property_views(property_id);
CREATE INDEX IF NOT EXISTS idx_property_views_viewed_at ON public.property_views(viewed_at DESC);

ALTER TABLE public.property_views ENABLE ROW LEVEL SECURITY;

-- Cualquiera puede insertar una visualización (anónimo o no)
CREATE POLICY "Anyone can insert property views"
ON public.property_views FOR INSERT
TO public
WITH CHECK (true);

-- Solo staff puede leer las visualizaciones individuales
CREATE POLICY "Staff read property views"
ON public.property_views FOR SELECT
TO public
USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'corretor'::app_role));

-- Función RPC pública para registrar una view (rate-friendly)
CREATE OR REPLACE FUNCTION public.register_property_view(_property_id uuid, _session_id text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.property_views (property_id, session_id)
  VALUES (_property_id, _session_id);
END;
$$;

-- Función pública para obtener ids de imóveis más vistos en los últimos N días
CREATE OR REPLACE FUNCTION public.get_most_viewed_properties(_days int DEFAULT 30, _limit int DEFAULT 6)
RETURNS TABLE(property_id uuid, view_count bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT pv.property_id, COUNT(*)::bigint AS view_count
  FROM public.property_views pv
  JOIN public.properties p ON p.id = pv.property_id
  WHERE pv.viewed_at >= now() - (_days || ' days')::interval
    AND p.status = 'disponivel'
  GROUP BY pv.property_id
  ORDER BY view_count DESC
  LIMIT _limit;
$$;

GRANT EXECUTE ON FUNCTION public.register_property_view(uuid, text) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_most_viewed_properties(int, int) TO anon, authenticated;
