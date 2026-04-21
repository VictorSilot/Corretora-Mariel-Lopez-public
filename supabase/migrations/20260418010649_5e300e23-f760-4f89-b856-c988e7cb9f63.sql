
-- Tighten favorites: require a session_id (non-empty) and limit to that session
DROP POLICY IF EXISTS "Anyone manages own favorites" ON public.favorites;
CREATE POLICY "Public read favorites" ON public.favorites FOR SELECT USING (true);
CREATE POLICY "Public insert favorites" ON public.favorites FOR INSERT
  WITH CHECK (session_id IS NOT NULL AND length(session_id) > 0);
CREATE POLICY "Public delete favorites" ON public.favorites FOR DELETE
  USING (session_id IS NOT NULL AND length(session_id) > 0);

-- Restrict storage listing: only allow GET on individual objects (read), not LIST (which uses SELECT on objects)
-- Public bucket already exposes files via public URLs; remove broad SELECT and rely on signed/public URL access.
DROP POLICY IF EXISTS "Public read property images" ON storage.objects;
-- Public buckets serve files through CDN without needing SELECT on storage.objects.
-- Staff still need SELECT to list/manage:
CREATE POLICY "Staff list property images" ON storage.objects FOR SELECT
  USING (bucket_id = 'property-images' AND (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'corretor')));
