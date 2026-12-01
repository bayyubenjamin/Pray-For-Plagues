import { createConfig, http } from "wagmi";
import { injected } from "wagmi/connectors";
import { defineChain } from "viem";

export const robinhoodChain = defineChain({
  id: 4663,
  name: "Robinhood Chain",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://rpc.mainnet.chain.robinhood.com"] },
  },
  blockExplorers: {
    default: { name: "Blockscout", url: "https://robinhoodchain.blockscout.com" },
  },
});

// WalletConnect (QR / mobile pairing) project ID. Public client identifier,
// not a secret — but it still lives in env, never hardcoded.
// Set NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID in .env.local (local) and in
// Vercel env (production). When unset, the site works with injected
// wallets only and no WalletConnect code path is offered.
export const walletConnectProjectId =
  process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "";
export const walletConnectEnabled = walletConnectProjectId.length > 0;

export const wagmiConfig = createConfig({
  chains: [robinhoodChain],
  // Only the injected connector is created up front. WalletConnect is
  // loaded on demand by lib/walletconnect.ts when the user taps the QR
  // button — its ~700 KB of chunks stay out of the first load.
  connectors: [injected({ shimDisconnect: true })],
  transports: {
    [robinhoodChain.id]: http("https://rpc.mainnet.chain.robinhood.com"),
  },
  ssr: true,
});
