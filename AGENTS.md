<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Community Premium access is enforced by database policies and `get_community_access_status`; UI checks only present the resulting state, preventing client bypass.
- Community message moderation runs through `moderate_community_message`, which derives the moderator from the authenticated session and preserves an admin-only audit record.
- Community participants read sanitized messages through `get_community_messages`; anonymous author IDs remain server-side and are exposed only to administrators for moderation.
- Backup restoration must use the authenticated `restore_entrega_pro_backup` database function so all imported records commit or roll back together.

- Multas are standalone user-owned records in the shared store and atomic backup RPC; never include them in profit calculations without explicit approval.
- AppShell conversation mode omits legal footer links so the community composer can remain adjacent to the transcript.
- Fiscal reports derive classification automatically from unified movement origin, never read or write legacy fiscal annotations, and never change operational profit; this removes per-record manual work.
- Unified financial reads select exactly one work-revenue basis: daily earnings for fiscal reports, actual settlements for cash flow (the default); this prevents counting the same work twice.
- Referral attribution is fixed at signup; commissions, payment confirmation, reservations and redemptions use authenticated atomic database functions and a first-paid-purchase marker, preventing client-written rewards and duplicate payouts.
- Referral share links use the shared landing-link builder and both public presentation and auth validate and forward the same referral search parameter; this preserves signup attribution without duplicating reward logic.
- New-account trial grants and future manual trial approvals read the configured trial duration at grant time; changing configuration never rewrites existing Premium validity.
- Existing daily-entry forms mount only after store hydration and are keyed by record ID; this prevents blank defaults from overwriting saved records or carrying between edits.
- Business notification dispatch from the browser requires an authenticated administrator; user preferences and device removals use the caller's RLS client and propagate database errors to avoid false confirmations.
- Unit tests use a standalone Vitest configuration without Start RPC transforms so mocked server-function handlers execute their real logic.
- Scheduled account purge deletes the Auth root and relies on existing cascading foreign keys; restricting dependencies fail without pre-deleting financial rows, preventing partial data loss.
- Profile and notification parent routes render their own screen only at the exact parent URL and render Outlet for descendants; this prevents nested settings and tools from being hidden by the parent form.
- Receipt expenses remain a separate owner-scoped register with explicit review before saving and CSV export; never merge them into profit or fiscal totals automatically, preventing duplicate expenses.
- Social photos use authenticated Storage downloads and revocable browser-local object URLs, never signed bearer links, so each new download checks current access.
- Device registration uses the caller's RLS client; a globally unique token cannot be reassigned from another account through an administrative upsert.
- Financial workspace tables require both row ownership and a valid Premium subscription or trial through restrictive policies, matching the existing screen gate without deleting expired accounts' records.
- Escape imported text before interpolating it into printable HTML; report data must never become executable markup.
- Scheduled hooks accept only the managed cron authenticator; the legacy database token was deleted and must not return.
- Feed expiry cleanup uses the managed cron authenticator, bounded batches and Storage API deletion before cascading post deletion; failed photo removals keep the post for retry instead of orphaning files.
- Monthly share artwork is generated in browser handlers/effects from existing summary and success-rate helpers, with profit hidden by default and native file sharing plus a download fallback; this avoids new financial calculations and accidental income disclosure.
- Feed achievements are private presentation derived from the hydrated owner's worked-day records and existing delivery success helper; never expose financial records to other participants or persist client-awarded rewards.
- Weekly ranking is opt-in per user (`ranking_participantes`) and read only via `get_weekly_ranking`, which returns first name, package count and delivery rate; never expose money or other financial fields to other participants.
- Radar da Estrada alerts are read only via `get_radar_alertas` (first name, counts, own vote); a trigger fixes 3h expiry and rate limits, so clients cannot extend alerts or expose author IDs.
- Profile and MEI assistant share the owner-scoped MEI editor; profile-only saves never write monthly DAS, preventing duplicated company data or overwriting tax records.
- Route check-in stores only ~1 km rounded coordinates via `fazer_checkin` and is read only through `get_radar_parceiros` (first name, photo, bairro, rounded km, 8-way direction); never expose coordinates, to protect drivers' cargo.
- Android native tooling uses Capacitor 9 with Node 24+; keep core, CLI, Android and plugins on compatible majors and test debug/release generation after upgrades, since native packages do not change the web runtime.
- Feed suspension is enforced with restrictive read policies for posts, comments, likes and feed photos, and an insert policy for likes; keep existing access rules intact. Test these policies against isolated PostgreSQL via PGlite, never real user suspensions.

- The Conheça page presentation lives in `src/components/ConhecaPage.tsx`; its route owns metadata and referral validation, separating presentation changes from route compilation.
