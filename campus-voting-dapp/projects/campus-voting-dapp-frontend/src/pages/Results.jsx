import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import ResultsChart from '../components/ResultsChart';
import PollCard from '../components/PollCard';
import PollSelector from '../components/PollSelector'; // Added this import
import { ROUTES } from '../utils/constants';
import { blockchainFacade } from '../utils/blockchainFacade';

export default function Results() {
    const { pollId } = useParams();
    const navigate = useNavigate();
    const [pollData, setPollData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);

    const refresh = useCallback(async () => {
        if (!pollId) { // If no pollId is in the URL, we don't fetch specific poll data
            setPollData(null);
            setIsLoading(false);
            return;
        }
        const data = await blockchainFacade.fetchPollInfo(pollId);
        setPollData(data);
        setIsLoading(false);
        setLastUpdated(new Date().toLocaleTimeString());
    }, [pollId]);

    useEffect(() => {
        refresh();
        // Only set up interval if a pollId is present
        if (pollId) {
            const interval = setInterval(refresh, 5000);
            return () => clearInterval(interval);
        }
    }, [refresh, pollId]); // Added pollId to dependencies

    // APP_ID blocker removed for pure Supabase flow

    if (isLoading) {
        return (
            <div className="page">
                <div className="loading-screen">
                    <div className="spinner spinner-lg" />
                    <p className="text-muted">Fetching results from Algorand Testnet…</p>
                </div>
            </div>
        );
    }

    if (!pollData) {
        return (
            <div className="page">
                <div style={{ marginBottom: 32 }}>
                    <h1>Election Results</h1>
                    <p className="text-muted">Select an election to view real-time decentralized results.</p>
                </div>
                {isLoading ? (
                    <div className="loading-screen">
                        <div className="spinner spinner-lg" />
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
                        <PollSelector onSelect={(id) => navigate(`${ROUTES.RESULTS}/${id}`)} type="results" />
                    </div>
                )}
            </div>
        );
    }

    const { options, numOptions, votesA, votesB, votesC, votesD, totalVotes } = pollData;
    const votes = [votesA, votesB, votesC, votesD].slice(0, numOptions);
    const displayOptions = (options || []).slice(0, numOptions);
    const winnerIdx = votes.indexOf(Math.max(...votes));

    return (
        <div className="page">
            {/* Header */}
            <div style={{ marginBottom: 32 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8, flexWrap: 'wrap' }}>
                    <h1 style={{ fontSize: 'clamp(22px, 3vw, 32px)' }}>Live Results</h1>
                    <span className="badge badge-algo">Auto-refresh: 5s</span>
                </div>
                <p className="text-muted">{pollData.question}</p>
                {lastUpdated && (
                    <p className="text-small text-muted" style={{ marginTop: 6 }}>
                        Last updated: {lastUpdated}
                    </p>
                )}
            </div>

            {/* Winner Banner */}
            {totalVotes > 0 && (
                <div
                    className="glass-card"
                    style={{
                        padding: '20px 28px',
                        marginBottom: 28,
                        background: 'rgba(99,102,241,0.08)',
                        borderColor: 'rgba(99,102,241,0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 16,
                        flexWrap: 'wrap',
                    }}
                >
                    <span style={{ fontSize: 32 }}></span>
                    <div>
                        <p className="text-small text-muted">Currently Leading</p>
                        <p style={{ fontWeight: 700, fontSize: 20 }}>{displayOptions[winnerIdx]}</p>
                    </div>
                    <div style={{ marginLeft: 'auto', textAlign: 'right' }}>
                        <div className="stat-number" style={{ fontSize: 28 }}>{votes[winnerIdx]}</div>
                        <p className="text-small text-muted">
                            {totalVotes > 0 ? Math.round((votes[winnerIdx] / totalVotes) * 100) : 0}% of votes
                        </p>
                    </div>
                </div>
            )}

            {/* Charts */}
            <ResultsChart pollData={pollData} />

            {/* Detailed Breakdown */}
            <div className="glass-card" style={{ padding: 28, marginTop: 24 }}>
                <h3 style={{ marginBottom: 20 }}>Detailed Breakdown</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {displayOptions.map((label, i) => {
                        const pct = totalVotes > 0 ? Math.round((votes[i] / totalVotes) * 100) : 0;
                        const isLeading = i === winnerIdx && totalVotes > 0;
                        return (
                            <div key={i}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, alignItems: 'center' }}>
                                    <span style={{ fontWeight: isLeading ? 600 : 400 }}>
                                        {label}
                                        {isLeading && <span style={{ fontSize: 13, color: 'var(--accent-success)', marginLeft: 8 }}>Leading</span>}
                                    </span>
                                    <span style={{ fontWeight: 700 }}>
                                        {votes[i]} <span className="text-muted text-small">({pct}%)</span>
                                    </span>
                                </div>
                                <div className="progress-bar">
                                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="divider" />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="text-muted text-small">Total votes cast</span>
                    <span style={{ fontWeight: 700 }}>{totalVotes}</span>
                </div>
            </div>

            {/* Summary Card */}
            <div className="glass-card" style={{ padding: 28, marginTop: 24 }}>
                <h3 style={{ marginBottom: 16 }}>Poll Details</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(200px,1fr))', gap: 16 }}>
                    {[
                        { label: 'App ID', value: pollData.appId || 'N/A' },
                        { label: 'Network', value: 'Algorand Virtual Ledger' },
                        { label: 'Options', value: numOptions },
                        { label: 'Identiy Sync', value: 'Active' },
                        { label: 'Status', value: pollData.pollActive === 1 ? 'Active' : 'Ended' },
                    ].map(({ label, value }) => (
                        <div key={label}>
                            <p className="text-small text-muted">{label}</p>
                            <p style={{ fontWeight: 600, marginTop: 2 }}>{value}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
