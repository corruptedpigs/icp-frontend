# Burn Page: Implementation Plan

Status: **phase 1 built (behind the `burn` flag), waiting on the contract author for the open decisions.** Decisions to make are marked **DECIDE**.

## Progress (2026-12-22)

Done:
- `/burn` page (`app/burn/`) and components in `app/components/burn/`: explainer, card picker (weakest first), association picker, confirm modal with a "permanent" checkbox, transaction states, success screen.
- `WalletContext`: `burnNft`, `burnedCount`, `refreshBurnedCount`. `useWalletNFTs` has `refresh()`.
- `app/utils/burn.js`: preview maths (`BURN_POWER_BONUS = 1`), error mapping, pending-charity storage, safe `?return=` paths.
- Strength gate: `canPlayStrength({ account, burnedCount })`. It's switched off with `REQUIRE_BURN_FOR_STRENGTH = false` until `/burn` is public.
- `/games` link "Burn a card" (only when the flag is unlocked).
- EN/PT copy under `burnPage.*`. Tests: `__tests__/burn-utils.test.js`, `__tests__/burn-page.test.jsx`.

Placeholders until Carlos answers:
- The +1 power is only shown as a preview and a note. Card values are the on-chain `burn power` trait.
- The association is saved in `localStorage` only. There's no backend call yet.

Changed from the plan: there's no burn link inside Strength card selection. That screen only exists during a live match, and leaving it would drop the game session. The entry point is `/games`.

Not done yet: backend `POST /api/v1/burns` + indexer, the homepage CTA, effective power in matchmaking, the rules doc update, and turning on the Strength burn requirement.

## Goal

A page where a connected player sees all the Corrupted Pigs cards they own, picks one, and burns it on-chain. Before they confirm, the page explains why they'd want to burn a card:

1. **Support a cause.** The burn funds one of the associations on `/charities`. This is the purpose of the project.
2. **Strategy.** Each burn gives **+1 Burn Power to every other card the player owns**. Giving up one card makes the rest of the hand stronger for Strength matches.

Burning also unlocks Strength mode, which requires at least one burned card (`docs/GAME_RULES.md`, `app/utils/gameAvailability.js` TODO).

## What the deployed contract actually does

The contract is `CPigs` (ERC-721) at `0xc03B2ed81Cfce282D5cd921D429262f7cca3651f` on Polygon. Its verified source (Sourcify, `contracts/7000-porcos.sol`) was checked on 2026-12-22:

```solidity
function burn(uint256 tokenId) external {
    address owner = ownerOf(tokenId);
    require(owner == msg.sender, "Only the owner can burn");
    _burnedBy[owner] += 1;
    delete _sinByToken[tokenId];
    delete _incrementedBurnPower[tokenId];
    _burn(tokenId);
    emit TokenBurned(tokenId, owner, msg.sender);
}
function burnedCount(address account) external view returns (uint256);
function getBurnPower(uint256 tokenId) external view returns (uint256); // base(sin) + _incrementedBurnPower[id]
event TokenBurned(uint256 indexed tokenId, address indexed owner, address indexed caller);
```

What this means for the two promises:

| Promise | On-chain today? | Gap |
|---|---|---|
| Card is destroyed, burn is counted | ✅ `burn` + `burnedCount` | None |
| Burn unlocks Strength | ✅ we can read `burnedCount(account) >= 1` | Only frontend wiring |
| Burn funds a chosen association | ❌ `burn` takes no charity, moves no tokens | Needs an off-chain record plus a payout process, or a contract change |
| +1 Burn Power on every other owned card | ❌ `burn` touches only the burned token. `getBurnPower` doesn't read `_burnedBy`. The only writer of `_incrementedBurnPower` is `gameResult` (+2, one card, `onlyGame`) | Needs a contract change or an off-chain power rule |

Also note that the game rules doc and the Replit prototype say "two other cards have their Burn Power **doubled**". The rule we're using now is "+1 to every other card". **DECIDE:** confirm "+1 to every other card" and update `docs/GAME_RULES.md`.

### Options for the +1 Burn Power

- **A. Count it in `getBurnPower` (recommended if the contract can be upgraded or redeployed).** Use `getBurnPower(id) = base + incremented[id] + _burnedBy[ownerOf(id)]`. It's cheap, needs no loops, and applies to every card the owner holds, including cards they get later. Side effect: power follows the owner, so a card that changes hands takes on the new owner's burn count. **DECIDE** whether that's acceptable.
- **B. Off-chain effective power.** Leave the contract alone. The backend and frontend compute `effectivePower = getBurnPower(id) + burnedCount(owner)` everywhere power is used (matchmaking tiers, round resolution, card display). This needs no contract work, but the on-chain trait and the game value will differ, so the UI has to show both clearly.
- **C. Loop increments in `burn`.** Add `+1` to `_incrementedBurnPower` for each owned token. This needs ERC721Enumerable, gas grows with the size of the hand, and it can fail for large holders. Not recommended.

Until A ships, use B. The page then shows the boost as "game Burn Power".

### Options for the donation

`burn` sends no money, so the association has to be recorded next to the transaction:

- **A. Off-chain record (recommended to start).** After the burn transaction confirms, the frontend posts `{ tx_hash, token_id, charity_id }` to the Rails backend. The backend checks the `TokenBurned` event in that transaction (owner == the SIWE wallet, not already recorded), stores it, and the treasury pays the association from the Social reserve (`/coink-console`) in batches. `/charities` then links each payout transaction. **DECIDE:** how much $COINK one burn is worth (flat amount, or tied to the card's Burn Power) and how often payouts happen.
- **B. Contract change.** A new function such as `burnFor(tokenId, charityId)` emits the charity on-chain and optionally transfers $COINK from a donation reserve. This is fully verifiable, but needs a contract upgrade or redeploy and an on-chain charity registry.

If the user closes the tab before the POST, the burn exists but has no charity. The backend should also index `TokenBurned` events and show burns with no association. The frontend can retry from `localStorage` (`pendingBurnCharity[txHash]`).

## Where the page lives

- New route **`/burn`**, using the two-file pattern: `app/burn/page.js` (metadata + Suspense) and `app/burn/BurnPageClient.js`.
- Entry points:
  1. **`/games`:** a "Burn a card" card or button next to the game cards. While `burnedCount == 0`, the Strength card shows "Burn 1 card to unlock" and links to `/burn`.
  2. **Strength card selection:** a "Burn a card" link that opens `/burn?return=/games/strength`. After a successful burn, the player goes back with their refreshed, stronger hand.
  3. Homepage `BurnSection`: change the demo "Burn & Send" call to action to link to `/burn` once it's live.
- Hide it behind a feature flag `burn` (`?burn=berardo`, `burn_unlocked`), following `/mint` and `/swap`, until it has been tested on mainnet.

## Page flow

```
[Why burn?]  →  [Pick a card]  →  [Pick an association]  →  [Review]  →  [Sign burn tx]  →  [Record charity]  →  [Done]
```

1. **Why burn? (hero, always visible).** Two side-by-side glass cards:
   - ❤️ *Help a cause*: "Each burned pig funds an association doing real good. You choose which one." Link to `/charities`.
   - 🔥 *Power up your hand*: "Each burn adds +1 Burn Power to every card you still own." Show it live: "You own N cards → burning one gives +N−1 total power to the rest."
   - A short line for both: "Most players do both."
   - A clear warning: **burning is permanent and can't be undone.**
2. **Wallet gate.** Not connected → "Connect wallet". Wrong network → "Switch to Polygon" (same states as `/mint`). Simulation mode → disabled with an explanation; there's no on-chain burn in simulation.
3. **Card grid.** Every owned card from `useWalletNFTs()`: image, name, token ID, sin, Burn Power. Single selection. Default sort is Burn Power ascending, so the weakest card is suggested first. After selection, show before and after: "Your other N−1 cards: power X → X + (N−1)".
   - The player can't burn their last card (**DECIDE**: block it, or warn only). Strength needs 3 cards, so warn when the player would drop below 3.
4. **Association picker.** Radio cards from `fetchCharities()`, reusing a compact `CharityCard`. Pre-select the `highlighted` one. Required before submitting (Option A).
5. **Review and confirm modal.** Card, association, power change, "permanent" checkbox. The button reads "Burn card #123".
6. **Transaction.** States: `idle → confirming (wallet) → pending (tx hash + Polygonscan link) → recording → success | error`. Simulate with `estimateGas`/`staticCall` before sending, and show the revert reason (for example "Only the owner can burn").
7. **Success.** Burn animation (the prototype's `isBurning` card effect is a good reference), "Thanks, you supported {charity}", the new burn count, and the refreshed hand with new power values. Buttons: "Play Strength" (or return to `?return=`), "Burn another".

## Code changes

### Wallet layer (`app/context/WalletContext.js`)
Following the conventions, write calls go through the context, not straight to ethers in components.

- Add to `NFT_ABI`: `burn(uint256)`, `burnedCount(address) view returns (uint256)`, `getBurnPower(uint256) view returns (uint256)`, `getSinName(uint256) view returns (string)`, and the `TokenBurned` event.
- Expose `burnNft(tokenId)`. It rechecks the account and chain, calls `ownerOf`, runs `staticCall`, sends, waits for 1 confirmation, and returns `{ hash, receipt }`.
- Expose `burnedCount` state plus `refreshBurnedCount()`.

### Hooks and utils
- `app/hooks/useBurnedCount.js` (or inside the context): reads `burnedCount(account)`.
- `useWalletNFTs`: add a `refresh()` (Alchemy cache can lag after a burn, so drop the burned token locally right away) and optionally read live `getBurnPower` per token instead of the metadata trait.
- `app/utils/burnPower.js`: the pure function `effectivePower(base, burnedCount)` and `previewBurn(cards, selectedId, burnedCount)` with unit tests.
- `app/utils/gameApi.js`: `recordBurn({ txHash, tokenId, charityId }, token)` → `POST /api/v1/burns` (SIWE bearer, the same flow as `useJoinGame`).
- `app/utils/gameAvailability.js`: `canPlayStrength({ account, burnedCount })` requires `burnedCount >= 1`. This closes the existing TODO.

### Components
- `app/components/BurnReasons.js`: the two-reason explainer, also usable on `/games`.
- `app/components/BurnCardPicker.js`: grid with single selection. Reuse styles from `NFTGalleryCard` / `Player1`.
- `app/components/CharityPicker.js`.
- `app/components/BurnConfirmModal.js`.

### Translations
- New `burnPage.*` keys in `translations/en.json` and `translations/pt.json`. The existing `burn.*` keys are the homepage section, so keep them separate.

### Backend (cpigs-news-bot)
- `POST /api/v1/burns`: verifies the tx receipt (`TokenBurned`, owner == authenticated wallet, contract address, not a duplicate) and stores `Burn(tx_hash, token_id, owner, charity_id, burned_at, payout_tx_hash)`.
- Event indexer (job) for `TokenBurned`, to catch burns the frontend never reported.
- With power Option B, matchmaking tier and round resolution use `getBurnPower + burnedCount(owner)`. Card verification (`Cards::Verifier`) should return the effective value.
- `/charities` can show per-association burn totals.

### Docs
- `docs/web3.md`: add the burn ABI and `burnNft`.
- `docs/GAME_RULES.md`: replace "two cards doubled" with the confirmed rule.
- `docs/feature-flags.md`: add the `burn` flag.

## Testing
- Unit: `burnPower.js` preview maths, `canPlayStrength` with `burnedCount`, and the burn state machine with a mocked context (rejected signature, revert, pending, success, record failure plus retry).
- Component: can't submit without a card plus a charity (Option A); last-card and below-3 warnings.
- Manual on mainnet with a test wallet holding cheap cards: burn one, check `TokenBurned` on Polygonscan, `burnedCount` +1, the card disappears, Strength unlocks, and the backend recorded the charity. No automated test sends a real transaction.

## Delivery order
1. Decisions: power option (A/B), donation option (A/B), $COINK per burn, rule wording, last-card policy.
2. Wallet layer + `burnedCount` + Strength gate.
3. `/burn` page (behind the flag): explainer, picker, transaction. Charity recorded locally only.
4. Backend `POST /api/v1/burns` + indexer, then wire the frontend.
5. Entry points on `/games` and in Strength, homepage CTA.
6. Effective power in matchmaking and display (Option B), or the contract upgrade (Option A).
7. Mainnet test, remove the flag.
