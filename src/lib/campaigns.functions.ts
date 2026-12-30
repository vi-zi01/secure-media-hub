import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { campaignSchema, brandSchema } from "./campaign-rules";
import { z } from "zod";

export const getBrand = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("brand_kits")
      .select("*")
      .eq("user_id", context.userId)
      .single();
    if (error) throw new Error("Your brand kit could not be loaded. Please try again.");
    return data;
  });
export const getCampaigns = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ page: z.number().int().min(1) }))
  .handler(async ({ context, data }) => {
    const {
      data: rows,
      error,
      count,
    } = await context.supabase
      .from("listings")
      .select("*, listing_assets(original_image_url, walkthrough_order)", { count: "exact" })
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .range((data.page - 1) * 12, data.page * 12 - 1);
    if (error) throw new Error("Campaigns could not be loaded. Please try again.");
    return { rows: rows ?? [], count: count ?? 0 };
  });
export const getCampaign = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string() }))
  .handler(async ({ context, data }) => {
    if (!z.string().uuid().safeParse(data.id).success) return null;
    const { data: listing, error } = await context.supabase
      .from("listings")
      .select("*")
      .eq("id", data.id)
      .eq("user_id", context.userId)
      .maybeSingle();
    if (error) throw new Error("Campaign could not be loaded.");
    if (!listing) return null;
    const { data: assets, error: assetsError } = await context.supabase
      .from("listing_assets")
      .select("*")
      .eq("listing_id", data.id)
      .order("walkthrough_order");
    if (assetsError) throw new Error("Campaign photos could not be loaded.");
    return { listing, assets: assets ?? [] };
  });
export const createCampaign = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(campaignSchema)
  .handler(async ({ context, data }) => {
    const paths = [...data.photos, ...(data.floor_plan_url ? [data.floor_plan_url] : [])];
    if (paths.some((path) => !path.startsWith(`${context.userId}/`)))
      throw new Error("Invalid upload location.");
    const { data: listing, error } = await context.supabase
      .from("listings")
      .insert({
        user_id: context.userId,
        address: data.address,
        price_display: data.price_display,
        beds: data.beds,
        baths: data.baths,
        cars: data.cars,
        local_highlights: data.features,
        floor_plan_url: data.floor_plan_url,
        status: "analyzing",
      })
      .select("id")
      .single();
    if (error) throw new Error("Campaign could not be saved. Please try again.");
    const { error: assetError } = await context.supabase
      .from("listing_assets")
      .insert(
        data.photos.map((path, i) => ({
          listing_id: listing.id,
          original_image_url: path,
          walkthrough_order: i + 1,
        })),
      );
    if (assetError) {
      await context.supabase.from("listings").delete().eq("id", listing.id);
      throw new Error("Photos could not be saved. Please try again.");
    }
    return listing.id;
  });
export const saveBrand = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(brandSchema)
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("brand_kits")
      .update(data)
      .eq("user_id", context.userId);
    if (error) throw new Error("Your brand kit could not be saved. Please try again.");
    return true;
  });
