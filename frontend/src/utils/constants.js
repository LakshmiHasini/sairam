// ======================================================
// Campus Voting DApp — Algorand Configuration Constants
// ======================================================

// Algorand Testnet App ID (set this after deployment)
// Run: algokit project deploy testnet
// Then update VITE_APP_ID in frontend/.env
export const APP_ID = parseInt(import.meta.env.VITE_APP_ID || '0');

// Algorand Testnet Node
export const ALGOD_SERVER = 'https://testnet-api.algonode.cloud';
export const ALGOD_PORT = '';
export const ALGOD_TOKEN = '';

// Algorand Testnet Indexer
export const INDEXER_SERVER = 'https://testnet-idx.algonode.cloud';
export const INDEXER_PORT = '';
export const INDEXER_TOKEN = '';

// Pera Wallet network
export const WALLET_NETWORK = 'testnet';

// Poll option labels (max 4)
export const MAX_OPTIONS = 4;

// Navigation
export const ROUTES = {
    HOME: '/',
    CREATE: '/create',
    VOTE: '/vote',
    RESULTS: '/results',
    AUDIT: '/audit',
};
