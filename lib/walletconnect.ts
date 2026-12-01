import { walletConnectProjectId } from "@/lib/config";

// WalletConnect is loaded on demand, not at startup: importing the
// connector pulls in the WalletConnect provider (~700 KB raw), so it
// only loads when the user taps the QR button. The injected connector
// in lib/config.ts is the default path and is untouched.
// NOTE: import the per-connector subpath, NOT the "wagmi/connectors"
// barrel — the barrel also pulls in coinbaseWallet, whose
// @coinbase/cdp-sdk chain needs @x402/core/client (not installed) and
// breaks the production build. The connector is created with exactly
// the same options the eager config used before (projectId only), so
// pairing behaviour is unchanged.
export async function loadWalletConnectConnector() {
  const { walletConnect } = await import("wagmi/connectors/walletConnect");
  return walletConnect({ projectId: walletConnectProjectId });
}
