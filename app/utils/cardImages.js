// Opponent cards arrive from the game API as token ids only, so their images are
// built from the collection's image folder: <base>/<token_id>.png.
// The default is the collection's IPFS folder (confirmed to match the live
// collection and the backend's simulation catalog); NEXT_PUBLIC_CARD_IMAGE_BASE overrides it.
const DEFAULT_BASE = 'https://ipfs.corruptedpigs.com/ipfs/QmWxKnBxeRQ9ZreCcgn4GuJwPcccyvakfmXBUkEF9ZZsbm';

export function cardImageUrl(tokenId, knownCards = []) {
  const known = knownCards.find((c) => String(c.tokenId) === String(tokenId));
  if (known?.image) return known.image;
  const base = (process.env.NEXT_PUBLIC_CARD_IMAGE_BASE || DEFAULT_BASE).replace(/\/$/, '');
  return `${base}/${tokenId}.png`;
}
