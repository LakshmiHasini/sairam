import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PollCard from '../components/PollCard';
import { useWallet } from '../hooks/useWallet';
import { ROUTES } from '../utils/constants';
import { blockchainFacade } from '../utils/blockchainFacade';

const FEATURES = [
    { icon: '', title: 'One Person, One Vote', desc: 'Each wallet can only vote once, enforced on-chain via Algorand smart contracts for total fairness.' },
    { icon: '', title: 'Fully Transparent', desc: 'Every vote is recorded on Algorand Testnet — publicly verifiable and auditable by anyone, anytime.' },
    { icon: '', title: 'Sybil Resistant', desc: 'Identity verification via campus tokens ensures only verified students can participate in elections.' },
    { icon: '', title: 'Near-Instant Results', desc: 'Votes settle in under 4 seconds on Algorand. Real-time results update as soon as a block is confirmed.' },
    { icon: '', title: 'Low Carbon Footprint', desc: 'Algorand is carbon-negative, ensuring your campus elections are powered by sustainable technology.' },
    { icon: '', title: 'Community Auditable', desc: 'The ledger is open for public scrutiny, ensuring that no central authority can modify the outcome.' },
];

export default function Home() {
    const { isConnected, connect, isConnecting } = useWallet();
    const navigate = useNavigate();
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const data = await blockchainFacade.fetchAllPolls();
                setPolls(data);
            } catch (err) {
                console.error('Error in Home load:', err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const pollsCount = polls.length;
    const votesCount = polls.reduce((acc, p) => acc + (p.totalVotes || 0), 0);

    return (
        <div>
            {/* Hero */}
            <div className="hero fade-in-up">
                <h1 className="hero-title">
                    Decentralized Voting <br />
                    <span className="gradient-text">for Campus Democracy</span>
                </h1>
                <p className="hero-subtitle">
                    Trustless, transparent, and tamper-proof elections powered by Algorand smart contracts.
                    Every vote counts. Every vote is verified.
                </p>
            </div>

            <div className="page" style={{ paddingTop: 0, marginTop: -40 }}>
                {/* Login Sidebar / Split UI on Home */}
                {!isConnected && (
                    <div style={{ marginBottom: 64 }} className="fade-in-up">
                        <div style={{ textAlign: 'center', marginBottom: 32 }}>
                            <h2 className="section-title" style={{ fontSize: '2.5em', fontWeight: 'bold' }}>Login</h2>
                            <p className="text-muted">Select your role to securely connect and authenticate via Pera Wallet.</p>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 48 }}>
                            {/* Student Card */}
                            <div className="glass-card" style={{ padding: 32, display: 'flex', flexDirection: 'column' }}>
                                <h3 style={{ marginBottom: 8, fontSize: '1.4em', fontWeight: 'bold' }}>Student Login</h3>
                                <p className="text-muted text-small" style={{ marginBottom: 20 }}>
                                    Connect your wallet to participate in active elections. Your identity remains private, but your vote is cryptographically secured.
                                </p>
                                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {['View active polls', 'Vote (only once)', 'View results', 'Audit votes'].map(item => (
                                        <li key={item} style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--accent-primary)' }} />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <button className="btn btn-primary-outline btn-full" style={{ marginTop: 'auto' }} onClick={() => connect('STUDENT')} disabled={isConnecting}>
                                    Login as Student
                                </button>
                            </div>

                            {/* Institution Card */}
                            <div className="glass-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                                <h3 style={{ marginBottom: 8, fontSize: '1.4em', fontWeight: 'bold' }}>Institution Login</h3>
                                <p className="text-muted text-small" style={{ marginBottom: 20 }}>
                                    Access administrative tools. Deploy smart contracts, configure election rules, and monitor real-time Subledger analytics.
                                </p>
                                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    {['Deploy smart contracts', 'Create polls', 'Set eligibility rules', 'End poll early (if needed)', 'View participation analytics'].map(item => (
                                        <li key={item} style={{ fontSize: 13, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'var(--accent-success)' }} />
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                                <button className="btn btn-success-outline btn-full" style={{ marginTop: 'auto' }} onClick={() => connect('INSTITUTION')} disabled={isConnecting}>
                                    Login as Institution
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                <div className="stats-row fade-in-up fade-in-up-delay-1">
                    {[
                        { value: votesCount, label: 'Votes Cast' },
                        { value: polls.length, label: 'Active Polls' },
                        { value: '< 4s', label: 'Settlement Time' },
                    ].map(({ value, label }) => (
                        <div key={label} className="glass-card stat-card">
                            <div className="stat-number">{value}</div>
                            <div className="stat-label">{label}</div>
                        </div>
                    ))}
                </div>

                {/* Active Polls List */}
                <div className="section-header fade-in-up" style={{ marginTop: 40 }}>
                    <h2 className="section-title">Active Elections</h2>
                    <Link to={ROUTES.CREATE} className="btn btn-outline btn-sm">
                        + Create Election
                    </Link>
                </div>

                {loading ? (
                    <div className="loading-screen" style={{ minHeight: 200 }}>
                        <div className="spinner spinner-lg" />
                        <p className="text-muted">Fetching live elections from Decentralized Sync Layer…</p>
                    </div>
                ) : polls.length > 0 ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24 }}>
                        {polls.map(poll => (
                            <div key={poll.id} className="glass-card" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                                    <span className="badge badge-active">Live</span>
                                    <span className="text-small text-muted">{new Date(poll.createdAt || Date.now()).toLocaleDateString()}</span>
                                </div>
                                <h3 style={{ marginBottom: 12, fontSize: '1.2em' }}>{poll.question}</h3>
                                <div style={{ marginBottom: 20, flex: 1 }}>
                                    {poll.options.slice(0, 3).map((opt, i) => (
                                        <div key={i} style={{ fontSize: 13, marginBottom: 4, color: 'var(--text-secondary)' }}>
                                            • {opt}
                                        </div>
                                    ))}
                                    {poll.options.length > 3 && <div className="text-small text-muted">+{poll.options.length - 3} more</div>}
                                </div>
                                <div style={{ display: 'flex', gap: 12 }}>
                                    <Link to={`${ROUTES.VOTE}/${poll.id}`} className="btn btn-primary btn-sm" style={{ flex: 1, textAlign: 'center' }}>
                                        Vote Now
                                    </Link>
                                    <Link to={`${ROUTES.RESULTS}/${poll.id}`} className="btn btn-outline btn-sm" style={{ flex: 1, textAlign: 'center' }}>
                                        Results
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state glass-card" style={{ padding: 48 }}>
                        <h3>No Active Poll</h3>
                        <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
                            No poll is live yet. Create one to get started!
                        </p>
                        <Link to={ROUTES.CREATE} className="btn btn-primary btn-reverse-hover" style={{ marginTop: 20 }}>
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
                    <h2 className="section-title" style={{ marginBottom: 32 }}>How It Works?</h2>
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
