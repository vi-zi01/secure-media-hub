import { describe, it, expect } from "vitest";
import {
  campaignSchema,
  validatePhotoSelection,
  validateOutroDuration,
  brandSchema,
} from "@/lib/campaign-rules";
const valid = {
  address: "24 Ocean Avenue",
  price_display: "Guide $1m",
  beds: 3,
  baths: 2,
  cars: 1,
  features: ["Beach nearby"],
  photos: ["user/photo.jpg"],
  floor_plan_url: null,
};
describe("Campaign rules", () => {
  it("allows up to 15 listing photos", () => {
    expect(() => validatePhotoSelection(Array(15).fill("image/jpeg"), 0)).not.toThrow();
    expect(() => validatePhotoSelection(["image/jpeg"], 15)).toThrow("15");
    expect(campaignSchema.safeParse({ ...valid, photos: Array(16).fill("a") }).success).toBe(false);
  });
  it("accepts images only in the photo uploader", () => {
    expect(() => validatePhotoSelection(["video/mp4"], 0)).toThrow("image");
  });
  it("requires a property address and at least one listing photo", () => {
    expect(campaignSchema.safeParse({ ...valid, address: " " }).success).toBe(false);
    expect(campaignSchema.safeParse({ ...valid, photos: [] }).success).toBe(false);
    expect(campaignSchema.safeParse(valid).success).toBe(true);
  });
  it("accepts an optional separate floor plan", () => {
    expect(campaignSchema.safeParse({ ...valid, floor_plan_url: "user/floor.png" }).success).toBe(
      true,
    );
  });
  it("requires a five-second evergreen outro", () => {
    expect(() => validateOutroDuration(5)).not.toThrow();
    expect(() => validateOutroDuration(10)).toThrow("5-second");
  });
  it("validates both brand hex colours", () => {
    const b = {
      agency_name: "",
      agent_name: "",
      agent_phone: "",
      primary_color: "#0F172A",
      accent_color: "#3B82F6",
      default_language: "en",
      logo_url: null,
      agent_headshot_url: null,
      default_outro_video_url: null,
    };
    expect(brandSchema.safeParse(b).success).toBe(true);
    expect(brandSchema.safeParse({ ...b, primary_color: "red" }).success).toBe(false);
    expect(brandSchema.safeParse({ ...b, accent_color: "#qqqqqq" }).success).toBe(false);
  });
});
