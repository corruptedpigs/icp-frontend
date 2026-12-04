# Pioneers Pre-registration (Zealy) — Implementation Plan

## Overview

Add a pre-registration section to the homepage that sends people to a **Zealy community** where they register and complete quests (follow on X, join Discord/Telegram, comment, share). Zealy handles identity (X, Discord, email, wallet), quest verification and the leaderboard, so we need no backend or form of our own in Phase 1.

The list is branded **THE PIONEERS** (from *Animal Farm*: the ones who start the movement). Not "Newsletter" (too small) nor "Airdrop" (promises tokens we have not defined).

### Naming decision

| Item | EN | PT |
|---|---|---|
| List name | THE PIONEERS | OS PIONEIROS |
| Section title | BE PART OF THE BEGINNING. | FAZ PARTE DO COMEÇO. |
| Button | BECOME A PIONEER | TORNA-TE PIONEIRO |
| Tagline | QUESTION. PARTICIPATE. ACT. | QUESTIONA. PARTICIPA. AGE. |
| Subtitle | Join from day one. Discover the project, take part in challenges and follow the next opportunities. | Entra desde o primeiro dia. Descobre o projeto, participa nos desafios e acompanha as próximas oportunidades. |
| Chips | EARLY ACCESS · COMMUNITY · REWARDS | ACESSO ANTECIPADO · COMUNIDADE · RECOMPENSAS |
| Helper text | Pre-registration via Zealy: complete quests, climb the ranking. | Pré-registo via Zealy: completa missões e sobe no ranking. |
| Page/meta title | CPigs Pioneers — Early Access | CPigs Pioneiros — Acesso Antecipado |

Alternatives in reserve: *Join the Movement*, *Pioneer List*, *Genesis Access*, *Whitelist*, *Pré-registo CPigs*. Quest naming can follow the book (e.g. "Spread the Seven Commandments" = share a post, "Join the Rebellion" = join Discord).

### Three tracks (communicated in copy)

1. **Early Access** — registering as a Pioneer.
2. **Rewards / Airdrop** — XP/ranking on Zealy; conditions announced later, no token promises now.
3. **News** — follow channels; email updates (see Phase 2).

## Why Zealy

- Familiar to Web3 users; X/Discord/Telegram quests with automatic verification; leaderboard and XP drive the viral loop.
- No backend work, no API key handling, static export untouched.
- Trade-offs: data lives on Zealy (we own the community, not a mailing list), farmers/bots inflate counts, and email export / API / webhooks may require a paid plan. **Verify before committing**: which plan allows exporting emails/wallets, webhooks, and custom branding.

## Phases

- **Phase 1 (this plan):** homepage section + CTA to the Zealy community, PT/EN copy, navbar anchor, optional dedicated `/pioneers` landing page for sharing.
- **Phase 2 (needed, since Zealy CRM is Plus-only at 359/month):** own email capture for a real newsletter (Brevo list, via a Rails endpoint or a Brevo hosted form). Needed if Zealy data export is limited, since quest platforms are not a mailing list. Plan: Option A (Brevo hosted form embedded or linked from the section) is the cheapest start; Option B (Rails endpoint to Brevo) later if we want wallet + consent stored. Zealy stays as the quest/virality layer; the section shows two steps: 1) leave your email, 2) complete quests on Zealy.

## Page / component structure

```
ui/components/homepage/PioneersSection.jsx   # "use client" section (.jsx per convention), id="pioneiros"
app/page.js                                  # insert <PioneersSection />
translations/en.json, translations/pt.json   # new "pioneers" namespace + nav.pioneers
ui/components/homepage/NewNavbar.jsx         # link to #pioneiros (desktop ~line 62 + mobile ~line 100 pattern)
.env.development / .env.production           # NEXT_PUBLIC_ZEALY_URL=https://zealy.io/cw/cpigssatiresquad/questboard (same value as constant fallback)
```

Optional: `app/pioneers/page.js` (server, metadata) + `PioneersPageClient.js` (same section inside `NewNavbar`) for a shareable URL; mirror the Charities page structure.

Reuse:
- Section shell from `EnterSection.jsx:15-78` (`grain border-t border-border/60 py-20 lg:py-28`, `max-w-5xl`, `useTranslations` with `ready` guard).
- Gold CTA classes from `EnterSection.jsx:64-72` (`bg-accent`, `--shadow-gold`), `lucide-react` icon (e.g. `ExternalLink`), `font-display`, `font-heading`, `text-glow-pink`, `glass-card`.
- External link rule from `docs/conventions.md`: use `<a target="_blank" rel="noopener noreferrer">`, not `router.push`.

## Section content

- Eyebrow chips (Early Access · Community · Rewards), `h2` "BE PART OF THE BEGINNING.", tagline, subtitle.
- Three small cards: *Join* (register on Zealy), *Complete quests* (X, Discord, Telegram), *Earn rewards* (XP, ranking, conditions TBA).
- Primary CTA "BECOME A PIONEER" → Zealy URL, opens in a new tab.
- Optional: connect-wallet hint is skipped; Zealy asks for the wallet itself.
- Small print: rewards conditions announced later; link to privacy note (Zealy processes the data).

## Compliance

- Disclose that registration happens on Zealy (third party) and link to its terms/privacy.
- No airdrop/token promise in copy; "rewards" with conditions announced later.
- If Phase 2 email capture is added: explicit consent, double opt-in, unsubscribe, privacy policy.

## Implementation order

1. Write this doc to `docs/prompts/`.
2. Zealy community exists (`cpigssatiresquad`); still to create the quests, branding and rewards wording.
3. Add `pioneers` translations EN/PT.
4. Build `PioneersSection.jsx`, insert in `app/page.js`, add navbar link.
5. Optional `/pioneers` page and share metadata.
6. Test, build, deploy (`npm run build` then `dfx deploy --ic`, see `docs/deployment.md`).

## Open questions

1. ~~Zealy plan~~ **Answered**: free plan. Still to verify in the Zealy dashboard: what data (emails, wallets, X handles) can be exported, whether webhooks/API exist, and limits on quests/members/branding. Per the team: the Zealy CRM is only on the Plus plan (359/month), so we will not rely on Zealy for collecting contacts. Phase 2 (own email list) is therefore needed.
2. ~~Zealy community slug / URL~~ **Answered**: community created, `https://zealy.io/cw/cpigssatiresquad/questboard` (quests still to be created).
3. ~~Channels~~ **Answered**: Discord `https://discord.gg/mX4hDzyYPT` and Telegram `https://t.me/cpigsgame` are connected in Zealy; X is `https://x.com/corruptedpigs`.
4. ~~Placement~~ **Answered**: no preference, default to after `BurnSection`, before `MediaSection`; navbar link is optional.
5. Do we need our own email list (Phase 2) from day one?
6. Feature-flag the section until the Zealy community is ready? (`docs/feature-flags.md`)

## Verification

- `npm run dev`: section renders in EN and PT, language toggle swaps copy, mobile layout OK, CTA opens the Zealy URL in a new tab.
- Navbar link scrolls to `#pioneiros` on desktop and mobile.
- `npm run build` succeeds; `out/index.html` contains the section (and `out/pioneers.html` if the page is added).
- Jest: simple render test for the section in `__tests__/`.

## TODO Checklist

- [ ] Confirm Zealy plan/export limits
- [x] Create Zealy community
- [ ] Create Zealy quests
- [ ] Translations EN/PT
- [ ] PioneersSection + homepage integration
- [ ] Navbar link
- [ ] Optional `/pioneers` page
- [ ] Tests + build check
- [ ] Phase 2: email list (Brevo), required
