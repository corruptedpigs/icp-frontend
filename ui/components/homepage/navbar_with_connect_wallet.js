"use client";

import { useEffect, useState } from 'react';
import Image from "next/image";
import Link from "next/link";
import ToggleMuteButton from "../../../app/components/toggle_mute_button";
import { useWallet } from "../../../app/context/WalletContext";
import AddTokenButton from "./AddTokenButton";
import FullscreenButton from "./FullscreenButton";
import { isFlagUnlocked } from "../../../app/utils/featureFlags";

// `inline` gives only the wallet and sound controls, for the site's own navbar.
const NavbarWithConnectWallet = ({ show_logo = false, inline = false }) => {
  const { account, isConnecting, connectWallet, disconnectWallet, isPolygonNetwork, tokenBalance, tokenSymbol, isTokenBalanceLoading } = useWallet();
  const [isMounted, setIsMounted] = useState(false);
  const [swapUnlocked, setSwapUnlocked] = useState(false);
  const [mintUnlocked, setMintUnlocked] = useState(false);
  const [coinkUnlocked, setCoinkUnlocked] = useState(false);
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    setSwapUnlocked(isFlagUnlocked("swap"));
    setMintUnlocked(isFlagUnlocked("mint"));
    const updateCoink = () => setCoinkUnlocked(isFlagUnlocked('coink'));
    updateCoink();
    window.addEventListener('storage', updateCoink);
    return () => {
      window.removeEventListener('storage', updateCoink);
    };
  }, []);

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const handleWalletAction = async () => {
    if (account) {
      setWalletMenuOpen((open) => !open);
      return;
    }
    setWalletMenuOpen(false);
    await connectWallet();
  };

  const handleDisconnect = () => {
    setWalletMenuOpen(false);
    disconnectWallet();
  };

  const formatTokenBalance = () => {
    if (!isMounted || !account || !isPolygonNetwork()) return null;
    if (isTokenBalanceLoading) return `Loading ${tokenSymbol}...`;
    if (tokenBalance === null || Number.isNaN(tokenBalance)) return `${tokenSymbol}: N/A`;
    return `${tokenSymbol}: ${tokenBalance.toLocaleString(undefined, { maximumFractionDigits: 4 })}`;
  };

  const tokenBalanceLabel = formatTokenBalance();

  const controls = (
      <div className={inline ? "flex justify-end" : "navbar-end hidden lg:flex lg:flex-1"}>
        <ul className={`menu menu-horizontal px-1 uppercase font-bold gap-4 items-center ${inline ? "py-0" : ""}`}>
          <li>
            <div className={inline ? "relative" : "relative top-[-12px]"}>
              <ToggleMuteButton />
            </div>
          </li>
          <li className="relative">
            <button
              id="navbar-desktop-wallet-btn"
              onClick={handleWalletAction}
              disabled={isConnecting || !isMounted}
              aria-expanded={account ? walletMenuOpen : undefined}
              aria-haspopup={account ? "menu" : undefined}
              className={`btn btn-sm ${account ? 'btn-error' : 'btn-warning'} uppercase`}
              title={tokenBalanceLabel || undefined}
            >
              {!isMounted ? 'Loading...' : isConnecting ? 'Connecting...' : account ? formatAddress(account) : 'Connect wallet'}
            </button>
            {account && walletMenuOpen && (
              <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-72 max-w-[calc(100vw-1rem)] rounded-box bg-slate-700 p-3 shadow-xl">
                <div className="mb-2 break-words px-1 py-1 text-xs normal-case opacity-80">Connected: {formatAddress(account)}</div>
                <button
                  id="navbar-desktop-disconnect-btn"
                  role="menuitem"
                  onClick={handleDisconnect}
                  className="btn btn-sm btn-outline w-full whitespace-nowrap normal-case"
                >
                  Disconnect
                </button>
              </div>
            )}
          </li>
          {isMounted && account && !isPolygonNetwork() && (
            <li id="navbar-desktop-network-warning" className="text-xs text-warning normal-case" role="alert">
              <span aria-label="Warning">⚠</span> Switch to Polygon
            </li>
          )}
          {isMounted && swapUnlocked && (
            <li>
              <Link href="/swap" className="btn btn-sm btn-outline border-pink-500 text-pink-400 uppercase hover:bg-pink-500 hover:border-pink-500">
                Swap
              </Link>
            </li>
          )}
          {isMounted && mintUnlocked && (
            <li>
              <Link href="/mint" className="btn btn-sm btn-outline border-pink-500 text-pink-400 uppercase hover:bg-pink-500 hover:border-pink-500">
                Mint
              </Link>
            </li>
          )}
          {isMounted && coinkUnlocked && (
            <li><Link href="/coink-console" className="btn btn-sm btn-outline border-pink-500 text-pink-400 uppercase hover:bg-pink-500 hover:border-pink-500">COINK Console</Link></li>
          )}
          {isMounted && (
            <li>
              <AddTokenButton id="navbar-desktop-add-token-btn" />
            </li>
          )}
        </ul>
        {/* The site's own navbar, which shows these controls inline, has one already. */}
        {!inline && <FullscreenButton />}
      </div>
  );

  if (inline) return controls;

  return (
    <div id="navbar-main" className="navbar absolute z-40 text-neutral-content">
      <div className="navbar-start">
        {show_logo && (
          <Link href="/" className="hidden lg:block">
            <Image
              src="/logo.png"
              alt="corrupted pigs logo"
              height={70}
              width={88}
              priority
            />
          </Link>
        )}
        {/* Mobile hamburger */}
        <div className="dropdown">
          <div tabIndex={0} role="button" id="navbar-mobile-menu-btn" className="btn btn-ghost lg:hidden">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" />
            </svg>
          </div>
          <ul tabIndex={0} className="menu dropdown-content mt-3 z-[1] p-2 rounded-box shadow bg-slate-600 text-neutral-content border-solid w-52">
            <li>
              <button
                id="navbar-mobile-wallet-btn"
                onClick={handleWalletAction}
                disabled={isConnecting || !isMounted}
                aria-expanded={account ? walletMenuOpen : undefined}
                aria-haspopup={account ? "menu" : undefined}
                className={`btn ${account ? 'btn-error' : 'btn-warning'} uppercase`}
                title={tokenBalanceLabel || undefined}
              >
                {!isMounted ? 'Loading...' : isConnecting ? 'Connecting...' : account ? formatAddress(account) : 'Connect Wallet'}
              </button>
            </li>
            {account && walletMenuOpen && (
              <li className="mt-2">
                <button id="navbar-mobile-disconnect-btn" role="menuitem" onClick={handleDisconnect} className="btn btn-sm btn-outline w-full">
                  Disconnect wallet
                </button>
              </li>
            )}
            {isMounted && account && !isPolygonNetwork() && (
              <li id="navbar-mobile-network-warning" className="text-xs text-warning mt-2 px-2" role="alert">
                <span aria-label="Warning">⚠</span> Please switch to Polygon network
              </li>
            )}
            {tokenBalanceLabel && (
              <li id="navbar-mobile-token-balance" className="text-xs text-info mt-1 px-2" aria-live="polite">
                {tokenBalanceLabel}
              </li>
            )}
            {isMounted && swapUnlocked && (
              <li className="mt-2 px-2">
                <Link href="/swap" className="btn btn-sm btn-outline border-pink-500 text-pink-400 uppercase hover:bg-pink-500 hover:border-pink-500">
                  Swap
                </Link>
              </li>
            )}
            {isMounted && mintUnlocked && (
              <li className="mt-2 px-2">
                <Link href="/mint" className="btn btn-sm btn-outline border-pink-500 text-pink-400 uppercase hover:bg-pink-500 hover:border-pink-500">
                  Mint
                </Link>
              </li>
            )}
            {isMounted && coinkUnlocked && (
              <li className="mt-2 px-2"><Link href="/coink-console" className="btn btn-sm btn-outline border-pink-500 text-pink-400 uppercase hover:bg-pink-500 hover:border-pink-500">COINK Console</Link></li>
            )}
            {isMounted && (
              <li className="mt-2 px-2">
                <AddTokenButton id="navbar-mobile-add-token-btn" />
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Mobile center logo */}
      <div className="navbar-center lg:hidden">
        <Link href="/">
          <Image src="/logo.png" alt="corrupted pigs logo" height={70} width={88} priority />
        </Link>
      </div>

      {/* Desktop right side */}
      {controls}

      <div className="navbar-end lg:hidden">
        <FullscreenButton />
      </div>
    </div>
  );
};

export default NavbarWithConnectWallet;
