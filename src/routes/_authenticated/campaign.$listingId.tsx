import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Film,
  Images,
  ArrowLeft,
  Play,
  Clock,
  CheckCircle2,
  BedDouble,
  Bath,
  Car,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  MediaImage,
  PageHeading,
  StatusBadge,
  LoadingPage,
  PageError,
  MissingPage,
} from "@/components/campaign-ui";
import { campaignOptions } from "@/lib/campaign-queries";
import { reelTabs } from "@/lib/campaign-rules";
export const Route = createFileRoute("/_authenticated/campaign/$listingId")({
  validateSearch: (s: Record<string, unknown>): { tab?: string } =>
    typeof s["tab"] === "string" ? { tab: s["tab"] } : {},
  loader: async ({ context, params }) => {
    const result = await context.queryClient.ensureQueryData(
      campaignOptions(context.user.id, params.listingId),
    );
    if (!result) throw notFound();
  },
  head: () => ({
    meta: [
      { title: "Campaign Studio — ReelKit" },
      { name: "description", content: "Shape the four stories behind your property campaign." },
    ],
  }),
  pendingComponent: LoadingPage,
  errorComponent: PageError,
  notFoundComponent: MissingPage,
  component: Studio,
});
function Studio() {
  const { user } = Route.useRouteContext();
  const { listingId } = Route.useParams();
  const { tab } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data } = useSuspenseQuery(campaignOptions(user.id, listingId));
  if (!data) return <MissingPage />;
  const { listing, assets } = data;
  const current = reelTabs.includes(tab ?? "") ? tab! : "Just Listed";
  return (
    <>
      <Button asChild variant="ghost" size="sm" className="mb-5 -ml-3">
        <Link to="/">
          <ArrowLeft className="mr-2 size-4" />
          All campaigns
        </Link>
      </Button>
      <PageHeading
        eyebrow="Campaign studio"
        title={listing.address ?? "Your property"}
        description={listing.price_display || "Your property, ready for its moment."}
      >
        <StatusBadge status={listing.status} />
      </PageHeading>
      <div className="mb-7 flex flex-wrap gap-5 text-xs text-muted-foreground">
        <span className="flex items-center gap-2">
          <BedDouble className="size-4" />
          {listing.beds} beds
        </span>
        <span className="flex items-center gap-2">
          <Bath className="size-4" />
          {listing.baths} baths
        </span>
        <span className="flex items-center gap-2">
          <Car className="size-4" />
          {listing.cars} cars
        </span>
        <span className="flex items-center gap-2">
          {listing.vendor_approved ? (
            <CheckCircle2 className="size-4 text-success" />
          ) : (
            <Clock className="size-4" />
          )}
          {listing.vendor_approved ? "Vendor approved" : "Awaiting vendor approval"}
        </span>
      </div>
      <Tabs value={current} onValueChange={(value) => navigate({ search: { tab: value } })}>
        <div className="mb-7 overflow-x-auto">
          <TabsList className="h-auto w-max gap-1 bg-muted p-1.5">
            {reelTabs.map((r, i) => (
              <TabsTrigger className="px-4 py-2.5 text-xs" value={r} key={r}>
                <span className="mr-2 text-[10px] opacity-60">0{i + 1}</span>
                {r}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {reelTabs.map((r) => (
          <TabsContent key={r} value={r}>
            <div className="grid gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
              <section className="rounded-xl border bg-card p-6">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="font-bold">{r}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Your campaign's {r.toLowerCase()} story.
                    </p>
                  </div>
                  <span className="rounded-md bg-muted px-2 py-1 text-[10px] text-muted-foreground">
                    Studio preview
                  </span>
                </div>
                <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 p-6 text-center">
                  <span className="mb-4 rounded-full bg-primary/10 p-4 text-primary">
                    <Play className="size-6" />
                  </span>
                  <h3 className="font-bold">The story starts here</h3>
                  <p className="mt-2 max-w-sm text-xs leading-5 text-muted-foreground">
                    Your photos are uploaded. Script, voiceover and reel rendering will appear here
                    when generation is connected.
                  </p>
                  <span className="mt-5 flex items-center gap-2 text-xs text-primary">
                    <Sparkles className="size-3.5" />
                    Campaign saved as analyzing
                  </span>
                </div>
                <div className="mb-4 mt-7 flex items-center gap-2">
                  <Images className="size-4 text-primary" />
                  <h3 className="text-sm font-bold">Listing photos</h3>
                  <span className="text-xs text-muted-foreground">({assets.length})</span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {assets.map((a, i) => (
                    <div key={a.id} className="overflow-hidden rounded-lg border">
                      <MediaImage
                        bucket="listing-photos"
                        path={a.original_image_url}
                        alt={`Listing photo ${i + 1}`}
                        className="aspect-[4/3]"
                        priority={i === 0}
                      />
                      <div className="flex items-center justify-between p-2.5 text-[10px] text-muted-foreground">
                        <span>Photo {i + 1}</span>
                        <span>{a.room_type || "Original"}</span>
                      </div>
                    </div>
                  ))}
                </div>
                {!assets.length && (
                  <p className="text-sm text-muted-foreground">No photos in this campaign yet.</p>
                )}
              </section>
              <aside className="space-y-5">
                <div className="rounded-xl border bg-card p-5">
                  <div className="mb-4 flex items-center gap-2">
                    <Film className="size-4 text-primary" />
                    <h3 className="text-sm font-bold">Campaign pack</h3>
                  </div>
                  {reelTabs.map((item, i) => (
                    <div
                      key={item}
                      className="flex items-center justify-between border-t py-3 text-xs"
                    >
                      <span>
                        0{i + 1} · {item}
                      </span>
                      <span className="text-muted-foreground">Draft</span>
                    </div>
                  ))}
                </div>
                {Array.isArray(listing.local_highlights) && (
                  <div className="rounded-xl border bg-card p-5">
                    <h3 className="mb-3 text-sm font-bold">Selling features</h3>
                    <ul className="space-y-3">
                      {listing.local_highlights
                        .filter((f) => typeof f === "string")
                        .map((f, i) => (
                          <li
                            key={i}
                            className="flex gap-2 text-xs leading-5 text-muted-foreground"
                          >
                            <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
                            {String(f)}
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
                {listing.floor_plan_url && (
                  <div className="rounded-xl border bg-card p-5">
                    <h3 className="mb-3 text-sm font-bold">Floor plan</h3>
                    <MediaImage
                      bucket="listing-photos"
                      path={listing.floor_plan_url}
                      alt="Property floor plan"
                      className="aspect-[4/3] rounded-lg"
                    />
                  </div>
                )}
              </aside>
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </>
  );
}
