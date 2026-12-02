// Debug indicator: a small coloured dot on each wallet NFT showing where its
// image came from. Only rendered while simulation (test) mode is on.

export const NFT_SOURCES = {
  alchemy: { label: 'Alchemy thumbnail', dot: 'bg-blue-500' },
  opensea: { label: 'OpenSea cache', dot: 'bg-emerald-500' },
  raw: { label: 'Raw (IPFS)', dot: 'bg-orange-500' },
};

const OPENSEA_API_KEY = process.env.NEXT_PUBLIC_OPENSEA_API_KEY;
const OPENSEA_CHAIN = 'matic';
const NFT_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_TRACKED_NFT_ADDRESS;
const THUMB_WIDTH = 200;

const openSeaCache = new Map();

// Resolves to OpenSea's cached (resized) image URL for a token, or null.
// Needs NEXT_PUBLIC_OPENSEA_API_KEY; without it this step is skipped.
export function fetchOpenSeaThumb(tokenId) {
  if (!OPENSEA_API_KEY || !NFT_CONTRACT_ADDRESS || tokenId === null || tokenId === undefined) {
    return Promise.resolve(null);
  }
  const key = String(tokenId);
  if (!openSeaCache.has(key)) {
    openSeaCache.set(
      key,
      fetch(`https://api.opensea.io/api/v2/chain/${OPENSEA_CHAIN}/contract/${NFT_CONTRACT_ADDRESS}/nfts/${key}`, {
        headers: { 'x-api-key': OPENSEA_API_KEY, accept: 'application/json' },
      })
        .then(res => (res.ok ? res.json() : null))
        .then(data => {
          const imageUrl = data?.nft?.image_url;
          if (!imageUrl) return null;
          const url = new URL(imageUrl);
          if (url.hostname.endsWith('seadn.io')) url.searchParams.set('w', String(THUMB_WIDTH));
          return url.toString();
        })
        .catch(() => null)
    );
  }
  return openSeaCache.get(key);
}
