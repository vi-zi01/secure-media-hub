import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Sparkles,
  Loader2,
  Building2,
  Images,
  ClipboardCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PageHeading, Dropzone, FileTile } from "@/components/campaign-ui";
import { createCampaign } from "@/lib/campaigns.functions";
import { uploadMedia } from "@/lib/media";
import { validatePhotoSelection } from "@/lib/campaign-rules";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
export const Route = createFileRoute("/_authenticated/new")({
  head: () => ({
    meta: [
      { title: "New Campaign — ReelKit" },
      { name: "description", content: "Create a new property campaign in three simple steps." },
    ],
  }),
  component: NewCampaign,
});
function Photo({ file, onRemove }: { file: File; onRemove: () => void }) {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  return <FileTile name={file.name} url={url} onRemove={onRemove} />;
}
function NewCampaign() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const create = useServerFn(createCampaign);
  const [step, setStep] = useState(1);
  const [details, setDetails] = useState({
    address: "",
    price_display: "",
    beds: "",
    baths: "",
    cars: "",
    features: "",
  });
  const [photos, setPhotos] = useState<File[]>([]);
  const [floor, setFloor] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  const mutation = useMutation({
    mutationFn: async () => {
      const uploaded: string[] = [];
      try {
        const paths: string[] = [];
        for (const [i, file] of photos.entries()) {
          setProgress(`Uploading photo ${i + 1} of ${photos.length}…`);
          const path = await uploadMedia("listing-photos", user.id, file);
          uploaded.push(path);
          paths.push(path);
        }
        let floorPath: string | null = null;
        if (floor) {
          setProgress("Uploading floor plan…");
          floorPath = await uploadMedia("listing-photos", user.id, floor);
          uploaded.push(floorPath);
        }
        setProgress("Saving your campaign…");
        return await create({
          data: {
            address: details.address,
            price_display: details.price_display,
            beds: Number(details.beds),
            baths: Number(details.baths),
            cars: Number(details.cars),
            features: details.features
              .split("\n")
              .map((f) => f.trim())
              .filter(Boolean),
            photos: paths,
            floor_plan_url: floorPath,
          },
        });
      } catch (e) {
        if (uploaded.length) await supabase.storage.from("listing-photos").remove(uploaded);
        throw e;
      }
    },
    onSuccess: async (id) => {
      await qc.invalidateQueries({ queryKey: ["campaigns", user.id] });
      toast.success("Campaign saved. Your studio is ready.");
      await navigate({ to: "/campaign/$listingId", params: { listingId: id } });
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Campaign could not be saved."),
  });
  function addPhotos(files: File[]) {
    try {
      validatePhotoSelection(
        files.map((f) => f.type),
        photos.length,
      );
      setPhotos((p) => [...p, ...files]);
      setError("");
    } catch (e) {
      setError((e as Error).message);
    }
  }
  function addFloor(files: File[]) {
    const f = files[0];
    if (!f) return;
    if (files.length > 1 || !f.type.startsWith("image/")) {
      setError("Choose one image for the floor plan.");
      return;
    }
    setFloor(f);
    setError("");
  }
  function next(e: FormEvent) {
    e.preventDefault();
    if (step === 2 && !photos.length) {
      setError("Add at least one listing photo.");
      return;
    }
    setError("");
    setStep((s) => s + 1);
  }
  return (
    <>
      <PageHeading
        eyebrow="From property to possibility"
        title="New campaign"
        description="A few details. Your best photos. Four ways to tell the story."
      />
      <div className="mb-8 grid grid-cols-3 rounded-xl border bg-card p-4">
        {[
          { name: "Property details", icon: Building2 },
          { name: "Upload media", icon: Images },
          { name: "Review & create", icon: ClipboardCheck },
        ].map((s, i) => (
          <div key={s.name} className="flex items-center justify-center gap-3">
            <span
              className={`flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${step === i + 1 ? "bg-primary text-primary-foreground" : step > i + 1 ? "bg-success/10 text-success" : "bg-muted text-muted-foreground"}`}
            >
              {step > i + 1 ? <Check className="size-4" /> : i + 1}
            </span>
            <div className="hidden sm:block">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                Step {i + 1}
              </p>
              <p
                className={`text-xs font-semibold ${step === i + 1 ? "text-foreground" : "text-muted-foreground"}`}
              >
                {s.name}
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_280px]">
        <form onSubmit={next} className="rounded-xl border bg-card p-6 md:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-bold">
              {step === 1
                ? "Tell us about the property"
                : step === 2
                  ? "Let your photos do the talking"
                  : "Looking good. Ready to create?"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {step === 1
                ? "The essentials that make your listing stand out."
                : step === 2
                  ? "Add up to 15 photos, in your preferred walkthrough order."
                  : "Check your details before opening the campaign studio."}
            </p>
          </div>
          {step === 1 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="address">Property Address</Label>
                <Input
                  id="address"
                  placeholder="e.g. 24 Ocean Avenue, Bondi NSW"
                  required
                  value={details.address}
                  onChange={(e) => setDetails({ ...details, address: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="price">Price / Guide</Label>
                <Input
                  id="price"
                  placeholder="e.g. Auction guide $1,500,000"
                  value={details.price_display}
                  onChange={(e) => setDetails({ ...details, price_display: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                {(["beds", "baths", "cars"] as const).map((key) => (
                  <div key={key} className="space-y-2">
                    <Label htmlFor={key}>{key.charAt(0).toUpperCase() + key.slice(1)}</Label>
                    <Input
                      id={key}
                      type="number"
                      min="0"
                      step="1"
                      placeholder="0"
                      required
                      value={details[key]}
                      onChange={(e) => setDetails({ ...details, [key]: e.target.value })}
                    />
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label htmlFor="features">Key selling features</Label>
                <Textarea
                  id="features"
                  rows={5}
                  placeholder={
                    "Sun-drenched open-plan living\nWalking distance to the beach\nPrivate entertaining terrace"
                  }
                  value={details.features}
                  onChange={(e) => setDetails({ ...details, features: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  One feature per line. Think lifestyle, location and standout details.
                </p>
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="space-y-6">
              <Dropzone
                title="Drop your listing photos here"
                description="Drag & drop or browse · Image files · Maximum 15 photos"
                accept="image/*"
                multiple
                onFiles={addPhotos}
              />
              {photos.length > 0 && (
                <>
                  <p className="text-xs font-semibold">{photos.length} / 15 photos selected</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {photos.map((file, i) => (
                      <Photo
                        key={`${file.name}-${i}`}
                        file={file}
                        onRemove={() => setPhotos((p) => p.filter((_, n) => n !== i))}
                      />
                    ))}
                  </div>
                </>
              )}
              <div className="border-t pt-6">
                <h3 className="mb-1 text-sm font-semibold">
                  Floor plan <span className="font-normal text-muted-foreground">(optional)</span>
                </h3>
                <p className="mb-4 text-xs text-muted-foreground">
                  Keep the floor plan separate from your listing photos.
                </p>
                {floor ? (
                  <div className="max-w-48">
                    <Photo file={floor} onRemove={() => setFloor(null)} />
                  </div>
                ) : (
                  <Dropzone
                    title="Add a floor plan image"
                    description="One image · Optional"
                    accept="image/*"
                    onFiles={addFloor}
                  />
                )}
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-6">
              <div className="rounded-xl bg-muted/40 p-5">
                <p className="text-lg font-bold">{details.address}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {details.price_display || "Price not specified"}
                </p>
                <div className="mt-4 flex gap-6 text-sm">
                  <span>{details.beds} beds</span>
                  <span>{details.baths} baths</span>
                  <span>{details.cars} cars</span>
                </div>
              </div>
              {details.features && (
                <div>
                  <h3 className="mb-2 text-sm font-semibold">Key selling features</h3>
                  <ul className="space-y-2">
                    {details.features
                      .split("\n")
                      .filter(Boolean)
                      .map((f, i) => (
                        <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                          {f}
                        </li>
                      ))}
                  </ul>
                </div>
              )}
              <div>
                <h3 className="mb-3 text-sm font-semibold">
                  {photos.length} listing photos{floor ? " + floor plan" : ""}
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {photos.slice(0, 6).map((file, i) => (
                    <Photo
                      key={i}
                      file={file}
                      onRemove={() => {
                        setPhotos((p) => p.filter((_, n) => n !== i));
                        setStep(2);
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-xs leading-5 text-muted-foreground">
                <strong className="text-primary">Your studio is the next step.</strong> This saves
                your campaign as analyzing. Reel generation isn't connected yet; your photos and
                details will be ready in the studio.
              </div>
            </div>
          )}
          {error && (
            <p role="alert" className="mt-5 text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="mt-8 flex items-center justify-between border-t pt-6">
            {step > 1 ? (
              <Button
                type="button"
                variant="ghost"
                disabled={mutation.isPending}
                onClick={() => {
                  setStep((s) => s - 1);
                  setError("");
                }}
              >
                <ArrowLeft className="mr-2 size-4" />
                Back
              </Button>
            ) : (
              <Button variant="ghost" asChild>
                <Link to="/">Cancel</Link>
              </Button>
            )}
            {step < 3 ? (
              <Button type="submit">
                Continue
                <ArrowRight className="ml-2 size-4" />
              </Button>
            ) : (
              <Button
                type="button"
                disabled={mutation.isPending || !photos.length}
                onClick={() => mutation.mutate()}
              >
                {mutation.isPending ? (
                  <Loader2 className="mr-2 size-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 size-4" />
                )}
                {mutation.isPending ? progress : "Generate 4-Reel Campaign Pack"}
              </Button>
            )}
          </div>
        </form>
        <aside className="rounded-xl border bg-card p-6">
          <span className="mb-4 inline-flex rounded-lg bg-primary/10 p-2 text-primary">
            <FilmIcon />
          </span>
          <h3 className="font-bold">One listing. Four stories.</h3>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            A campaign for every stage of your property's journey.
          </p>
          <div className="mt-5 space-y-4">
            {["Just Listed", "Open Home Teaser", "Investor Spotlight", "Just Sold"].map((r, i) => (
              <div key={r} className="flex items-center gap-3">
                <span className="flex size-6 items-center justify-center rounded-md bg-muted text-[10px] font-bold text-muted-foreground">
                  0{i + 1}
                </span>
                <span className="text-xs font-medium">{r}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </>
  );
}
function FilmIcon() {
  return <Sparkles className="size-5" />;
}
