import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { analyzeListing } from "@/lib/analyze.functions";
import { supabase } from "@/integrations/supabase/client";

export function ReelScript({ listingId, status, title }: { listingId: string; status: string | null; title: string }) {
  const qc = useQueryClient();
  const analyze = useServerFn(analyzeListing);
  const { data: reel } = useQuery({
    queryKey: ["reel", listingId, title],
    queryFn: async () => {
      const { data, error } = await supabase.from("campaign_reels").select("*").eq("listing_id", listingId).eq("title", title).order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
  const run = useMutation({
    mutationFn: () => analyze({ data: { listing_id: listingId } }),
    onSettled: () => qc.invalidateQueries(),
  });

  if (reel)
    return (
      <div className="space-y-4 rounded-xl border bg-muted/20 p-5 text-sm">
        {[
          ["Script", reel.script_text],
          ["Social caption", reel.social_caption],
          ["Email snippet", reel.email_snippet],
          ["SMS teaser", reel.sms_teaser],
        ].map(([label, value]) => (
          <div key={label}>
            <h3 className="mb-1 font-bold">{label}</h3>
            <p className="whitespace-pre-wrap text-muted-foreground">{value}</p>
          </div>
        ))}
        <Button variant="outline" disabled={run.isPending} onClick={() => run.mutate()}>
          {run.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
          {run.isPending ? "Regenerating…" : "Regenerate all four (free)"}
        </Button>
        {run.error && <p role="alert" className="text-destructive">{run.error.message}</p>}
      </div>
    );

  return (
    <div className="flex min-h-56 flex-col items-center justify-center gap-4 rounded-xl border border-dashed p-6 text-center">
      <p className="text-sm text-muted-foreground">Write all four scripts and captions. Uses 1 Listing Credit.</p>
      <Button disabled={run.isPending || status === "processing"} onClick={() => run.mutate()}>
        {run.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
        {run.isPending || status === "processing" ? "Generating…" : "Generate scripts"}
      </Button>
      {run.error && <p role="alert" className="text-sm text-destructive">{run.error.message}</p>}
    </div>
  );
}
