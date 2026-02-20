// ======================================================
// Campus Voting DApp — Algorand Configuration Constants
// ======================================================

// Algorand Testnet App ID (set this after deployment)
// Run: algokit project deploy testnet
// Then update VITE_APP_ID in frontend/.env
export const APP_ID = parseInt(import.meta.env.VITE_APP_ID || '0');

// Algorand Node (LocalNet defaults)
export const ALGOD_SERVER = import.meta.env.VITE_ALGOD_SERVER || 'http://localhost';
export const ALGOD_PORT = import.meta.env.VITE_ALGOD_PORT || '4001';
export const ALGOD_TOKEN = import.meta.env.VITE_ALGOD_TOKEN || 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';

// Algorand Indexer
export const INDEXER_SERVER = import.meta.env.VITE_INDEXER_SERVER || 'http://localhost';
export const INDEXER_PORT = import.meta.env.VITE_INDEXER_PORT || '8980';
export const INDEXER_TOKEN = import.meta.env.VITE_INDEXER_TOKEN || 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';

// Wallet network
export const WALLET_NETWORK = import.meta.env.VITE_ALGOD_NETWORK || 'localnet';

// Poll option labels (max 4)
export const MAX_OPTIONS = 4;

// Navigation
export const ROUTES = {
    HOME: '/',
    CREATE: '/create',
    VOTE: '/vote',
    RESULTS: '/results',
    AUDIT: '/audit',
    DASHBOARD: '/dashboard',
};
