import React, { useEffect, useState, useCallback } from 'react';
import AuditTable from '../components/AuditTable';
import { fetchVoteTransactions } from '../utils/algorand';
import { APP_ID } from '../utils/constants';

export default function Audit() {
    const [transactions, setTransactions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [limit, setLimit] = useState(25);
    const [lastUpdated, setLastUpdated] = useState(null);

    const refresh = useCallback(async () => {
        const txns = await fetchVoteTransactions(limit);
        setTransactions(txns);
        setIsLoading(false);
        setLastUpdated(new Date().toLocaleTimeString());
    }, [limit]);

    useEffect(() => {
        refresh();
        const interval = setInterval(refresh, 15000);
        return () => clearInterval(interval);
    }, [refresh]);

    return (
        <div className="page">
            {/* Header */}
            <div style={{ marginBottom: 32 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8, flexWrap: 'wrap' }}>
                    <h1>🔍 Vote Audit Trail</h1>
                    <span className="badge badge-algo">Transparent &amp; Anonymous</span>
                </div>
                <p className="text-muted">
                    Every vote is secured and verifiable on the Decentralized Subledger. Voter identities are cryptographically hashed
                    to short wallet addresses — no unencrypted personal data is ever stored.
                </p>
                {lastUpdated && (
                    <p className="text-small text-muted" style={{ marginTop: 8 }}>
                        Last refreshed: {lastUpdated} · Auto-updates every 15s
                    </p>
                )}
            </div>

            {/* Info Cards */}
            <div className="stats-row" style={{ marginBottom: 28 }}>
                {[
                    { icon: '🔒', title: 'Privacy', desc: 'Only wallet address is logged — no names' },
                    { icon: '⛓️', title: 'Immutable', desc: 'Votes cannot be deleted or changed' },
                    { icon: '🌐', title: 'Public', desc: 'Anyone can verify Subledger hashes' },
                    { icon: '🔢', title: 'Total Found', desc: `${transactions.length} transactions` },
                ].map(({ icon, title, desc }) => (
                    <div key={title} className="glass-card" style={{ padding: 20 }}>
                        <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{title}</div>
                        <div className="text-muted" style={{ fontSize: 12, marginTop: 4 }}>{desc}</div>
                    </div>
                ))}
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20, flexWrap: 'wrap' }}>
                <div className="input-group" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <label style={{ whiteSpace: 'nowrap' }}>Show last:</label>
                    <select
                        className="input"
                        style={{ width: 90 }}
                        value={limit}
                        onChange={(e) => setLimit(Number(e.target.value))}
                    >
                        {[10, 25, 50, 100].map((n) => (
                            <option key={n} value={n}>{n}</option>
                        ))}
                    </select>
                </div>
                <button className="btn btn-outline btn-sm" onClick={refresh}>
                    🔄 Refresh
                </button>
                {APP_ID > 0 && (
                    <a
                        href={`https://testnet.algoexplorer.io/application/${APP_ID}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm"
                    >
                        🔗 View on Algoexplorer
                    </a>
                )}
            </div>

            {/* Table */}
            <div className="glass-card" style={{ padding: '0 0 8px' }}>
                <AuditTable transactions={transactions} isLoading={isLoading} />
            </div>

            {/* Disclaimer */}
            <div className="alert alert-info" style={{ marginTop: 20 }}>
                ℹ️ Transactions shown are secured via Zero-Knowledge Proofs on the Decentralized Consensus Bridge.
                This includes all identity handshakes, vote commits, and admin commands.
            </div>
        </div>
    );
}
