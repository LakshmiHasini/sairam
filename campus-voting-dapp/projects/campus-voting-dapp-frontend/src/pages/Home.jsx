import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PollCard from '../components/PollCard';
import { fetchPollInfo } from '../utils/algorand';
import { APP_ID, ROUTES } from '../utils/constants';

const FEATURES = [
    { icon: '🔐', title: 'One Person, One Vote', desc: 'Each wallet can only vote once, enforced on-chain via Algorand smart contract.' },
    { icon: '🌐', title: 'Fully Transparent', desc: 'Every vote is recorded on Algorand Testnet — publicly verifiable by anyone.' },
    { icon: '🛡️', title: 'Sybil Resistant', desc: 'Optional campus token gating ensures only verified students can participate.' },
    { icon: '⚡', title: 'Near-Instant Results', desc: 'Votes settle in under 4 seconds on Algorand. Results update live.' },
];

export default function Home() {
    const [pollData, setPollData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPollInfo().then((data) => {
            setPollData(data);
            setLoading(false);
        });
    }, []);

    const totalVotes = pollData?.totalVotes || 0;
    const appIdDisplay = APP_ID > 0 ? APP_ID : '—';

    return (
        <div>
            {/* Hero */}
            <div className="hero fade-in-up">
                <div className="hero-eyebrow">
                    <span>⛓️</span> Powered by Algorand Testnet
                    {APP_ID > 0 && (
                        <span className="badge badge-algo" style={{ marginLeft: 8 }}>
                            App ID: {appIdDisplay}
                        </span>
                    )}
                </div>
                <h1 className="hero-title">
                    Decentralized Voting for{' '}
                    <span className="gradient-text">Campus Democracy</span>
                </h1>
                <p className="hero-subtitle">
                    Trustless, transparent, and tamper-proof elections powered by Algorand smart contracts.
                    Every vote counts. Every vote is verified.
                </p>
                <div className="hero-actions">
                    <Link to={ROUTES.VOTE} className="btn btn-primary btn-lg pulse-glow">
                        🗳️ Vote Now
                    </Link>
                    <Link to={ROUTES.RESULTS} className="btn btn-outline btn-lg">
                        📊 View Results
                    </Link>
                </div>
            </div>

            <div className="page" style={{ paddingTop: 0 }}>
                {/* Stats */}
                <div className="stats-row fade-in-up fade-in-up-delay-1">
                    {[
                        { value: totalVotes, label: 'Votes Cast' },
                        { value: pollData?.numOptions || 0, label: 'Poll Options' },
                        { value: APP_ID || '—', label: 'App ID (Testnet)' },
                        { value: '< 4s', label: 'Settlement Time' },
                    ].map(({ value, label }) => (
                        <div key={label} className="glass-card stat-card">
                            <div className="stat-number">{value}</div>
                            <div className="stat-label">{label}</div>
                        </div>
                    ))}
                </div>

                {/* Current Poll */}
                <div className="section-header fade-in-up fade-in-up-delay-2">
                    <h2 className="section-title">🗳️ Current Poll</h2>
                    <Link to={ROUTES.CREATE} className="btn btn-outline btn-sm">
                        + Create Poll
                    </Link>
                </div>
                {loading ? (
                    <div className="loading-screen" style={{ minHeight: 200 }}>
                        <div className="spinner spinner-lg" />
                        <p className="text-muted">Fetching from Algorand Testnet…</p>
                    </div>
                ) : pollData && pollData.pollActive === 1 ? (
                    <PollCard pollData={pollData} />
                ) : (
                    <div className="empty-state glass-card" style={{ padding: 48 }}>
                        <div className="empty-state-icon">🗳️</div>
                        <h3>No Active Poll</h3>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
                            {APP_ID === 0
                                ? 'Deploy the smart contract first and set VITE_APP_ID in frontend/.env'
                                : 'No poll is live yet. Create one to get started!'}
                        </p>
                        <Link to={ROUTES.CREATE} className="btn btn-primary" style={{ marginTop: 20 }}>
                            Create First Poll
                        </Link>
                    </div>
                )}

                {/* Feature Grid */}
                <div style={{ marginTop: 64 }}>
                    <h2 className="section-title" style={{ marginBottom: 8 }}>Why CampusVote?</h2>
                    <p className="text-muted" style={{ marginBottom: 32 }}>
                        Built on Algorand's fast, cheap, and green blockchain.
                    </p>
                    <div className="grid-2 fade-in-up fade-in-up-delay-3">
                        {FEATURES.map(({ icon, title, desc }) => (
                            <div key={title} className="glass-card" style={{ padding: 28 }}>
                                <div style={{ fontSize: 32, marginBottom: 12 }}>{icon}</div>
                                <h3 style={{ marginBottom: 8 }}>{title}</h3>
                                <p className="text-muted text-small">{desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* How it works */}
                <div style={{ marginTop: 64 }}>
                    <h2 className="section-title" style={{ marginBottom: 32 }}>How It Works</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {[
                            { step: '01', title: 'Connect your Pera Wallet', desc: 'Link your Algorand Testnet wallet. No sign-up required.' },
                            { step: '02', title: 'Opt-in to the poll', desc: 'One-time Algorand opt-in transaction allocates your local state slot.' },
                            { step: '03', title: 'Cast your vote', desc: 'Sign an ABI transaction calling vote() on the smart contract.' },
                            { step: '04', title: 'See results live', desc: 'Results update every 5 seconds from on-chain global state.' },
                        ].map(({ step, title, desc }) => (
                            <div key={step} className="glass-card" style={{ padding: 24, display: 'flex', gap: 24, alignItems: 'flex-start' }}>
                                <div style={{
                                    fontSize: 12, fontWeight: 700, color: 'var(--accent-primary)',
                                    background: 'rgba(99,102,241,0.12)', padding: '6px 12px',
                                    borderRadius: 'var(--radius-full)', whiteSpace: 'nowrap',
                                    border: '1px solid var(--border-accent)',
                                }}>
                                    {step}
                                </div>
                                <div>
                                    <h3 style={{ fontSize: 16, marginBottom: 4 }}>{title}</h3>
                                    <p className="text-muted text-small">{desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
