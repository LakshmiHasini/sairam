// ======================================================
// Campus Voting DApp — Algorand Configuration Constants
// ======================================================

// Algorand Testnet App ID
export const APP_ID = parseInt(import.meta.env.VITE_APP_ID || '0');

// Backend API URL (Force localhost for now)
export const API_URL = 'http://localhost:7860';

// Algorand Testnet Node (Prioritize .env, fallback to Nodely)
export const ALGOD_SERVER = import.meta.env.VITE_ALGOD_URL || 'https://testnet-api.4160.nodely.dev';
export const ALGOD_PORT = '';
export const ALGOD_TOKEN = '';

// Algorand Testnet Indexer
export const INDEXER_SERVER = import.meta.env.VITE_INDEXER_URL || 'https://testnet-idx.4160.nodely.dev';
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
