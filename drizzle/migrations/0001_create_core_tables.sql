CREATE TABLE public.brand_kits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE DEFAULT auth.uid(),
  agency_name text,
  primary_color text DEFAULT '#0F172A',
  accent_color text DEFAULT '#3B82F6',
  logo_url text,
  agent_headshot_url text,
  agent_name text,
  agent_phone text,
  elevenlabs_voice_id text,
  default_outro_video_url text,
  default_language text DEFAULT 'en',
  credits_balance int DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.brand_kits TO authenticated;
GRANT ALL ON public.brand_kits TO service_role;
ALTER TABLE public.brand_kits ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own brand kit select" ON public.brand_kits FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Own brand kit insert" ON public.brand_kits FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Own brand kit update" ON public.brand_kits FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Own brand kit delete" ON public.brand_kits FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  address text,
  price_display text,
  beds int,
  baths int,
  cars int,
  floor_plan_url text,
  local_highlights jsonb,
  share_token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  is_public_preview boolean DEFAULT true,
  vendor_approved boolean DEFAULT false,
  status text DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listings_user_id_idx ON public.listings(user_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.listings TO authenticated;
GRANT ALL ON public.listings TO service_role;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own listings select" ON public.listings FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Own listings insert" ON public.listings FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "Own listings update" ON public.listings FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "Own listings delete" ON public.listings FOR DELETE TO authenticated USING (user_id = auth.uid());

CREATE TABLE public.listing_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  original_image_url text,
  room_type text,
  walkthrough_order int,
  camera_motion text DEFAULT 'slow_push_in',
  is_ai_enhanced boolean DEFAULT false,
  enhancement_label text,
  generated_clip_url text,
  clip_status text DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX listing_assets_listing_id_idx ON public.listing_assets(listing_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.listing_assets TO authenticated;
GRANT ALL ON public.listing_assets TO service_role;
ALTER TABLE public.listing_assets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own assets all" ON public.listing_assets FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_id AND l.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_id AND l.user_id = auth.uid()));

CREATE TABLE public.campaign_reels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  reel_type text,
  title text,
  language_code text DEFAULT 'en',
  language_name text DEFAULT 'English',
  script_text text,
  social_caption text,
  email_snippet text,
  sms_teaser text,
  voiceover_url text,
  music_track text,
  intro_video_url text,
  outro_video_url text,
  pip_enabled boolean DEFAULT true,
  pip_position text DEFAULT 'bottom_left',
  final_video_url text,
  render_status text DEFAULT 'draft',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX campaign_reels_listing_id_idx ON public.campaign_reels(listing_id);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.campaign_reels TO authenticated;
GRANT ALL ON public.campaign_reels TO service_role;
ALTER TABLE public.campaign_reels ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own reels all" ON public.campaign_reels FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_id AND l.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM public.listings l WHERE l.id = listing_id AND l.user_id = auth.uid()));