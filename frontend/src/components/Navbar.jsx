import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { ROUTES } from '../utils/constants';

export default function Navbar() {
    const { isConnected, shortAddress, isConnecting, connect, disconnect } = useWallet();

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to={ROUTES.HOME} className="navbar-logo">
                    <div className="navbar-logo-icon">🗳️</div>
                    <span className="navbar-logo-text">CampusVote</span>
                </Link>

                <ul className="navbar-nav">
                    {[
                        { to: ROUTES.HOME, label: 'Home' },
                        { to: ROUTES.VOTE, label: 'Vote' },
                        { to: ROUTES.RESULTS, label: 'Results' },
                        { to: ROUTES.AUDIT, label: 'Audit' },
                        { to: ROUTES.CREATE, label: 'Create Poll' },
                    ].map(({ to, label }) => (
                        <li key={to}>
                            <NavLink
                                to={to}
                                className={({ isActive }) => (isActive ? 'active' : '')}
                            >
                                {label}
                            </NavLink>
                        </li>
                    ))}
                </ul>

                <div className="navbar-actions">
                    {isConnected ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 8,
                                    padding: '8px 14px',
                                    borderRadius: 'var(--radius-full)',
                                    background: 'rgba(16,185,129,0.1)',
                                    border: '1px solid rgba(16,185,129,0.3)',
                                    fontSize: 13,
                                    fontWeight: 600,
                                    color: 'var(--accent-success)',
                                }}
                            >
                                <span className="dot-active" />
                                {shortAddress}
                            </div>
                            <button className="btn btn-outline btn-sm" onClick={disconnect}>
                                Disconnect
                            </button>
                        </div>
                    ) : (
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={connect}
                            disabled={isConnecting}
                        >
                            {isConnecting ? (
                                <>
                                    <span className="spinner" style={{ width: 14, height: 14 }} />
                                    Connecting…
                                </>
                            ) : (
                                '🔗 Connect Wallet'
                            )}
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
}
