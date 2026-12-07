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
## Invitation architecture
- Keep all event facts and calendar/countdown/share derivations in `src/lib/event.ts` so every guest-facing value stays consistent.
- Keep the invitation as one explicitly requested scrolling experience at `/`, with client-side opening state; no backend or persistent guest data is needed.
- Use optimized generated WebP photography through asset pointers with CSS cinematic transitions; an optional video source may replace the sequence without requiring a missing media request.
- Define invitation styling and control variants in the central design system to preserve its visual identity across all sections.
- Render cinematic typography directly over a photographic architectural paper surface and transform both in one camera container so text stays attached; share letter tokens and mount the final HTML letter behind the intro for an accessible continuous handoff.
- Position reveal text in the original photograph's paper coordinates with multiply blending; reveal the lettering in stages before moving the shared photograph/text camera container to preserve material integration.
- Never re-encode or composite into the intro MP4: the arch announcement is an HTML layer in the video's own pixel space, moved by measured per-frame homographies in `src/lib/arch-tracking.ts` and driven by the video clock, so it stays on the paper at any screen size. Re-measure that table if the video file ever changes.
- Blend the announcement ink layer as a direct sibling of the `<video>` (no transformed or isolating wrapper), because `mix-blend-mode` cannot reach the footage through a stacking context.
- Build the opening screen as one fixed 2:3 card picture over a full-bleed background picture, with all text as HTML sized in card-width units (cqw), so the printed ornament never stretches and copy stays editable and accessible.
- Keep guest-facing blessing lines as English constants in `src/lib/event.ts`; the owner wants no Arabic script anywhere visible.
- Hand the opening screen to the intro as a thread match cut, never a zoom, wipe or plain fade: the opening stays mounted as an inert fixed curtain while the video (started inside the click so mobile autoplay holds) is paused on frame 0; a canvas draws the card's gilt rule out into the thread path measured from that frame (`src/lib/thread-path.ts`), spreads a still captured from the live video outward from it, then removes the curtain and resumes playback. Re-measure the path if the video file changes.
