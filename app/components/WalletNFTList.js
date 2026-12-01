"use client";

import { useEffect, useRef, useState } from "react";

const ITEM_W = 96;
const ITEM_H = 144;

// Only sets the <img> src once the slot is close to the visible part of the
// scroll container. Native loading="lazy" is too eager here: its threshold is
// ~1250px, which covers a whole short list at once.
function LazyNFT({ nft, index, root }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || visible) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { root, rootMargin: "100px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [root, visible]);

  return (
    <div ref={ref} className="flex flex-col items-center shrink-0" style={{ width: ITEM_W }}>
      <div className="rounded-md bg-white/5 overflow-hidden" style={{ width: ITEM_W, height: ITEM_H }}>
        {visible && (
          <img
            src={nft.image}
            alt={nft.name || `NFT ${nft.tokenId ?? index}`}
            decoding="async"
            width={ITEM_W}
            height={ITEM_H}
            className="w-full h-full object-cover"
          />
        )}
      </div>
      {nft.burnPower !== null && nft.burnPower !== undefined && (
        <span className="text-sm text-yellow-400 font-bold mt-1">🔥 {nft.burnPower}</span>
      )}
    </div>
  );
}

// Vertical, scrollable list of the connected wallet's NFTs (desktop only).
export default function WalletNFTList({ nfts, isLoading, error }) {
  const [root, setRoot] = useState(null);

  return (
    <div className="hidden lg:flex flex-col bg-black/60 backdrop-blur-md border border-white/10 rounded-xl p-2 gap-2">
      <p className="text-[10px] font-semibold text-gray-400 uppercase leading-none px-1 pt-1">
        Your NFTs ({nfts.length})
      </p>
      <div ref={setRoot} className="overflow-y-auto max-h-[40vh] flex flex-col items-center gap-3 pr-1">
        {isLoading && <span className="loading loading-spinner text-white my-4" />}
        {error && <p className="text-xs text-red-400 px-1 break-words">{error.message || String(error)}</p>}
        {!isLoading && !error && nfts.length === 0 && (
          <p className="text-xs text-gray-400 py-4">No NFTs found</p>
        )}
        {root && nfts.map((nft, i) => (
          <LazyNFT key={nft.id ?? nft.tokenId ?? i} nft={nft} index={i} root={root} />
        ))}
      </div>
    </div>
  );
}
