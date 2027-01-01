"use client";

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { BrowserProvider, Contract, formatUnits } from 'ethers';
import { useSimulation } from './SimulationContext';
import { isSimulation } from '../utils/simulation';
import { fetchSimulatedToken } from '../utils/gameApi';
import { POLYGON_MAINNET, POLYGON_CHAIN_ID, COINK_ADDRESS, COINK_SYMBOL, COINK_DECIMALS } from '../utils/web3Config';

const WalletContext = createContext();


// const POLYGON_AMOY = {
//   chainId: '0x13882', // 80002 in decimal
//   chainName: 'Polygon Amoy Testnet',
//   nativeCurrency: {
//     name: 'MATIC',
//     symbol: 'MATIC',
//     decimals: 18
//   },
//   rpcUrls: ['https://rpc-amoy.polygon.technology/'],
//   blockExplorerUrls: ['https://amoy.polygonscan.com/']
// };

// Chain IDs as constants for reuse
const POLYGON_MAINNET_ID = POLYGON_CHAIN_ID;
const POLYGON_AMOY_ID = 80002;
const DEFAULT_TRACKED_TOKEN_ADDRESS = COINK_ADDRESS;
const DEFAULT_TRACKED_TOKEN_SYMBOL = COINK_SYMBOL;
const DEFAULT_TRACKED_TOKEN_DECIMALS = COINK_DECIMALS;
const DEFAULT_NFT_ADDRESS = process.env.NEXT_PUBLIC_TRACKED_NFT_ADDRESS || '0xc03B2ed81Cfce282D5cd921D429262f7cca3651f';

// Simulation mode: the "wallet" is just an address typed/selected by the tester.
const SIM_WALLET_KEY = 'sim-wallet';
const ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;

// Random, so that two testers do not end up sharing a wallet.
function suggestSimWallet() {
  const bytes = window.crypto.getRandomValues(new Uint8Array(20));
  return `0x${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
}

const ERC20_ABI = [
  'function balanceOf(address) view returns (uint256)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function approve(address,uint256) returns (bool)',
  'function allowance(address,address) view returns (uint256)'
];

const NFT_ABI = [
  'function mintOne()',
  'function mintPacks(uint256)',
  'function name() view returns (string)',
  'function saleActive() view returns (bool)',
  'function ownerOf(uint256) view returns (address)',
  'function unityPrice() view returns (uint256)',
  'function packPrice() view returns (uint256)',
  'function PACK_SIZE() view returns (uint256)',
  'function totalMinted() view returns (uint256)',
  'function MAX_SUPPLY() view returns (uint256)',
  // Burning (see docs/BURN_PLAN.md)
  'function burn(uint256 tokenId)',
  'function burnedCount(address account) view returns (uint256)',
  'function getBurnPower(uint256 tokenId) view returns (uint256)',
  'event TokenBurned(uint256 indexed tokenId, address indexed owner, address indexed caller)'
];

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const { simulation } = useSimulation();
  const lastMode = useRef(simulation);
  const [trackedTokenAddress, setTrackedTokenAddress] = useState(DEFAULT_TRACKED_TOKEN_ADDRESS);
  const [trackedTokenDecimals, setTrackedTokenDecimals] = useState(Number.isFinite(DEFAULT_TRACKED_TOKEN_DECIMALS) ? DEFAULT_TRACKED_TOKEN_DECIMALS : 18);
  const [tokenBalance, setTokenBalance] = useState(null);
  const [tokenSymbol, setTokenSymbol] = useState(DEFAULT_TRACKED_TOKEN_SYMBOL);
  const [isTokenBalanceLoading, setIsTokenBalanceLoading] = useState(false);

  const disconnectWallet = useCallback(async () => {
    // Clear the app's connection immediately. `wallet_revokePermissions` is
    // optional and may be unsupported or never resolve (notably in Phantom).
    setAccount(null);
    setProvider(null);
    setChainId(null);
    setTokenBalance(null);

    if (typeof window !== 'undefined' && simulation) {
      // Simulated identity only: leave the real wallet's saved connection alone.
      window.localStorage.removeItem(SIM_WALLET_KEY);
      return;
    }

    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem('wallet-disconnected', 'true');
      window.localStorage.removeItem('wallet-connected');
      const injectedProvider = window.ethereum;
      if (injectedProvider?.request) {
        try {
          Promise.resolve(injectedProvider.request({
            method: 'wallet_revokePermissions',
            params: [{ eth_accounts: {} }],
          })).catch(() => {
            // Many injected wallets do not implement permission revocation.
          });
        } catch {
          // A provider may throw synchronously for this optional method.
        }
      }
    }
  }, [simulation]);

  const setTrackedToken = useCallback((address, defaultSymbol = DEFAULT_TRACKED_TOKEN_SYMBOL, defaultDecimals = 18) => {
    setTrackedTokenAddress(address || '');
    setTokenSymbol(defaultSymbol || DEFAULT_TRACKED_TOKEN_SYMBOL);
    setTrackedTokenDecimals(Number.isFinite(Number(defaultDecimals)) ? Number(defaultDecimals) : 18);
    setTokenBalance(null);
  }, []);

  const isPolygonNetwork = useCallback(() => {
    // console.log('Checking if on Polygon network. Current chainId:', chainId);
    return chainId === POLYGON_MAINNET_ID || chainId === POLYGON_AMOY_ID;
  }, [chainId]);

  const refreshTrackedTokenBalance = useCallback(async (walletAddress = account, walletProvider = provider) => {
    if (!walletAddress || !walletProvider || !trackedTokenAddress) {
      setTokenBalance(null);
      return;
    }

    try {
      setIsTokenBalanceLoading(true);
      const tokenContract = new Contract(trackedTokenAddress, ERC20_ABI, walletProvider);
      const [rawBalance, decimals, symbol] = await Promise.all([
        tokenContract.balanceOf(walletAddress),
        tokenContract.decimals().catch(() => 18),
        tokenContract.symbol().catch(() => tokenSymbol || DEFAULT_TRACKED_TOKEN_SYMBOL)
      ]);

      const formattedBalance = Number(formatUnits(rawBalance, decimals));
      setTokenBalance(formattedBalance);
      setTokenSymbol(symbol || tokenSymbol || DEFAULT_TRACKED_TOKEN_SYMBOL);
      setTrackedTokenDecimals(Number(decimals));
    } catch (error) {
      console.error('Error fetching tracked token balance:', error);
      setTokenBalance(null);
    } finally {
      setIsTokenBalanceLoading(false);
    }
  }, [account, provider, trackedTokenAddress, tokenSymbol]);

  const addTrackedTokenToWallet = useCallback(async () => {
    if (simulation || typeof window === 'undefined' || !window.ethereum || !trackedTokenAddress) {
      return false;
    }

    try {
      const wasAdded = await window.ethereum.request({
        method: 'wallet_watchAsset',
        params: {
          type: 'ERC20',
          options: {
            address: trackedTokenAddress,
            symbol: tokenSymbol || DEFAULT_TRACKED_TOKEN_SYMBOL,
            decimals: trackedTokenDecimals,
          },
        },
      });

      return Boolean(wasAdded);
    } catch (error) {
      console.error('Error adding tracked token to wallet:', error);
      return false;
    }
  }, [simulation, trackedTokenAddress, tokenSymbol, trackedTokenDecimals]);

  const connectWallet = useCallback(async (simAddress) => {
    if (simulation) {
      // Simulation: no window.ethereum, no provider, no chain calls.
      if (typeof window === 'undefined') return false;
      // onClick handlers may pass an event; only strings count as an address.
      let address = typeof simAddress === 'string' ? simAddress : null;
      address = (address ?? window.localStorage.getItem(SIM_WALLET_KEY) ?? window.prompt('Simulation mode: press OK to play with this test wallet, or enter another address (0x…)', suggestSimWallet())) ?? '';
      address = address.trim();
      if (!ADDRESS_RE.test(address)) return false;
      try {
        // The backend deals cards to the wallet on this call, before they are listed.
        await fetchSimulatedToken(address);
      } catch (error) {
        console.error('Could not prepare the test wallet:', error);
        if (!isSimulation()) return false; // refused by the server: test mode was turned off
      }
      window.localStorage.setItem(SIM_WALLET_KEY, address);
      setAccount(address);
      setProvider(null);
      setChainId(POLYGON_MAINNET_ID);
      return true;
    }

    if (typeof window === 'undefined' || !window.ethereum) {
      console.error('Web3 wallet not found. Please install MetaMask or another Web3 wallet.');
      return false;
    }

    try {
      setIsConnecting(true);
      window.sessionStorage.removeItem('wallet-disconnected');

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });
      if (!accounts?.length) return false;
      window.localStorage.setItem('wallet-connected', 'true');

      const browserProvider = new BrowserProvider(window.ethereum);
      const network = await browserProvider.getNetwork();

      setAccount(accounts[0]);
      setProvider(browserProvider);
      setChainId(Number(network.chainId));

      // Check if on Polygon network
      if (network.chainId !== BigInt(POLYGON_MAINNET_ID) && network.chainId !== BigInt(POLYGON_AMOY_ID)) {
        // Try to switch to Polygon Mainnet
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: POLYGON_MAINNET.chainId }],
          });

          const updatedChainId = await window.ethereum.request({ method: 'eth_chainId' });
          setChainId(parseInt(updatedChainId, 16));
        } catch (switchError) {
          // This error code indicates that the chain has not been added to MetaMask
          if (switchError.code === 4902) {
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [POLYGON_MAINNET],
              });

              const updatedChainId = await window.ethereum.request({ method: 'eth_chainId' });
              setChainId(parseInt(updatedChainId, 16));
            } catch (addError) {
              console.error('Error adding Polygon network:', addError);
            }
          } else {
            console.error('Error switching to Polygon network:', switchError);
          }
        }
      }
      return true;
    } catch (error) {
      console.error('Error connecting wallet:', error);
      return false;
    } finally {
      setIsConnecting(false);
    }
  }, [simulation]);

  const handleAccountsChanged = useCallback((accounts) => {
    if (accounts.length === 0) {
      disconnectWallet();
    } else if (accounts[0] !== account) {
      setAccount(accounts[0]);
    }
  }, [account, disconnectWallet]);

  const handleChainChanged = useCallback((newChainId) => {
    setChainId(parseInt(newChainId, 16));
    setProvider(new BrowserProvider(window.ethereum));
  }, []);

  // Set mounted state to avoid hydration errors
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Check if wallet is already connected on mount (only after component is mounted)
  useEffect(() => {
    if (!isMounted) return;

    // The real wallet and the simulated address are separate identities:
    // changing mode drops the current account before restoring the other one.
    if (lastMode.current !== simulation) {
      lastMode.current = simulation;
      setAccount(null);
      setProvider(null);
      setChainId(null);
      setTokenBalance(null);
    }

    if (simulation) {
      const saved = window.localStorage.getItem(SIM_WALLET_KEY);
      if (saved && ADDRESS_RE.test(saved)) {
        setAccount(saved);
        setProvider(null);
        setChainId(POLYGON_MAINNET_ID);
      }
      return undefined;
    }

    const initWallet = async () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        // Restore only after this app previously connected through an explicit
        // user action. This avoids prompting wallets on first visit while
        // allowing an authorized account to survive a page refresh.
        const wasConnected = window.localStorage.getItem('wallet-connected') === 'true';
        const explicitlyDisconnected = window.sessionStorage.getItem('wallet-disconnected') === 'true';
        if (wasConnected && !explicitlyDisconnected) {
          try {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            if (accounts.length > 0) {
              const browserProvider = new BrowserProvider(window.ethereum);
              const network = await browserProvider.getNetwork();
              setAccount(accounts[0]);
              setProvider(browserProvider);
              setChainId(Number(network.chainId));
            } else {
              window.localStorage.removeItem('wallet-connected');
            }
          } catch (error) {
            console.error('Error restoring wallet connection:', error);
          }
        }

        window.ethereum.on('accountsChanged', handleAccountsChanged);
        window.ethereum.on('chainChanged', handleChainChanged);
      }
    };

    initWallet();

    return () => {
      if (typeof window !== 'undefined' && window.ethereum && window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [isMounted, simulation, handleAccountsChanged, handleChainChanged]);

  useEffect(() => {
    if (!account || !provider) {
      setTokenBalance(null);
      return;
    }

    if (!isPolygonNetwork()) {
      setTokenBalance(null);
      return;
    }

    refreshTrackedTokenBalance(account, provider);
  }, [account, provider, chainId, isPolygonNetwork, refreshTrackedTokenBalance]);

  // ── NFT Minting ──────────────────────────────────────────────

  const [nftSinglePrice, setNftSinglePrice] = useState(null);
  const [nftPackPrice, setNftPackPrice] = useState(null);
  const [nftPackSize, setNftPackSize] = useState(null);
  const [saleActive, setSaleActive] = useState(null);
  const [totalMinted, setTotalMinted] = useState(null);
  const [maxSupply, setMaxSupply] = useState(null);

  const refreshNftPrices = useCallback(async () => {
    if (!provider || !account || !isPolygonNetwork()) return;
    const nftContract = new Contract(DEFAULT_NFT_ADDRESS, NFT_ABI, provider);

    try {
      const [active, singlePrice, packPrice, packSize, minted, supply] = await Promise.all([
        nftContract.saleActive(),
        nftContract.unityPrice(),
        nftContract.packPrice(),
        nftContract.PACK_SIZE(),
        nftContract.totalMinted(),
        nftContract.MAX_SUPPLY()
      ]);
      setSaleActive(active);
      setNftSinglePrice(singlePrice);
      setNftPackPrice(packPrice);
      setNftPackSize(packSize);
      setTotalMinted(minted);
      setMaxSupply(supply);
    } catch (error) {
      console.error('Error fetching NFT data:', error);
    }
  }, [provider, account, isPolygonNetwork]);

  const approveToken = useCallback(async (spender, amount) => {
    if (!provider || !account) throw new Error('Wallet not connected');
    const signer = await provider.getSigner();
    const tokenContract = new Contract(trackedTokenAddress, ERC20_ABI, signer);
    const tx = await tokenContract.approve(spender, amount);
    return tx;
  }, [provider, account, trackedTokenAddress]);

  const mintOneNft = useCallback(async () => {
    if (!provider || !account) throw new Error('Wallet not connected');
    const signer = await provider.getSigner();
    const nftContract = new Contract(DEFAULT_NFT_ADDRESS, NFT_ABI, signer);
    const tx = await nftContract.mintOne();
    return tx;
  }, [provider, account]);

  const mintNftPacks = useCallback(async (packs) => {
    if (!provider || !account) throw new Error('Wallet not connected');
    const signer = await provider.getSigner();
    const nftContract = new Contract(DEFAULT_NFT_ADDRESS, NFT_ABI, signer);
    const tx = await nftContract.mintPacks(packs);
    return tx;
  }, [provider, account]);

  const calculateMintCost = useCallback((packCount, singleCount) => {
    let total = BigInt(0);
    if (packCount > 0) {
      if (!nftPackPrice) throw new Error('Pack price not available');
      total += nftPackPrice * BigInt(packCount);
    }
    if (singleCount > 0) {
      if (!nftSinglePrice) throw new Error('Single mint price not available');
      total += nftSinglePrice * BigInt(singleCount);
    }
    return total;
  }, [nftSinglePrice, nftPackPrice]);

  // ── NFT Burning ──────────────────────────────────────────────

  const [burnedCount, setBurnedCount] = useState(null);

  const refreshBurnedCount = useCallback(async () => {
    if (simulation || !provider || !account || !isPolygonNetwork()) {
      setBurnedCount(null);
      return null;
    }
    try {
      const nftContract = new Contract(DEFAULT_NFT_ADDRESS, NFT_ABI, provider);
      const count = Number(await nftContract.burnedCount(account));
      setBurnedCount(count);
      return count;
    } catch (error) {
      console.error('Error fetching burned count:', error);
      setBurnedCount(null);
      return null;
    }
  }, [simulation, provider, account, isPolygonNetwork]);

  useEffect(() => {
    refreshBurnedCount();
  }, [refreshBurnedCount, chainId]);

  // Burns one owned card. Rechecks owner and simulates the call first, so a
  // revert surfaces before the wallet asks for a signature. Returns the sent tx.
  const burnNft = useCallback(async (tokenId) => {
    if (simulation) throw new Error('Burning is not available in simulation mode');
    if (!provider || !account) throw new Error('Wallet not connected');
    if (!isPolygonNetwork()) throw new Error('Switch to Polygon to burn');
    if (tokenId === null || tokenId === undefined) throw new Error('Missing token id');
    const signer = await provider.getSigner();
    const signerAddress = await signer.getAddress();
    if (signerAddress.toLowerCase() !== account.toLowerCase()) {
      throw new Error('The wallet account changed. Reconnect and try again.');
    }
    const nftContract = new Contract(DEFAULT_NFT_ADDRESS, NFT_ABI, signer);
    const owner = await nftContract.ownerOf(tokenId);
    if (owner.toLowerCase() !== account.toLowerCase()) {
      throw new Error('This card is no longer in your wallet.');
    }
    await nftContract.burn.staticCall(tokenId);
    return nftContract.burn(tokenId);
  }, [simulation, provider, account, isPolygonNetwork]);

  const switchToPolygon = async () => {
    if (!window.ethereum) return;

    // const network = testnet ? POLYGON_AMOY : POLYGON_MAINNET;
    const network = POLYGON_MAINNET;

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: network.chainId }],
      });

      const updatedChainId = await window.ethereum.request({ method: 'eth_chainId' });
      setChainId(parseInt(updatedChainId, 16));
    } catch (switchError) {
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [network],
          });

          const updatedChainId = await window.ethereum.request({ method: 'eth_chainId' });
          setChainId(parseInt(updatedChainId, 16));
        } catch (addError) {
          console.error('Error adding network:', addError);
        }
      }
    }
  };

  const value = {
    account,
    provider,
    chainId,
    trackedTokenAddress,
    trackedTokenDecimals,
    tokenBalance,
    tokenSymbol,
    isTokenBalanceLoading,
    isConnecting,
    isSimulation: simulation,
    connectWallet,
    disconnectWallet,
    switchToPolygon,
    isPolygonNetwork,
    setTrackedToken,
    refreshTrackedTokenBalance,
    addTrackedTokenToWallet,

    // NFT minting
    nftSinglePrice,
    nftPackPrice,
    nftPackSize,
    saleActive,
    totalMinted,
    maxSupply,
    refreshNftPrices,
    approveToken,
    mintOneNft,
    mintNftPacks,
    calculateMintCost,
    DEFAULT_NFT_ADDRESS,

    // NFT burning
    burnedCount,
    refreshBurnedCount,
    burnNft
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
}
