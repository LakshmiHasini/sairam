import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { useVoting } from '../hooks/useVoting';
import VoteOptions from '../components/VoteOptions';
import PollSelector from '../components/PollSelector';
import { blockchainFacade } from '../utils/blockchainFacade';
import { ROUTES } from '../utils/constants';

export default function Vote() {
    const navigate = useNavigate();
    const { pollId } = useParams();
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
    } = useVoting(accountAddress, peraWallet, pollId);

    const [allPolls, setAllPolls] = useState([]);
    const [loadingAll, setLoadingAll] = useState(false);

    const [countdown, setCountdown] = useState('');
    useEffect(() => {
        const t = setInterval(() => setCountdown(getCountdown()), 1000);
        return () => clearInterval(t);
    }, [getCountdown]);

    // APP_ID check removed for pure Supabase flow

    // ── Wallet not connected ──────────────────────────────────────────────
    if (!isConnected) {
        return (
            <div className="page">
                <div className="wallet-card glass-card">
                    <div className="wallet-icon"></div>
                    <h2 style={{ fontSize: '1.4em', marginBottom: 8 }}>Please login to student dashboard to vote.</h2>
                    <p className="text-muted" style={{ margin: '0 0 28px', fontWeight: 'bold' }}>
                        Authentication Required
                    </p>
                    <button
                        className="btn btn-primary-outline btn-lg btn-full"
                        onClick={() => connect('STUDENT')}
                        disabled={isConnecting}
                    >
                        {isConnecting ? (
                            <>
                                <span className="spinner" />
                                Connecting…
                            </>
                        ) : (
                            'Student Login'
                        )}
                    </button>
                </div>
            </div>
        );
    }

    // ── Loading ───────────────────────────────────────────────────────────
    if (isLoading) {
        return (
            <div className="page">
                <div className="loading-screen">
                    <div className="spinner spinner-lg" />
                    <p className="text-muted">Synchronizing with Decentralized Ledger…</p>
                </div>
            </div>
        );
    }

    // ── No active poll selected or found ─────────────────────────────────
    if (!pollData) {
        return (
            <div className="page">
                <div style={{ marginBottom: 32 }}>
                    <h1>Select an Election to Vote</h1>
                    <p className="text-muted">Choose from the active polls below to cast your decentralized vote.</p>
                </div>

                {isLoading ? (
                    <div className="loading-screen">
                        <div className="spinner spinner-lg" />
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
                        {/* We reuse fetchAllPolls here if needed, but for simplicity let's just show a "Go back" msg if pollId was invalid, or fetch all if it was missing */}
                        <PollSelector onSelect={(id) => navigate(`${ROUTES.VOTE}/${id}`)} type="vote" />
                    </div>
                )}
            </div>
        );
    }

    const { question, options, numOptions, tokenId } = pollData;

    return (
        <div className="page">
            {/* Header */}
            <div style={{ marginBottom: 32 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <span className="badge badge-active">Live</span>
                    {tokenId > 0 && (
                        <span className="badge badge-pending">Token-Gated (ASA {tokenId})</span>
                    )}
                </div>
                <h1 style={{ fontSize: 'clamp(22px, 3vw, 32px)', marginBottom: 12 }}>{question}</h1>
                <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                    <span className="text-muted text-small">{countdown}</span>
                    <span className="text-muted text-small">{pollData.totalVotes} votes so far</span>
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
                    This poll requires you hold ASA ID {tokenId} to vote.
                </div>
            )}

            <div style={{ maxWidth: 560 }}>
                {/* Step 1: Opt-in */}
                {!isOptedIn && voterStatus === 0 && (
                    <div className="glass-card" style={{ padding: 28, marginBottom: 24 }}>
                        <h3 style={{ marginBottom: 8 }}>Step 1: Opt-in to Poll</h3>
                        <p className="text-muted text-small" style={{ marginBottom: 20 }}>
                            Before voting, you must opt-in to the app contract. This is a one-time transaction that
                            allocates your local state slot on-chain.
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
                                'Opt-in to Vote'
                            )}
                        </button>
                    </div>
                )}

                {/* Step 2: Vote */}
                {(isOptedIn || voterStatus > 0) && (
                    <div className="glass-card" style={{ padding: 28 }}>
                        <h3 style={{ marginBottom: 4 }}>
                            {voterStatus > 0 ? 'Your Vote is Recorded' : 'Step 2: Cast Your Vote'}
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
                                Select your choice and sign the transaction in Pera Wallet.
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
