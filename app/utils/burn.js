// Pure helpers for the /burn page. See docs/BURN_PLAN.md.

// Burn Power each remaining card gains per burn. PENDING: confirm with the
// contract author; the deployed `burn` does not apply it on-chain yet.
export const BURN_POWER_BONUS = 1;

// Strength needs 3 cards on the table.
export const STRENGTH_MIN_CARDS = 3;

const PENDING_KEY = 'cpigs-pending-burn-charities';

export const cardKey = (card) => String(card?.tokenId ?? card?.id ?? card?.image ?? '');

/** Cards that can be burned on-chain: they need a token id. Weakest first. */
export function burnableCards(cards = []) {
  return cards
    .filter((c) => c && c.tokenId !== null && c.tokenId !== undefined && c.tokenId !== '')
    .slice()
    .sort((a, b) => (a.burnPower ?? Infinity) - (b.burnPower ?? Infinity));
}

/**
 * What burning `selectedKey` does to the rest of the hand.
 * @returns {{ remainingCount, powerBefore, powerAfter, totalGain, lastCard, belowStrengthMin }}
 */
export function previewBurn(cards = [], selectedKey, bonus = BURN_POWER_BONUS) {
  const remaining = cards.filter((c) => cardKey(c) !== String(selectedKey));
  const powerBefore = remaining.reduce((sum, c) => sum + (c.burnPower ?? 0), 0);
  const totalGain = remaining.length * bonus;
  return {
    remainingCount: remaining.length,
    powerBefore,
    powerAfter: powerBefore + totalGain,
    totalGain,
    lastCard: remaining.length === 0,
    belowStrengthMin: remaining.length < STRENGTH_MIN_CARDS,
  };
}

/** Short, user-facing reason for a failed burn. Returns a translation key suffix or a raw message. */
export function burnErrorKey(err) {
  const msg = String(err?.shortMessage || err?.reason || err?.message || '');
  if (err?.code === 'ACTION_REJECTED' || err?.code === 4001 || /user rejected|denied/i.test(msg)) return { key: 'rejected' };
  if (/only the owner can burn|no longer in your wallet/i.test(msg)) return { key: 'notOwner' };
  if (/insufficient funds/i.test(msg)) return { key: 'gas' };
  return { key: 'generic', detail: msg };
}

/**
 * Remembers which association a burn was for until the backend can record it.
 * PENDING: replace with POST /api/v1/burns once the donation flow is decided.
 */
export function savePendingBurnCharity(txHash, { tokenId, charityId, account }) {
  if (typeof window === 'undefined' || !txHash) return;
  try {
    const all = JSON.parse(localStorage.getItem(PENDING_KEY) || '{}');
    all[txHash] = { tokenId: String(tokenId), charityId, account, savedAt: new Date().toISOString() };
    localStorage.setItem(PENDING_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}

export function readPendingBurnCharities() {
  if (typeof window === 'undefined') return {};
  try {
    return JSON.parse(localStorage.getItem(PENDING_KEY) || '{}');
  } catch {
    return {};
  }
}

/** Only same-site paths are allowed as a return target. */
export function safeReturnPath(value) {
  return typeof value === 'string' && /^\/(?!\/)[\w\-/]*$/.test(value) ? value : null;
}

/** Fills `{name}` placeholders in a translated string. */
export function interpolate(template, vars = {}) {
  return String(template ?? '').replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}
