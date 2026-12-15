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
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Front end (INK.WALL)
- The user's app is plain HTML/CSS/JS in public/app, layered as config → services → controllers → views; the React "/" route only redirects there. Why: user asked for HTML/CSS mirroring their layered Express API.
- Keep endpoint paths and JSON keys exactly as in the user's backend models (incl. misspellings like `especialidafdes`, `UsuarioId`). Why: user forbade renaming.
- Serve the original resource paths through the same-origin `/api/public` transport prefix, with route → controller → services → database layers in `src/backend`; validate authentication, ownership, origin and input inside handlers because the prefix bypasses hosting auth.
- Persist application data in Cloud with RLS; store Auth access and refresh tokens only in HttpOnly same-origin cookies set with `Secure; SameSite=None; Partitioned` (the preview runs embedded in another site, where Lax cookies are dropped and sign-in silently fails), and never fake a successful write when the service fails.
- Treat `tipo` as a profile category, not an authorization role; permissions always depend on verified ownership or conversation participation.
- Store conversation membership in a separate `conversas` table; message policies must not query their own table, to avoid recursive RLS checks.
