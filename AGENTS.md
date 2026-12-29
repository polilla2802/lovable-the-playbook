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

## Project architecture
- Use TanStack Start with React, TypeScript, Tailwind v4 and the existing shadcn controls; the supported router supplies the requested frontend routes.
- Keep typed content in src/data and reusable presentation in src/components/jugada; this separates the pocket manual's content from its interface.
- All play counters are derived through useScoreboard and its pure scoring helpers, from a root context: Firestore when signed in, memory otherwise; counters are never stored.
- Firebase is the backend (accounts, user plays, ratings, tips, images); see docs/firebase.md. Only src/lib/firebase imports the SDK, in `*.client.ts` files loaded on demand through `createClientOnlyFn`, so it never reaches the server.
- Access is enforced by firestore.rules and storage.rules, not by the interface. The rules repeat the limits, places and tip categories in src/data and the ids of the 12 manual plays: change both sides together (a test compares them) and publish the rules.
