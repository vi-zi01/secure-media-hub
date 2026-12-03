CREATE POLICY "Users view own media" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id IN ('brand-assets','listing-photos','generated-media') AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users upload own media" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id IN ('brand-assets','listing-photos','generated-media') AND (storage.foldername(name))[1] = auth.uid()::text
  AND (lower(coalesce(metadata->>'mimetype','')) LIKE 'image/%' OR lower(coalesce(metadata->>'mimetype','')) LIKE 'video/%' OR metadata->>'mimetype' IS NULL));

CREATE POLICY "Users update own media" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id IN ('brand-assets','listing-photos','generated-media') AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id IN ('brand-assets','listing-photos','generated-media') AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users delete own media" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id IN ('brand-assets','listing-photos','generated-media') AND (storage.foldername(name))[1] = auth.uid()::text);