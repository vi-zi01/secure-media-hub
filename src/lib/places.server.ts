const GROUPS: Record<string, string[]> = {
  school: ["school", "primary_school", "secondary_school"],
  transport: ["train_station", "ferry_terminal", "light_rail_station", "subway_station"],
  park: ["park"],
  shops: ["cafe", "shopping_mall"],
};

export type Place = { id: string; category: string; name: string };

// Returns [] on any problem, so script writing carries on without places.
export async function findNearby(address: string): Promise<Place[]> {
  const key = process.env["GOOGLE_MAPS_API_KEY"];
  if (!key) return [];
  try {
    const geo = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${key}`,
      { signal: AbortSignal.timeout(8000) },
    );
    const g = (await geo.json()) as {
      status: string;
      results: { partial_match?: boolean; geometry: { location: { lat: number; lng: number }; location_type: string } }[];
    };
    const hit = g.results?.[0];
    // A vague match could put the property in the wrong suburb.
    if (!hit || hit.partial_match || hit.geometry.location_type === "APPROXIMATE") {
      console.warn("Geocoding gave no precise match", g.status);
      return [];
    }
    const { lat, lng } = hit.geometry.location;
    const found = await Promise.all(
      Object.entries(GROUPS).map(async ([category, includedTypes]) => {
        const res = await fetch("https://places.googleapis.com/v1/places:searchNearby", {
          method: "POST",
          signal: AbortSignal.timeout(8000),
          headers: {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": key,
            "X-Goog-FieldMask": "places.id,places.displayName",
          },
          body: JSON.stringify({
            includedTypes,
            maxResultCount: 3,
            rankPreference: "DISTANCE",
            locationRestriction: { circle: { center: { latitude: lat, longitude: lng }, radius: 2500 } },
          }),
        });
        if (!res.ok) {
          console.warn("Places search failed", category, res.status);
          return [];
        }
        const json = (await res.json()) as { places?: { id: string; displayName?: { text: string } }[] };
        return (json.places ?? []).map((p) => ({ id: p.id, category, name: p.displayName?.text ?? "" }));
      }),
    );
    return found.flat();
  } catch (e) {
    console.warn("Nearby lookup failed", e);
    return [];
  }
}
