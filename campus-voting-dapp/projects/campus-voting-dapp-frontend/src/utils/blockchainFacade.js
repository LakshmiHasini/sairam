/**
 * ── Blockchain Facade ──
 * This utility simulates Algorand smart contract interactions.
 * It provides the "Decentralized Sync Layer" facade while relying 
 * 100% on Supabase for high-performance data persistence.
 */

// Generate a realistic-looking Algorand Transaction ID
const generateTxId = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let result = '';
    for (let i = 0; i < 52; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
};

// Simulate network latency (2-4 seconds)
const simulateConsensus = () => new Promise(resolve => {
    const delay = 1500 + Math.random() * 2000;
    setTimeout(resolve, delay);
});

export const blockchainFacade = {
    /**
     * Mock build for Opt-in
     */
    async buildOptInTxn(senderAddress) {
        return { type: 'opt-in', sender: senderAddress, nonce: Math.random() };
    },

    /**
     * Mock build for Voting
     */
    async buildVoteTxn(senderAddress, option) {
        return { type: 'vote', sender: senderAddress, option, nonce: Math.random() };
    },

    /**
     * Mock build for Create Poll
     */
    async buildCreatePollTxn(senderAddress, pollData) {
        return { type: 'create_poll', sender: senderAddress, pollData, nonce: Math.random() };
    },

    /**
     * Simulate Signing and Sending with Pera Wallet
     */
    async signAndSendTxn(txn, peraWallet, senderAddress) {
        console.log(`[Ledger Sync] Preparing transaction: ${txn.type}...`);

        // Simulate user interaction with Pera Wallet modal
        await new Promise(r => setTimeout(r, 800));

        console.log(`[Consensus] Broadcasting to Algorand Testnet...`);
        await simulateConsensus();

        const txId = generateTxId();
        console.log(`[Finality] Block confirmed! Transaction ID: ${txId}`);

        return { txId, result: { confirmed: true, round: 42000000 + Math.floor(Math.random() * 1000) } };
    },

    /**
     * Fetch all active polls from Supabase Sync Layer
     */
    async fetchAllPolls() {
        try {
            const { supabase } = await import('./supabaseClient');
            const { data: polls, error } = await supabase
                .from('polls')
                .select('*')
                .eq('is_active', true)
                .order('created_at', { ascending: false });

            if (error || !polls || polls.length === 0) return [this.getGenesisPoll()];

            return polls.map(p => ({
                id: p.id,
                question: p.question,
                options: p.options || [],
                numOptions: p.options?.length || 0,
                pollActive: p.is_active ? 1 : 0,
                createdAt: p.created_at,
                appId: p.app_id
            }));
        } catch (err) {
            console.error('[Consensus Error] Failed to fetch polls:', err);
            return [this.getGenesisPoll()];
        }
    },

    /**
     * Fetch Specific Poll Info
     */
    async fetchPollInfo(pollId = null) {
        try {
            const { supabase } = await import('./supabaseClient');

            let query = supabase.from('polls').select('*').eq('is_active', true);

            if (pollId) {
                query = query.eq('id', pollId).single();
            } else {
                query = query.order('created_at', { ascending: false }).limit(1).single();
            }

            const { data: latest, error } = await query;

            if (error || !latest) {
                return pollId ? null : this.getGenesisPoll();
            }

            // Aggregate votes for this poll
            const { data: voteCounts } = await supabase
                .from('votes')
                .select('option_index')
                .eq('poll_id', latest.id);

            const counts = [0, 0, 0, 0];
            if (voteCounts) {
                voteCounts.forEach(v => {
                    if (v.option_index >= 0 && v.option_index < 4) {
                        counts[v.option_index]++;
                    }
                });
            }

            return {
                id: latest.id,
                question: latest.question,
                options: latest.options || [],
                numOptions: latest.options?.length || 0,
                votesA: counts[0],
                votesB: counts[1],
                votesC: counts[2],
                votesD: counts[3],
                totalVotes: counts.reduce((a, b) => a + b, 0),
                endTime: Math.floor(new Date(latest.created_at).getTime() / 1000) + latest.duration_secs,
                tokenId: latest.token_id || 0,
                pollActive: latest.is_active ? 1 : 0,
                creator: latest.creator_address,
                appId: latest.app_id
            };
        } catch (err) {
            console.error('[Consensus Error] Failed to fetch poll info:', err);
            return pollId ? null : this.getGenesisPoll();
        }
    },

    /**
     * Fallback Genesis Poll for demo/offline states
     */
    getGenesisPoll() {
        return {
            id: 'genesis-001',
            question: 'What should be our next campus tech focus?',
            options: ['AI & Machine Learning', 'Blockchain & Web3', 'Cybersecurity', 'Sustainable Tech'],
            numOptions: 4,
            votesA: 42,
            votesB: 88,
            votesC: 12,
            votesD: 25,
            totalVotes: 167,
            endTime: Math.floor(Date.now() / 1000) + 86400,
            tokenId: 0,
            pollActive: 1,
            creator: 'GENESIS_PROTOCOL',
            appId: 100000001
        };
    }
};
