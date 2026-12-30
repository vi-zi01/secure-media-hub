import { z } from "zod";
export const MAX_PHOTOS = 15;
export const campaignSchema = z.object({
  address: z.string().trim().min(1, "Enter a property address."),
  price_display: z.string().trim(),
  beds: z.number().int().nonnegative(),
  baths: z.number().int().nonnegative(),
  cars: z.number().int().nonnegative(),
  features: z.array(z.string()),
  photos: z
    .array(z.string().min(1))
    .min(1, "Add at least one listing photo.")
    .max(MAX_PHOTOS, "You can add up to 15 photos."),
  floor_plan_url: z.string().nullable(),
});
export const brandSchema = z.object({
  agency_name: z.string(),
  agent_name: z.string(),
  agent_phone: z.string(),
  primary_color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a six-digit hex colour."),
  accent_color: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a six-digit hex colour."),
  default_language: z.string().min(1),
  logo_url: z.string().nullable(),
  agent_headshot_url: z.string().nullable(),
  default_outro_video_url: z.string().nullable(),
});
export function validatePhotoSelection(types: string[], count: number) {
  if (count + types.length > MAX_PHOTOS) throw new Error("You can add up to 15 photos.");
  if (types.some((type) => !type.startsWith("image/")))
    throw new Error("Please choose image files only.");
}
export function validateOutroDuration(duration: number) {
  if (!Number.isFinite(duration) || Math.abs(duration - 5) > 0.25)
    throw new Error("Choose a 5-second outro video (4.75–5.25 seconds).");
}
export const languages = [
  { code: "en", name: "English" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "zh", name: "Mandarin" },
  { code: "hi", name: "Hindi" },
  { code: "ar", name: "Arabic" },
];
export const reelTabs = ["Just Listed", "Open Home Teaser", "Investor Spotlight", "Just Sold"];
