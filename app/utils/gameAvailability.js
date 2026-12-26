// Which game modes the /games page offers. See docs/GAME_RULES.md.

// Logic is parked: the Strength mode is being built first.
export const LOGIC_ENABLED = false;

// The manual requires at least 1 burned card to play Strength. Off until the
// /burn page is public, otherwise nobody could play. See docs/BURN_PLAN.md.
export const REQUIRE_BURN_FOR_STRENGTH = false;

/**
 * Strength is playable once a wallet is connected and, when the burn rule is
 * on, the wallet has burned at least one card (`burnedCount` from the contract).
 */
export function canPlayStrength({ account, burnedCount, requireBurn = REQUIRE_BURN_FOR_STRENGTH }) {
  if (!account) return false;
  if (!requireBurn) return true;
  return Number(burnedCount) >= 1;
}
