import { useState, useEffect, useCallback } from 'react';
// fetchPollInfo from algorand removed to avoid confusion with facade
import { supabase } from '../utils/supabaseClient';
import { blockchainFacade } from '../utils/blockchainFacade';

export function useVoting(accountAddress, peraWallet, pollId = null) {
    const [pollData, setPollData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [voterStatus, setVoterStatus] = useState(0); // 0 = not voted
    const [isOptedIn, setIsOptedIn] = useState(false);
    const [isTxPending, setIsTxPending] = useState(false);
    const [txStatus, setTxStatus] = useState(null); // { type: 'success'|'error', message }

    const refreshPoll = useCallback(async () => {
        setIsLoading(true);
        const data = await blockchainFacade.fetchPollInfo(pollId);
        setPollData(data);
        setIsLoading(false);
    }, [pollId]);

    const refreshVoterState = useCallback(async () => {
        if (!accountAddress || !pollData?.id) {
            setIsOptedIn(false);
            setVoterStatus(0);
            return;
        }

        // Check Supabase for the active poll status
        const { data, error } = await supabase
            .from('votes')
            .select('option_index')
            .eq('poll_id', pollData.id)
            .eq('voter_address', accountAddress)
            .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 is "No rows found"
            console.error('Error fetching voter state from Supabase:', error);
        }

        setIsOptedIn(true); // Always "opted in" for the facade
        setVoterStatus(data ? data.option_index : 0);
    }, [accountAddress, pollData?.id]);

    // Initial load
    useEffect(() => {
        refreshPoll();
    }, [refreshPoll]);

    // Auto-refresh every 5 seconds
    useEffect(() => {
        const interval = setInterval(refreshPoll, 5000);
        return () => clearInterval(interval);
    }, [refreshPoll]);

    // Refresh voter state when address changes or pollData changes
    useEffect(() => {
        refreshVoterState();
    }, [accountAddress, pollData?.id, refreshVoterState]);

    const optIn = useCallback(async () => {
        if (!accountAddress) return;
        setIsTxPending(true);
        setTxStatus(null);
        try {
            // Simulated facade call
            const txn = await blockchainFacade.buildOptInTxn(accountAddress);
            await blockchainFacade.signAndSendTxn(txn, peraWallet, accountAddress);
            setIsOptedIn(true);
            setTxStatus({ type: 'success', message: '✅ [Ledger Sync] Address successfully mapped to poll space.' });
        } catch (err) {
            setTxStatus({ type: 'error', message: `❌ Opt-in failed: ${err.message}` });
        } finally {
            setIsTxPending(false);
        }
    }, [accountAddress, peraWallet]);

    const castVote = useCallback(async (option) => {
        if (!accountAddress) return;
        setIsTxPending(true);
        setTxStatus(null);
        try {
            // Simulated facade call
            const txn = await blockchainFacade.buildVoteTxn(accountAddress, option);
            const { txId } = await blockchainFacade.signAndSendTxn(txn, peraWallet, accountAddress);

            // Sync with Supabase
            if (pollData?.id) {
                const { error } = await supabase
                    .from('votes')
                    .insert({
                        poll_id: pollData.id,
                        voter_address: accountAddress,
                        option_index: option,
                        tx_id: txId
                    });
                if (error) console.error('Error saving vote to Supabase:', error);
            }

            setVoterStatus(option);
            setTxStatus({
                type: 'success',
                message: `✅ [Consensus Reached] Vote finalized. Tx: ${txId.slice(0, 12)}...`,
            });
            await refreshPoll();
            await refreshVoterState();
        } catch (err) {
            setTxStatus({ type: 'error', message: `❌ Voting process interrupted: ${err.message}` });
        } finally {
            setIsTxPending(false);
        }
    }, [accountAddress, peraWallet, pollData?.id, refreshPoll, refreshVoterState]);

    // Derived: is the poll currently active?
    const isPollActive =
        pollData &&
        pollData.pollActive === 1 &&
        pollData.endTime > Math.floor(Date.now() / 1000);

    // Countdown string
    const getCountdown = () => {
        if (!pollData) return '';
        const secs = pollData.endTime - Math.floor(Date.now() / 1000);
        if (secs <= 0) return 'Poll has ended';
        const d = Math.floor(secs / 86400);
        const h = Math.floor((secs % 86400) / 3600);
        const m = Math.floor((secs % 3600) / 60);
        const s = secs % 60;
        return `${d}d ${h}h ${m}m ${s}s`;
    };

    return {
        pollData,
        isLoading,
        voterStatus,
        isOptedIn,
        isTxPending,
        txStatus,
        isPollActive,
        getCountdown,
        optIn,
        castVote,
        refreshPoll,
    };
}
