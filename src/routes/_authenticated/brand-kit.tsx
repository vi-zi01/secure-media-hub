import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { Save, Loader2, Phone, ArrowUpRight, Palette } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Dropzone,
  MediaImage,
  PageHeading,
  LoadingPage,
  PageError,
  MissingPage,
} from "@/components/campaign-ui";
import { brandOptions } from "@/lib/campaign-queries";
import { saveBrand } from "@/lib/campaigns.functions";
import { uploadMedia, checkOutro } from "@/lib/media";
import { brandSchema, languages } from "@/lib/campaign-rules";
export const Route = createFileRoute("/_authenticated/brand-kit")({
  loader: ({ context }) => context.queryClient.ensureQueryData(brandOptions(context.user.id)),
  head: () => ({
    meta: [
      { title: "Brand Kit — ReelKit" },
      { name: "description", content: "Make every listing campaign unmistakably yours." },
    ],
  }),
  pendingComponent: LoadingPage,
  errorComponent: PageError,
  notFoundComponent: MissingPage,
  component: BrandKit,
});
function BrandKit() {
  const { user } = Route.useRouteContext();
  const { data } = useSuspenseQuery(brandOptions(user.id));
  const qc = useQueryClient();
  const save = useServerFn(saveBrand);
  const [form, setForm] = useState({
    agency_name: data.agency_name ?? "",
    agent_name: data.agent_name ?? "",
    agent_phone: data.agent_phone ?? "",
    primary_color: data.primary_color ?? "#0F172A",
    accent_color: data.accent_color ?? "#3B82F6",
    default_language: data.default_language ?? "en",
    logo_url: data.logo_url,
    agent_headshot_url: data.agent_headshot_url,
    default_outro_video_url: data.default_outro_video_url,
  });
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const mutation = useMutation({
    mutationFn: async () => {
      const parsed = brandSchema.parse(form);
      return save({ data: parsed });
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ["brand", user.id] });
      toast.success("Your brand kit is saved.");
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Could not save your brand kit."),
  });
  async function upload(
    files: File[],
    field: "logo_url" | "agent_headshot_url" | "default_outro_video_url",
  ) {
    const file = files[0];
    if (!file) return;
    setError("");
    setBusy(field);
    try {
      if (files.length > 1) throw new Error("Please choose one file.");
      if (field === "default_outro_video_url") await checkOutro(file);
      else if (!file.type.startsWith("image/")) throw new Error("Choose an image file.");
      const path = await uploadMedia("brand-assets", user.id, file);
      setForm((f) => ({ ...f, [field]: path }));
      toast.success("Uploaded. Save your brand kit to apply it.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy("");
    }
  }
  function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    mutation.mutate();
  }
  const color = /^#[\da-f]{6}$/i.test(form.primary_color) ? form.primary_color : "#0F172A";
  const accent = /^#[\da-f]{6}$/i.test(form.accent_color) ? form.accent_color : "#3B82F6";
  return (
    <>
      <PageHeading
        eyebrow="Make it unmistakably yours"
        title="Brand kit"
        description="Your identity, consistently applied to every property story."
      />
      <div className="grid items-start gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
        <form onSubmit={submit} className="space-y-6">
          <section className="rounded-xl border bg-card p-6">
            <h2 className="text-base font-bold">Agency identity</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              The signature behind every campaign.
            </p>
            <div className="mt-5 space-y-2">
              <Label htmlFor="agency">Agency name</Label>
              <Input
                id="agency"
                value={form.agency_name}
                placeholder="Your agency"
                onChange={(e) => setForm({ ...form, agency_name: e.target.value })}
              />
            </div>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <Label>Agency logo</Label>
                {form.logo_url && (
                  <MediaImage
                    bucket="brand-assets"
                    path={form.logo_url}
                    alt="Agency logo"
                    className="mb-3 mt-3 h-20 rounded-lg"
                  />
                )}
                <Dropzone
                  title="Upload agency logo"
                  description="Image files · Transparent background recommended"
                  accept="image/*"
                  onFiles={(f) => void upload(f, "logo_url")}
                  disabled={!!busy}
                />
              </div>
              <div>
                <Label>Agent headshot</Label>
                {form.agent_headshot_url && (
                  <MediaImage
                    bucket="brand-assets"
                    path={form.agent_headshot_url}
                    alt="Agent headshot"
                    className="mb-3 mt-3 h-20 rounded-lg"
                  />
                )}
                <Dropzone
                  title="Upload agent headshot"
                  description="Image files · A clear, professional portrait"
                  accept="image/*"
                  onFiles={(f) => void upload(f, "agent_headshot_url")}
                  disabled={!!busy}
                />
              </div>
            </div>
          </section>
          <section className="rounded-xl border bg-card p-6">
            <h2 className="text-base font-bold">Brand colours</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              See your palette come to life in the preview.
            </p>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {(["primary_color", "accent_color"] as const).map((key, i) => (
                <div key={key} className="space-y-2">
                  <Label htmlFor={key}>{i === 0 ? "Primary colour" : "Accent colour"}</Label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      aria-label={`${i === 0 ? "Primary" : "Accent"} colour picker`}
                      value={i === 0 ? color : accent}
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                      className="h-10 w-12 cursor-pointer rounded-lg border bg-card p-1"
                    />
                    <Input
                      id={key}
                      value={form[key]}
                      pattern="#[0-9a-fA-F]{6}"
                      required
                      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="rounded-xl border bg-card p-6">
            <h2 className="text-base font-bold">Agent details</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="name">Agent name</Label>
                <Input
                  id="name"
                  value={form.agent_name}
                  placeholder="Your full name"
                  onChange={(e) => setForm({ ...form, agent_name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Agent phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={form.agent_phone}
                  placeholder="Your contact number"
                  onChange={(e) => setForm({ ...form, agent_phone: e.target.value })}
                />
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <Label htmlFor="language">Default language</Label>
              <Select
                value={form.default_language}
                onValueChange={(v) => setForm({ ...form, default_language: v })}
              >
                <SelectTrigger id="language">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((l) => (
                    <SelectItem value={l.code} key={l.code}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </section>
          <section className="rounded-xl border bg-card p-6">
            <h2 className="text-base font-bold">Evergreen outro</h2>
            <p className="mb-5 mt-1 text-xs leading-5 text-muted-foreground">
              Upload a 5-second video to close your campaigns with a familiar signature.
            </p>
            {form.default_outro_video_url && (
              <p className="mb-3 flex items-center gap-2 text-xs text-success">
                <Save className="size-3.5" />
                Outro video uploaded
              </p>
            )}
            <Dropzone
              title="Upload a 5-second outro video"
              description="Video files · 4.75–5.25 seconds"
              accept="video/*"
              disabled={!!busy}
              onFiles={(f) => void upload(f, "default_outro_video_url")}
            />
          </section>
          {busy && (
            <p role="status" className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Uploading…
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end">
            <Button type="submit" disabled={!!busy || mutation.isPending}>
              {mutation.isPending ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Save className="mr-2 size-4" />
              )}
              Save Brand Kit
            </Button>
          </div>
        </form>
        <aside className="sticky top-8 rounded-xl border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold">Live end-card preview</h2>
            <span className="rounded-md bg-muted px-2 py-1 text-[10px] text-muted-foreground">
              9:16
            </span>
          </div>
          <div
            data-testid="end-card-preview"
            className="relative flex aspect-[9/16] flex-col overflow-hidden rounded-xl p-6"
            style={{ backgroundColor: color, color: "var(--primary-foreground)" }}
          >
            <div
              className="absolute -right-20 top-32 size-64 rounded-full opacity-20"
              style={{ backgroundColor: accent }}
            />
            <div className="relative flex items-center gap-2">
              {form.logo_url ? (
                <MediaImage
                  bucket="brand-assets"
                  path={form.logo_url}
                  alt="Preview agency logo"
                  className="size-12 rounded-lg"
                />
              ) : (
                <Palette className="size-6" />
              )}
              <span className="text-sm font-bold">{form.agency_name || "Your agency"}</span>
            </div>
            <div className="relative my-auto">
              <p className="mb-3 text-[10px] uppercase tracking-[0.24em] opacity-70">
                Your next chapter
              </p>
              <h3 className="text-3xl font-bold leading-tight tracking-tight">
                Let's make
                <br />
                your move.
              </h3>
              <div className="mt-5 h-1 w-12 rounded-full" style={{ backgroundColor: accent }} />
            </div>
            <div className="relative border-t border-current/20 pt-5">
              <div className="flex items-center gap-3">
                {form.agent_headshot_url && (
                  <MediaImage
                    bucket="brand-assets"
                    path={form.agent_headshot_url}
                    alt="Preview agent headshot"
                    className="size-11 rounded-full"
                  />
                )}
                <div>
                  <p className="text-sm font-bold">{form.agent_name || "Your name"}</p>
                  <p className="mt-1 text-[10px] opacity-70">Your local property expert</p>
                </div>
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs">
                <Phone className="size-3" />
                {form.agent_phone || "Your phone number"}
                <ArrowUpRight className="ml-auto size-4" />
              </p>
            </div>
          </div>
          <p className="mt-4 text-center text-[11px] leading-5 text-muted-foreground">
            A preview of your brand in action.
            <br />
            Your saved identity travels with every campaign.
          </p>
        </aside>
      </div>
    </>
  );
}
