import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const analyzeListing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ listing_id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    const { runAnalysis } = await import("./analyze.server");
    await runAnalysis(context.supabase, context.userId, data.listing_id);
    return true;
  });
