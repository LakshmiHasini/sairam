import React from 'react';

function shortAddress(addr) {
    if (!addr) return '–';
    return `${addr.slice(0, 8)}…${addr.slice(-6)}`;
}

function formatTime(unix) {
    if (!unix) return '–';
    return new Date(unix * 1000).toLocaleString();
}

export default function AuditTable({ transactions, isLoading }) {
    if (isLoading) {
        return (
            <div className="loading-screen">
                <div className="spinner spinner-lg" />
                <p className="text-muted">Loading audit trail…</p>
            </div>
        );
    }

    if (!transactions || transactions.length === 0) {
        return (
            <div className="empty-state">
                <div className="empty-state-icon"></div>
                <h3>No transactions yet</h3>
                <p>Vote transactions will appear here once the poll receives votes.</p>
            </div>
        );
    }

    return (
        <div style={{ overflowX: 'auto' }}>
            <table className="audit-table">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Tx ID</th>
                        <th>Voter (Anon)</th>
                        <th>Round</th>
                        <th>Time</th>
                    </tr>
                </thead>
                <tbody>
                    {transactions.map((tx, i) => (
                        <tr key={tx.id}>
                            <td style={{ color: 'var(--text-muted)' }}>{i + 1}</td>
                            <td>
                                {tx.id ? (
                                    <a
                                        href={`https://testnet.algoexplorer.io/tx/${tx.id}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mono"
                                        style={{ color: 'var(--accent-primary)', textDecoration: 'none' }}
                                        title={tx.id}
                                    >
                                        {tx.id.slice(0, 14)}…
                                    </a>
                                ) : '–'}
                            </td>
                            <td className="mono" style={{ color: 'var(--text-secondary)' }}>
                                {shortAddress(tx.sender)}
                            </td>
                            <td style={{ color: 'var(--text-secondary)' }}>
                                {tx.confirmedRound ? `#${tx.confirmedRound.toLocaleString()}` : '–'}
                            </td>
                            <td style={{ color: 'var(--text-muted)' }}>
                                {formatTime(tx.roundTime)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
