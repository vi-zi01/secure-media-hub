import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  Plus,
  Film,
  ArrowUpRight,
  BadgeCheck,
  Clock,
  ArrowRight,
  Images,
  Palette,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MediaImage,
  PageHeading,
  StatusBadge,
  LoadingPage,
  PageError,
  MissingPage,
} from "@/components/campaign-ui";
import { campaignsOptions } from "@/lib/campaign-queries";
export const Route = createFileRoute("/_authenticated/")({
  validateSearch: (s: Record<string, unknown>): { page?: number } =>
    typeof s["page"] === "number" ? { page: Math.max(1, Math.floor(s["page"])) } : {},
  loaderDeps: ({ search }) => ({ page: search.page ?? 1 }),
  loader: ({ context, deps }) =>
    context.queryClient.ensureQueryData(campaignsOptions(context.user.id, deps.page)),
  head: () => ({
    meta: [
      { title: "Dashboard — ReelKit" },
      { name: "description", content: "Manage your property campaigns in one workspace." },
    ],
  }),
  pendingComponent: LoadingPage,
  errorComponent: PageError,
  notFoundComponent: MissingPage,
  component: Dashboard,
});
function Dashboard() {
  const { user } = Route.useRouteContext();
  const { page = 1 } = Route.useSearch();
  const { data } = useSuspenseQuery(campaignsOptions(user.id, page));
  return (
    <>
      <PageHeading
        eyebrow="Your listing, the spotlight"
        title="Property campaigns"
        description="Great properties deserve great stories. Let's create yours."
      >
        <Button asChild>
          <Link to="/new">
            <Plus className="mr-2 size-4" />
            New Campaign
          </Link>
        </Button>
      </PageHeading>
      <section className="mb-9 grid gap-4 sm:grid-cols-3">
        {[
          {
            label: "Total campaigns",
            value: data.count,
            icon: Film,
            detail: "Your property portfolio",
          },
          {
            label: "Campaign workflow",
            value: "4 reels",
            icon: Images,
            detail: "One listing. Four distinct stories.",
          },
          {
            label: "Brand consistency",
            value: "Your signature",
            icon: Palette,
            detail: "Every campaign, unmistakably you",
          },
        ].map((item) => (
          <div key={item.label} className="rounded-xl border bg-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
              <item.icon className="size-4 text-primary" />
            </div>
            <p className="mt-4 text-2xl font-bold tracking-tight">{item.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{item.detail}</p>
          </div>
        ))}
      </section>
      <div className="mb-5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-bold">All campaigns</h2>
          <Badge variant="secondary">{data.count}</Badge>
        </div>
        <span className="text-xs text-muted-foreground">Newest first</span>
      </div>
      {data.rows.length ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.rows.map((l, i) => {
            const cover =
              [...l.listing_assets].sort(
                (a, b) => (a.walkthrough_order ?? 0) - (b.walkthrough_order ?? 0),
              )[0]?.original_image_url ?? null;
            return (
              <Link
                key={l.id}
                to="/campaign/$listingId"
                params={{ listingId: l.id }}
                className="group overflow-hidden rounded-xl border bg-card transition-all hover:border-primary/40 hover:shadow-md"
              >
                <div className="relative">
                  <MediaImage
                    bucket="listing-photos"
                    path={cover}
                    alt={l.address ?? "Property"}
                    className="aspect-[16/10]"
                    priority={i === 0}
                  />
                  <div className="absolute left-3 top-3">
                    <StatusBadge status={l.status} />
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="truncate font-bold">{l.address}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {l.price_display || "Price not specified"}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t pt-4">
                    <span className="text-xs text-muted-foreground">
                      {l.beds} beds · {l.baths} baths · {l.cars} cars
                    </span>
                    <ArrowUpRight className="size-4 text-primary" />
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    {l.vendor_approved ? (
                      <BadgeCheck className="size-4 text-success" />
                    ) : (
                      <Clock className="size-4" />
                    )}
                    {l.vendor_approved ? "Vendor approved" : "Awaiting vendor approval"}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border bg-card p-8 text-center sm:p-14">
          <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Film className="size-7" />
          </div>
          <h3 className="text-xl font-bold">Your next listing. A whole new story.</h3>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-muted-foreground">
            Add your property details and photos to start a four-reel campaign. Your campaigns will
            appear right here.
          </p>
          <Button asChild className="mt-6">
            <Link to="/new">
              Create your first campaign
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
          <div className="mt-8 flex flex-wrap justify-center gap-5 text-xs text-muted-foreground">
            {["Up to 15 listing photos", "Your agency branding", "4 campaign formats"].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="size-3.5 text-primary" />
                {t}
              </span>
            ))}
          </div>
        </div>
      )}
      {data.count > 12 && (
        <div className="mt-6 flex justify-end gap-2">
          {page > 1 && (
            <Button variant="outline" asChild>
              <Link to="/" search={{ page: page - 1 }}>
                Previous
              </Link>
            </Button>
          )}
          {page * 12 < data.count && (
            <Button variant="outline" asChild>
              <Link to="/" search={{ page: page + 1 }}>
                Next
              </Link>
            </Button>
          )}
        </div>
      )}
    </>
  );
}
