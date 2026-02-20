import React, { useEffect, useState } from 'react';
import { useWallet } from '../hooks/useWallet';
import { useVoting } from '../hooks/useVoting';
import VoteOptions from '../components/VoteOptions';
import { APP_ID } from '../utils/constants';

export default function Vote() {
    const { accountAddress, isConnected, isConnecting, connect, peraWallet } = useWallet();
    const {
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
    } = useVoting(accountAddress, peraWallet);

    const [countdown, setCountdown] = useState('');
    useEffect(() => {
        const t = setInterval(() => setCountdown(getCountdown()), 1000);
        return () => clearInterval(t);
    }, [getCountdown]);

    // ── Not configured ────────────────────────────────────────────────────
    if (APP_ID === 0) {
        return (
            <div className="page">
                <div className="wallet-card glass-card">
                    <div className="wallet-icon">⚙️</div>
                    <h2>App Not Configured</h2>
                    <p className="text-muted" style={{ marginTop: 12 }}>
                        No App ID found. Please deploy the smart contract and set{' '}
                        <code style={{ color: 'var(--accent-primary)' }}>VITE_APP_ID</code> in{' '}
                        <code>frontend/.env</code>.
                    </p>
                </div>
            </div>
        );
    }

    // ── Wallet not connected ──────────────────────────────────────────────
    if (!isConnected) {
        return (
            <div className="page">
                <div className="wallet-card glass-card">
                    <div className="wallet-icon">🔗</div>
                    <h2>Connect Your Identity Wallet</h2>
                    <p className="text-muted" style={{ margin: '12px 0 28px' }}>
                        Please use the "Connect Wallet" button in the navigation bar to verify your identity and vote.
                    </p>
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="page">
                <div className="loading-screen">
                    <div className="spinner spinner-lg" />
                    <p className="text-muted">Syncing Decentralized State Ledger…</p>
                </div>
            </div>
        );
    }

    // ── No active poll ────────────────────────────────────────────────────
    if (!pollData || pollData.pollActive !== 1) {
        return (
            <div className="page">
                <div className="wallet-card glass-card">
                    <div className="wallet-icon">🗳️</div>
                    <h2>No Active Poll</h2>
                    <p className="text-muted" style={{ marginTop: 12 }}>
                        There is no poll running right now. Check back later!
                    </p>
                </div>
            </div>
        );
    }

    const { question, options, numOptions, tokenId } = pollData;

    return (
        <div className="page">
            {/* Header */}
            <div style={{ marginBottom: 32 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <span className="badge badge-active">🟢 Live</span>
                    {tokenId > 0 && (
                        <span className="badge badge-pending">🔒 Token-Gated (ASA {tokenId})</span>
                    )}
                </div>
                <h1 style={{ fontSize: 'clamp(22px, 3vw, 32px)', marginBottom: 12 }}>{question}</h1>
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                    <span className="text-muted text-small">⏱ {countdown}</span>
                    <span className="text-muted text-small">🗳 {pollData.totalVotes} votes so far</span>
                </div>
            </div>

            {/* Tx Status Banner */}
            {txStatus && (
                <div className={`alert ${txStatus.type === 'success' ? 'alert-success' : 'alert-error'}`}
                    style={{ marginBottom: 24 }}>
                    {txStatus.message}
                </div>
            )}

            {/* Token gate notice */}
            {tokenId > 0 && (
                <div className="token-gate-notice" style={{ marginBottom: 24 }}>
                    ⚠️ This poll requires you hold ASA ID {tokenId} to vote.
                </div>
            )}

            <div style={{ maxWidth: 560 }}>
                {/* Step 1: Opt-in */}
                {!isOptedIn && voterStatus === 0 && (
                    <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
                        <h3 style={{ marginBottom: 8 }}>Step 1: Opt-in to Poll</h3>
                        <p className="text-muted text-small" style={{ marginBottom: 20 }}>
                            Before voting, you must initiate a Zero-Knowledge connection to the consensus layer. This is a one-time cryptographic handshake.
                        </p>
                        <button
                            className="btn btn-primary btn-full"
                            onClick={optIn}
                            disabled={isTxPending}
                        >
                            {isTxPending ? (
                                <>
                                    <span className="spinner" />
                                    Processing…
                                </>
                            ) : (
                                '✅ Initiate Subledger Handshake'
                            )}
                        </button>
                    </div>
                )}

                {/* Step 2: Vote */}
                {(isOptedIn || voterStatus > 0) && (
                    <div className="glass-card" style={{ padding: 28 }}>
                        <h3 style={{ marginBottom: 4 }}>
                            {voterStatus > 0 ? '✅ Your Vote is Recorded' : 'Step 2: Cast Your Vote'}
                        </h3>
                        {voterStatus > 0 && (
                            <p className="text-muted text-small" style={{ marginBottom: 16 }}>
                                You voted for <strong style={{ color: 'var(--accent-success)' }}>
                                    {options[voterStatus - 1]}
                                </strong>. Your vote is permanently recorded on-chain.
                            </p>
                        )}
                        {voterStatus === 0 && (
                            <p className="text-muted text-small" style={{ marginBottom: 20 }}>
                                Select your choice securely. Your vote will be encrypted on the DLT.
                            </p>
                        )}
                        <VoteOptions
                            options={options}
                            numOptions={numOptions}
                            voterStatus={voterStatus}
                            onVote={castVote}
                            isTxPending={isTxPending}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
