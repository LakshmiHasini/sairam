import { useState, useEffect, useCallback } from 'react';
import {
    fetchPollInfo,
    checkOptedIn,
    checkVoterStatus,
    buildOptInTxn,
    buildVoteTxn,
    signAndSendTxn,
} from '../utils/algorand';
import { APP_ID } from '../utils/constants';

export function useVoting(accountAddress, peraWallet) {
    const [pollData, setPollData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [voterStatus, setVoterStatus] = useState(0); // 0 = not voted
    const [isOptedIn, setIsOptedIn] = useState(false);
    const [isTxPending, setIsTxPending] = useState(false);
    const [txStatus, setTxStatus] = useState(null); // { type: 'success'|'error', message }

    const refreshPoll = useCallback(async () => {
        const data = await fetchPollInfo();
        setPollData(data);
        setIsLoading(false);
    }, []);

    const refreshVoterState = useCallback(async () => {
        if (!accountAddress) {
            setIsOptedIn(false);
            setVoterStatus(0);
            return;
        }
        const [optedIn, voted] = await Promise.all([
            checkOptedIn(accountAddress),
            checkVoterStatus(accountAddress),
        ]);
        setIsOptedIn(optedIn);
        setVoterStatus(voted);
    }, [accountAddress]);

    // Initial load
    useEffect(() => {
        refreshPoll();
    }, [refreshPoll]);

    // Auto-refresh every 5 seconds
    useEffect(() => {
        const interval = setInterval(refreshPoll, 5000);
        return () => clearInterval(interval);
    }, [refreshPoll]);

    // Refresh voter state when address changes
    useEffect(() => {
        refreshVoterState();
    }, [accountAddress, refreshVoterState]);

    const optIn = useCallback(async () => {
        if (!accountAddress || !peraWallet) return;
        setIsTxPending(true);
        setTxStatus(null);
        try {
            const txn = await buildOptInTxn(accountAddress);
            await signAndSendTxn(txn, peraWallet, accountAddress);
            setIsOptedIn(true);
            setTxStatus({ type: 'success', message: '✅ Opted in! You can now vote.' });
        } catch (err) {
            setTxStatus({ type: 'error', message: `❌ Opt-in failed: ${err.message}` });
        } finally {
            setIsTxPending(false);
        }
    }, [accountAddress, peraWallet]);

    const castVote = useCallback(async (option) => {
        if (!accountAddress || !peraWallet) return;
        setIsTxPending(true);
        setTxStatus(null);
        try {
            const txn = await buildVoteTxn(accountAddress, option);
            const { txId } = await signAndSendTxn(txn, peraWallet, accountAddress);
            setVoterStatus(option);
            setTxStatus({
                type: 'success',
                message: `✅ Vote cast! Tx: ${txId.slice(0, 12)}...`,
            });
            await refreshPoll();
            await refreshVoterState();
        } catch (err) {
            setTxStatus({ type: 'error', message: `❌ Vote failed: ${err.message}` });
        } finally {
            setIsTxPending(false);
        }
    }, [accountAddress, peraWallet, refreshPoll, refreshVoterState]);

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
