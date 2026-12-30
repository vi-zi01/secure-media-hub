<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Storage: user files live under `<user_id>/...` in buckets brand-assets, listing-photos, generated-media; RLS matches the first folder to auth.uid() (owner-only access). Buckets are private because the workspace blocks public buckets; serve files via signed URLs.
- Data ownership: brand_kits and listings carry user_id (plain uuid, default auth.uid(), no FK to auth.users per Cloud rule); listing_assets and campaign_reels are owned via their listing (RLS EXISTS on listings.user_id).
- Auth: sign-in/sign-up at /auth (public); signed-in pages live under src/routes/_authenticated/ (ssr:false gate via getUser). One onAuthStateChange listener in __root.tsx.

- Campaign and brand reads/writes use authenticated server functions with the caller’s RLS client; uploads use owner-prefixed paths and signed display URLs, keeping credits out of brand form writes.
