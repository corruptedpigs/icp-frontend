// Which game modes the /games page offers. See docs/GAME_RULES.md.

// Logic is parked: the Strength mode is being built first.
export const LOGIC_ENABLED = false;

/**
 * Strength is playable once a wallet is connected.
 * TODO: the manual also requires the player to have burned at least 1 NFT
 * card. The contract (docs/game-result-contract.md) only says `burn` increments
 * the owner's burn count; it documents no getter, so check `TokenBurned` events
 * or add a getter, then require `burnedCount >= 1` here.
 */
export function canPlayStrength({ account }) {
  return Boolean(account);
}
