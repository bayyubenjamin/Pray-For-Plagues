# Pray For Plagues

Utility site for the Pray For Plagues NFT on Robinhood Chain.

Production: [https://prayforplagues.xyz](https://prayforplagues.xyz)

OpenSea is only the future secondary market. This repository is the product: identity, allowlist, points, referrals, Vault briefing, and (later) mint / Lab mutation / `$PLAGUES`.

## Product rules

Waitlist phase (CONTAGION):

1. User connects **X** (OAuth 2.0 PKCE).
2. User pastes an EVM **wallet** (`0x` + 40 hex). Extension connect is optional.
3. User pastes **email** and joins.
4. Backend enforces **1 X = 1 wallet = 1 email**.
5. After join, that X account may only use the pasted wallet.

Rank maps to a mint class (not a guaranteed rarity):

- Rank 1–50 → **Patient Zero** (first extraction)
- Rank 51–250 → **Quarantine** (GTD)
- Rank 251+ → **Public** (FCFS)
- Not on list → **Unlisted**

`$PLAGUES` claim stays sealed until after mint. Lab CTA opens a waitlist modal instead of minting.

## Outbreak protocol

| Phase | Code | Status |
| --- | --- | --- |
| 0 | CONTAGION | Live waitlist |
| 1 | ISOLATION | Snapshot |
| 2 | OUTBREAK | Mint 2,000 vials |
| 3 | MUTATION | Lab upgrade |
| 4 | CURE | `$PLAGUES` claim |
| 5 | PANDEMIC | Per-vial vault |

## Stack

| Layer | Choice |
| --- | --- |
| App | Next.js App Router, React 19, Tailwind |
| Wallet | wagmi + viem, Robinhood Chain `4663` |
| Auth social | X OAuth 2.0 (`/api/x/start`, `/api/x/callback`) |
| Data | Nhost / Hasura GraphQL + admin secret on server routes |
| Hosting | Vercel → custom domain `prayforplagues.xyz` |

Visual language (green glow, Bangers, lab chrome) must stay intact when editing UI.

## Routes

| Path | Role |
| --- | --- |
| `/` | Hero + outbreak protocol + strain preview. |
| `/vault` | Redirects to `/inventory`. |
| `/inventory` | Held vials (on-chain ownership check not live yet — count is 0 until mint + chain read). |
| `/task` | Hub: points HUD, mint class, Connect X, waitlist, referral, leaderboard. |
| `/profile` | Identity + mint class. |
| `/upgrade` | Lab mutation locked (phase 3). |
| `/leaderboard` | Redirects to `/task#board`. |
| `/waitlist` | Legacy route; redirects to `/profile`. |

## API

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/x/start` | GET | Begin X OAuth. |
| `/api/x/callback` | GET | Exchange code, read `/2/users/me`, store `x_user_id`, issue the signed session cookie, return to `/task?x=connected&handle=`. |
| `/api/waitlist` | POST | Validate + insert allowlist row. Records `referred_by`; the referral award is NOT paid here (see Referral). |
| `/api/waitlist` | GET | `?x=&wallet=&email=` — returns the matching row only (no taken/oracle flags). |
| `/api/rank` | GET | Leaderboard by `waitlist.points` + totals (`totalMembers`, `totalPoints`). |
| `/api/rank` | POST | Read-only: returns the caller's current server points + rank. Never accepts points from the client. |
| `/api/profile` | GET | Profile + waitlist row + wallet mismatch + join date. Email/wallet require the signed X session. |
| `/api/profile` | POST | Link connected wallet to an X identity. Never accepts points. Requires the signed X session. |
| `/api/social` | POST | Store claimed social task ids (self-reported, not X-verified). Credits only NEW ids and pays the referral award when the invitee reaches 4 tasks. Requires the signed X session. |
| `/api/history` | GET | `?x=` point ledger events (JOIN / SOCIAL / REFERRAL) + unitemized earlier points. Requires the signed X session. |
| `/api/stats` | GET | `?x=` points, rank, task progress, referral counts, join date, waitlist totals. |
| `/api/tasks` | GET | Active tasks (from Nhost `tasks`, fallback to built-in list). |

Waitlist POST rejects when Nhost is not configured (`503`). Duplicates return `409`.

## Referral

Share link:

```
https://prayforplagues.xyz/task?ref={x_handle}
```

`?ref=` is stored in `localStorage` and auto-fills **REF CODE**. If the visitor arrived via that link, the field is **read-only**.

On a valid first-time waitlist insert:

- Invitee must be a new X + wallet + email.
- Referrer handle must already exist on `waitlist`.
- Self-referral is rejected.
- The referral is recorded (`referred_by`) but NOT paid yet. The referrer
  receives **+200** points exactly once, when the invitee finishes 4 social
  tasks (validated server-side in `POST /api/social`, guarded by
  `waitlist.referral_awarded`).

## Points (current)

| Task | Points |
| --- | --- |
| Join waitlist | 150 |
| Social tasks (follow 50, like 25, repost 25, comment 25) | 125 max |
| Valid referral (inviter, when invitee finishes 4 social tasks) | 200 |

Connect wallet / switch Robinhood / connect X are progress steps, not point
awards (they used to carry points locally while the server never credited
them — local and server points never agreed). Task progress is stored in
`localStorage` (`pfp-player`) for the local HUD. Every server point change
is written to the `point_events` ledger and shown on Task as POINTS HISTORY.
The server is the only authority for waitlist points: `POST /api/rank`
returns the stored total and ignores any client-sent points, and
`POST /api/profile` cannot change points. Rank is computed from
`waitlist.points` descending.

## Points security

- Point values live in one place: `lib/points.ts` (`TASKS`). Server routes
  import from there; no second copy of the numbers in any API route.
- `POST /api/rank` is read-only (returns server points + rank). The old
  client-controlled `_set: { points }` sync is removed.
- `POST /api/social` credits only NEW social task ids (delta vs the stored
  array) and pays the referral award when the invitee reaches 4 stored
  social tasks. Referral bonus is 200 points (`REFERRAL_POINTS`).
- The X callback issues a signed session cookie (`pfp_x_session`, HMAC with
  `SESSION_SECRET`). Join, social, and profile writes — and the PII read on
  profile GET — require the cookie's handle to match the request, so no one
  can join, write, or read as someone else's handle. Without the secret
  configured, routes fall back to the legacy unverified behaviour.
- Join only accepts the 4 known social task ids (whitelisted) — a hand-made
  join request can no longer claim points for connect_x / robinhood_chain /
  connect_wallet / waitlist.
- Social tasks are **self-reported** (open link + 10 s timer) and are not
  proof of a follow/like/repost — X verification is not implemented yet.
  Points from them are participation points, not verified actions.
- RLS on `waitlist` / `profiles` denies direct access (`using (false)`).
  All access goes through the Next.js API routes with the admin secret.

## Lab (on-chain upgrade, prepared)

The Lab raises a held vial's RARITY — its three stats (purity, stability,
potency), one level at a time, inside its own tier. The tier never
changes: it is fixed at mint by the token id range. A Common stays Common,
but it can become the rarest Common — that is what OpenSea's rarity
ranking reads. The model lives in `lib/upgrade-path.ts` (one level = +5,
capped at 100, max 5 levels per stat; rarity score = the sum of the three
stats); costs are null (shown as TBA) until the Lab contract sets them —
the UI never invents a number.

The vial picture follows the stats: the image is the rarity base plus
three overlays (murk, cracks, glow — see `lib/vial-layers.ts` and
`assets/nft/layers/LAYERS.md`), composited live on a canvas by
`components/VialPreview.tsx`, so the preview shows what the vial becomes
after the upgrade. Tap any vial in the gallery and it appears at the top
with its rarity. Ownership is read on-chain: owned token ids map to
rarities through the fixed token ranges (`lib/protocol.ts` min/max), so a
vial the wallet does not hold shows YOU DON'T HAVE THIS VIAL. There is no
manual token-id input — selection is always by tapping a vial.

Both actions are real wagmi writes (`useWriteContract` +
`useWaitForTransactionReceipt`, hash linked to Blockscout) — but they are
gated on the contracts existing:

- `NEXT_PUBLIC_LAB_CONTRACT` — the Lab operator (`upgrade(uint256,
  uint8)` — stat 0 = purity, 1 = stability, 2 = potency,
  `extract(uint256)`). While unset, both buttons are sealed.
- `NEXT_PUBLIC_PLAGUES_TOKEN` — the $PLAGUES ERC-20, balance read only.
- `NEXT_PUBLIC_VIAL_CONTRACT` — the vial ERC-721; the selector reads owned
  token ids via `tokenOfOwnerByIndex` (empty list if the collection is not
  enumerable — ownership then shows from the contract read, never guessed).

The ABI in `lib/lab-contracts.ts` is a prepared draft: function names and
argument order MUST match the deployed Lab contract, or the calls revert.

## Performance & readability

- Background videos: two `<video>` elements (desktop / mobile) with the
  same responsive classes, but NO `autoPlay` attribute — the effect in
  `components/BackgroundEffects.tsx` plays only the visible one via
  `matchMedia('(min-width: 768px)')`. `autoPlay` would make the browser
  fetch both videos on every page (~584 KB wasted on mobile). The visible
  behaviour is identical: the right video plays on mount, on visibility
  change, and on breakpoint flip.
- Lab layer overlays served to the browser (`public/images/vials/layers/`)
  are 640x960, not 1280x1920 — the preview canvas draws at 320x480, so the
  smaller files are visually identical (verified: 0.37 mean abs diff).
  The source set in `assets/nft/layers/` stays 1280x1920 for the NFT
  pipeline.
- Text scale: labels 11px, reading text (paragraphs, descriptions, hints)
  13px with looser tracking (`tracking-wide`) and `text-zinc-200`; micro
  captions 10px. The green lab look (Bangers + Share Tech Mono) is
  unchanged — only sizes, tracking, and contrast moved.
- Text contrast floor: body and label text is `text-zinc-200`, dimmer
  text is `text-zinc-300`, decoration only is `text-zinc-400`.
  `text-zinc-500` and `text-white/70` must not be used for text the user
  has to read. Panel titles and section subtitles are `text-white/85`.
  Hierarchy comes from size, weight, and green/white vs grey — never
  from making the grey dimmer.
- Background music (`public/audio/music.mp3`, 2.9 MB) is `preload="none"`
  and only downloads when the user presses play.
- WalletConnect is lazy: `lib/config.ts` creates only the injected
  connector up front. `lib/walletconnect.ts` dynamically imports
  `wagmi/connectors` when the user taps the QR button, so the
  WalletConnect provider chunks (~700 KB raw) stay out of the first
  load. The connector is created with the same options the eager config
  used (projectId only) — pairing behaviour is unchanged, but the QR
  path must be re-tested on a real phone after any change here, because
  the sandbox cannot reach the WalletConnect relay.

## Icons

- One icon language site-wide: outline icons on a 24x24 grid, 1.5px
  stroke, green — the same language as the bottom-nav SVGs.
  `components/PfpIcon.tsx` is the only place that styles them: `PfpIcon`
  (a bordered, glowing chip for section/step/phase marks) and
  `PfpIconInline` (bare icon inside text rows and buttons).
- Icons come from `lucide-react` (already a dependency, tree-shaken — only
  imported icons ship). Curated per spot for the plague/lab theme:
  Biohazard, FlaskConical, Syringe, Dna, Droplet, Shield, Zap, Coins,
  Trophy, Crown, Users, Share2, Link2, Wallet, Mail, AtSign, CalendarDays,
  History, Package, Lock, Clock, Eye, Heart, Repeat2, MessageCircle,
  ArrowUpCircle, QrCode. `PanelCard` takes an optional `icon` prop.
- Do not add emoji icons or a second icon library. If a spot needs an
  icon that lucide does not have, draw one inline SVG in the same
  24x24 / 1.5px style instead of importing another set.

## Copy

- Short, dense, one idea per line. Say it once — never repeat the same
  fact in a description, a hint, and a button on the same screen.
- Numbers that already appear in a stat card are not repeated in the
  text below it. A "TBA" cost is just "TBA" — the sealed state is
  already explained by the button.
- Avoid nested boxes: one panel, one border. A table inside a panel
  uses divider lines only, no second outer border.

## Restyle

- Colors and fonts match the "Animasi Buka Pack" example page exactly.
  Backgrounds were NOT changed (page bg, panel/card backgrounds, hero
  video, `bg-*` utilities) and no pack-opening feature was added.
- Fonts (via `next/font/google`, self-hosted at build time, in
  `app/layout.tsx`): headings `Anton` 400 UPPERCASE (`font-display`,
  fallback Archivo, sans-serif); body `Archivo` 400–800 (`font-sans`,
  fallback system-ui, -apple-system, Segoe UI, sans-serif); labels
  `ui-monospace, SF Mono, Menlo, Consolas, monospace` (`font-mono`).
  The old Plague/Bangers/Share Tech Mono stacks are gone; the local
  files `app/fonts/plague.otf` and `app/fonts/bangers-digits.woff2`
  are left in place, unused — do not delete binaries via the API.
- Text tokens (`tailwind.config.ts`): ink `#ecf4ec` (headings + main
  body), muted `#97ab9c` (secondary), faint `#5f7263` (faint labels).
  Green accent/glow: toxic `#5ce848`. Buttons: bg toxic, text
  `#06130a` (`text-toxic-ink`); disabled bg `#33502c`, text `#a9c4a4`.
- Rarity colors: Common `#5ce848`, Rare `#38b6ff`, Epic `#b45cff`,
  Legendary `#ffc63a`, Mythic `#ff3b30` — in `lib/protocol.ts`
  (`RaritySpec.color`), `lib/vial-layers.ts` (`RARITY_GLOW_COLORS`),
  `assets/nft/scripts/composite-vial.py` (`RARITY_COLORS`), and the
  `rarity.*` Tailwind colors used by the rarity badges.

## Repository map

```
app/
  page.tsx                 Home + protocol + strain preview
  vault/page.tsx           Redirect → /inventory
  inventory/page.tsx       Held vials (on-chain ownership check)
  task/page.tsx            Tasks + referral + points + history + leaderboard
  profile/page.tsx         Lab ID + account + OpenSea window
  upgrade/page.tsx         Lab: Extract + Upgrade operations
  api/waitlist/route.ts    Allowlist + uniqueness + referral record
  api/rank/route.ts        Leaderboard + totals + read-only points lookup
  api/profile/route.ts     Profile read + wallet linking (no points)
  api/social/route.ts      Social credit (delta) + referral award at 4 tasks
  api/stats/route.ts       Points / rank / referral stats / totals
  api/history/route.ts     Point ledger events for one member
  api/tasks/route.ts       Task list only
  api/x/start|callback     X OAuth + signed session cookie
components/
  Navbar.tsx               HOME / VAULT / LAB / TASK / PROFILE
  ProtocolRoadmap.tsx      Phase cards
  MintClassCard.tsx        Rank → class
  WaitlistForm.tsx         X → wallet → email → ref
  EnterLabButton.tsx       Modal trigger
  LabGateModal.tsx         Waitlist vs already-joined card
  AntidoteCard.tsx         Strain briefing cards
  VialPreview.tsx          Layered vial image (canvas composite)
lib/
  protocol.ts              Phases, rarities, mint class
  config.ts                Robinhood chain
  points.ts                Local tasks + single source of point values
  social.ts                Social actions (points derived from points.ts)
  referral.ts              ref capture / lock (+200)
  session.ts               Signed X session cookie (HMAC)
  board.ts                 Shared leaderboard load + totals
  point-events.ts          Point ledger (record / list)
  vial-contract.ts         Vial contract + on-chain balanceOf + token ids
  lab-contracts.ts         Lab + $PLAGUES contracts, draft ABI, guards
  upgrade-path.ts          Per-stat rarity upgrade model + token-id to rarity mapping
  vial-layers.ts           Layer overlays + opacity curves for the vial image
  useOwnedVials.ts         Owned-vial hook for Inventory / Lab
  nhost.ts                 Public GraphQL URL
  nhost-server.ts          Admin-secret fetch
nhost/schema.sql           Tables + unique constraints + deny-direct RLS
nhost/social_tasks.sql     social_tasks column
nhost/tasks.sql            tasks table (social task catalog)
nhost/profiles.sql         profiles mirror + deny-direct RLS
```

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Environment

```
NEXT_PUBLIC_APP_URL=https://prayforplagues.xyz
NEXT_PUBLIC_NHOST_SUBDOMAIN=
NEXT_PUBLIC_NHOST_REGION=
NHOST_ADMIN_SECRET=          # or HASURA_GRAPHQL_ADMIN_SECRET
X_CLIENT_ID=
X_CLIENT_SECRET=
X_REDIRECT_URI=https://prayforplagues.xyz/api/x/callback
```

`NHOST_ADMIN_SECRET` is server-only. Nhost dashboard stores the same value as `HASURA_GRAPHQL_ADMIN_SECRET` (write-only; set a new value if you cannot view the old one).

## Nhost

1. Create a project at [app.nhost.io](https://app.nhost.io).
2. Run `nhost/schema.sql`, then `nhost/social_tasks.sql`, `nhost/tasks.sql`,
   and `nhost/profiles.sql` in Database → SQL.
3. If `waitlist` already existed, also run:

```sql
alter table public.waitlist add column if not exists points integer not null default 0;
alter table public.waitlist add column if not exists referred_by text;
alter table public.waitlist add column if not exists social_tasks text[] not null default '{}';
alter table public.waitlist add constraint waitlist_wallet_key unique (wallet);
alter table public.waitlist add constraint waitlist_x_handle_key unique (x_handle);
alter table public.waitlist add constraint waitlist_email_key unique (email);
```

4. Hasura → track `waitlist` and reload metadata so `points` / `referred_by` exist in GraphQL.
5. Do **not** use Postgres roles `anon` / `authenticated` in RLS `TO` clauses (those are Hasura roles). Policies in `schema.sql` apply to `PUBLIC`.

## X Developer App

1. [developer.x.com](https://developer.x.com) → project + app.
2. User authentication on. Type: Web App.
3. Callback exactly: `https://prayforplagues.xyz/api/x/callback`
4. Website: `https://prayforplagues.xyz`
5. Read scopes: `tweet.read users.read offline.access`
6. Put Client ID / Secret in Vercel env and redeploy.

## Wallet / chain

Robinhood Chain id `4663`, RPC `https://rpc.mainnet.chain.robinhood.com` (`lib/config.ts`). Waitlist does not require a live connection; the pasted address is the source of truth.

## What is intentionally unfinished

- NFT contract, mint, allowlist-on-chain
- `$PLAGUES` token and Lab upgrade transactions
- Vault ownership from chain
- Verified social tasks beyond Connect X (follow/tweet need write scopes + proof)

## Working agreement

- Do not restyle the cyber-lab look unless asked.
- Do not treat OpenSea as the product backend.
- Unique constraints live in Postgres; UI checks are only UX.
- Never commit secrets. Admin secret and X client secret stay in Vercel / `.env.local`.
