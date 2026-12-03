CREATE OR REPLACE FUNCTION public.handle_new_user_brand_kit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.brand_kits (user_id, credits_balance) VALUES (NEW.id, 1)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_brand_kit() FROM public, anon, authenticated;

CREATE TRIGGER on_auth_user_created_brand_kit
AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_brand_kit();

INSERT INTO public.brand_kits (user_id, credits_balance)
SELECT id, 1 FROM auth.users ON CONFLICT (user_id) DO NOTHING;