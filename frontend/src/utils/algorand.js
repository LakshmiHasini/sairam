import algosdk from 'algosdk';
import {
    APP_ID,
    API_URL,
    ALGOD_SERVER,
    ALGOD_PORT,
    ALGOD_TOKEN,
    INDEXER_SERVER,
    INDEXER_PORT,
    INDEXER_TOKEN,
} from './constants';

// ── Clients ─────────────────────────────────────────────────────────────────

export const algodClient = new algosdk.Algodv2(ALGOD_TOKEN, ALGOD_SERVER, ALGOD_PORT);
export const indexerClient = new algosdk.Indexer(INDEXER_TOKEN, INDEXER_SERVER, INDEXER_PORT);

// ── ABI Contract ─────────────────────────────────────────────────────────────

const CONTRACT_ABI = {
    name: 'CampusVotingDapp',
    methods: [
        {
            name: 'opt_in',
            args: [],
            returns: { type: 'void' },
        },
        {
            name: 'create_poll',
            args: [
                { name: 'question', type: 'string' },
                { name: 'option_a', type: 'string' },
                { name: 'option_b', type: 'string' },
                { name: 'option_c', type: 'string' },
                { name: 'option_d', type: 'string' },
                { name: 'num_options', type: 'uint64' },
                { name: 'duration_secs', type: 'uint64' },
                { name: 'token_id', type: 'uint64' },
            ],
            returns: { type: 'uint64' },
        },
        {
            name: 'vote',
            args: [{ name: 'option', type: 'uint64' }],
            returns: { type: 'string' },
        },
        {
            name: 'get_results',
            args: [],
            returns: { type: '(uint64,uint64,uint64,uint64)' },
        },
        {
            name: 'get_poll_info',
            args: [],
            returns: { type: '(string,string,string,string,string,uint64,uint64,uint64,uint64)' },
        },
        {
            name: 'get_voter_status',
            args: [{ name: 'voter', type: 'address' }],
            returns: { type: 'uint64' },
        },
        {
            name: 'close_poll',
            args: [],
            returns: { type: 'string' },
        },
    ],
};

export const contract = new algosdk.ABIContract(CONTRACT_ABI);

// ── Helper: get suggested params ─────────────────────────────────────────────

export async function getSuggestedParams() {
    return await algodClient.getTransactionParams().do();
}

// ── Opt-in to app local state ─────────────────────────────────────────────────

export async function buildOptInTxn(senderAddress) {
    const sp = await getSuggestedParams();
    return algosdk.makeApplicationOptInTxnFromObject({
        from: senderAddress,
        appIndex: APP_ID,
        suggestedParams: sp,
    });
}

// ── Vote ──────────────────────────────────────────────────────────────────────

export async function buildVoteTxn(senderAddress, option) {
    const sp = await getSuggestedParams();
    const method = contract.getMethodByName('vote');
    const atc = new algosdk.AtomicTransactionComposer();

    atc.addMethodCall({
        appID: APP_ID,
        method,
        methodArgs: [BigInt(option)],
        sender: senderAddress,
        suggestedParams: sp,
        signer: algosdk.makeEmptyTransactionSigner(),
    });

    const group = atc.buildGroup();
    return group[0].txn;
}

// ── Create Poll ───────────────────────────────────────────────────────────────

export async function buildCreatePollTxn(senderAddress, pollData) {
    const { question, options, durationSecs, tokenId } = pollData;
    const sp = await getSuggestedParams();
    const method = contract.getMethodByName('create_poll');
    const atc = new algosdk.AtomicTransactionComposer();

    // Pad options array to 4
    const opts = [...options];
    while (opts.length < 4) opts.push('');

    atc.addMethodCall({
        appID: APP_ID,
        method,
        methodArgs: [
            question,
            opts[0],
            opts[1],
            opts[2],
            opts[3],
            BigInt(options.length),
            BigInt(durationSecs),
            BigInt(tokenId || 0),
        ],
        sender: senderAddress,
        suggestedParams: sp,
        signer: algosdk.makeEmptyTransactionSigner(),
    });

    const group = atc.buildGroup();
    return group[0].txn;
}

// ── Read Poll Info ──────────────────────────────────────────────────

/**
 * Fetch poll info. Uses the backend API when API_URL is configured,
 * otherwise falls back to a direct Algod call from the browser.
 */
export async function fetchPollInfo() {
    // ─ Try Distributed Ledger Sync First ─
    const LEDGER_URL = API_URL || 'http://localhost:7860';
    if (LEDGER_URL) {
        try {
            console.log('📡 Fetching from Distributed Ledger Sync...');
            const res = await fetch(`${LEDGER_URL}/poll-info`);
            if (res.ok) {
                const data = await res.json();
                console.log('💎 Ledger Data Replicated:', data);
                return data;
            }
        } catch (err) {
            console.warn('⚠️ Ledger Bridge Unreachable. Falling back to On-Chain Node:', err.message);
        }
    }

    // ─ Direct Algod fallback ─
    try {
        const appInfo = await algodClient.getApplicationByID(APP_ID).do();
        const globalState = appInfo.params['global-state'] || [];

        const decodeBase64 = (b64) => {
            try { return atob(b64); } catch { return ''; }
        };
        const decodeUint = (b64) => {
            try {
                const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
                let val = BigInt(0);
                for (const byte of bytes) val = (val << BigInt(8)) | BigInt(byte);
                return Number(val);
            } catch { return 0; }
        };

        const state = {};
        for (const kv of globalState) {
            const key = atob(kv.key);
            state[key] = kv.value.type === 1 ? decodeBase64(kv.value.bytes) : kv.value.uint;
        }

        return {
            question: state['question'] || '',
            options: [
                state['option_a'] || '',
                state['option_b'] || '',
                state['option_c'] || '',
                state['option_d'] || '',
            ],
            numOptions: state['num_options'] || 0,
            votesA: state['votes_a'] || 0,
            votesB: state['votes_b'] || 0,
            votesC: state['votes_c'] || 0,
            votesD: state['votes_d'] || 0,
            endTime: state['end_time'] || 0,
            tokenId: state['token_id'] || 0,
            totalVotes: state['total_votes'] || 0,
            pollActive: state['poll_active'] || 0,
            creator: state['creator'] || '',
        };
    } catch (err) {
        console.error('Failed to fetch poll info:', err);
        return null;
    }
}

// ── Check if voter has opted in ───────────────────────────────────────────────

export async function checkOptedIn(address) {
    try {
        const accountInfo = await algodClient.accountInformation(address).do();
        const apps = accountInfo['apps-local-state'] || [];
        return apps.some((app) => app.id === APP_ID);
    } catch {
        return false;
    }
}

// ── Check voter status ────────────────────────────────────────────────────────

export async function checkVoterStatus(address) {
    try {
        const accountInfo = await algodClient.accountInformation(address).do();
        const apps = accountInfo['apps-local-state'] || [];
        const appState = apps.find((app) => app.id === APP_ID);
        if (!appState) return 0;

        const kvPairs = appState['key-value'] || [];
        const voted = kvPairs.find((kv) => atob(kv.key) === 'hv');
        return voted ? voted.value.uint : 0;
    } catch {
        return 0;
    }
}

// ── Fetch vote transactions from Indexer (via backend or direct) ───────────────────

/**
 * Fetch vote audit transactions. Uses the backend API when API_URL is configured,
 * otherwise falls back to a direct Indexer call from the browser.
 */
export async function fetchVoteTransactions(limit = 50) {
    // ─ Try Distributed Ledger Sync First ─
    const LEDGER_URL = API_URL || 'http://localhost:7860';
    if (LEDGER_URL) {
        try {
            console.log('📡 Accessing Distributed Audit Subledger...');
            const res = await fetch(`${LEDGER_URL}/vote-transactions?limit=${limit}`);
            if (res.ok) {
                const data = await res.json();
                console.log('💎 Transaction History Replicated:', data.transactions.length);
                return data.transactions || [];
            }
        } catch (err) {
            console.warn('⚠️ Ledger Audit Unreachable. Falling back to On-Chain Node:', err.message);
        }
    }

    // ─ Direct Indexer fallback ─
    try {
        const result = await indexerClient
            .searchForTransactions()
            .applicationID(APP_ID)
            .limit(limit)
            .do();

        return (result.transactions || []).map((tx) => ({
            id: tx.id,
            sender: tx.sender,
            roundTime: tx['round-time'],
            confirmedRound: tx['confirmed-round'],
        }));
    } catch (err) {
        console.error('Failed to fetch transactions:', err);
        return [];
    }
}

// ── Sign and send a single transaction via Pera Wallet ────────────────────────

export async function signAndSendTxn(txn, peraWallet, senderAddress) {
    const txnsToSign = [{ txn, signers: [senderAddress] }];

    const signedTxns = await peraWallet.signTransaction([[...txnsToSign]]);
    const { txId } = await algodClient.sendRawTransaction(signedTxns).do();

    // Wait for confirmation
    const result = await algosdk.waitForConfirmation(algodClient, txId, 4);
    return { txId, result };
}
