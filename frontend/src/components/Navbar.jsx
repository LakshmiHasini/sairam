import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { ROUTES } from '../utils/constants';
import IdentityWalletModal from './IdentityWalletModal';

export default function Navbar() {
    const { isConnected, shortAddress, userRole, isConnecting, processLogin, disconnect } = useWallet();
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to={ROUTES.HOME} className="navbar-logo">
                    <div className="navbar-logo-icon">🗳️</div>
                    <span className="navbar-logo-text">CampusVote</span>
                </Link>

                <ul className="navbar-nav">
                    {[
                        { to: ROUTES.HOME, label: 'Home', roles: ['STUDENT', 'INSTITUTION', 'ALL'] },
                        { to: ROUTES.VOTE, label: 'Vote', roles: ['STUDENT', 'ALL'] },
                        { to: ROUTES.RESULTS, label: 'Results', roles: ['STUDENT', 'INSTITUTION', 'ALL'] },
                        { to: ROUTES.AUDIT, label: 'Audit', roles: ['STUDENT', 'ALL'] },
                        { to: ROUTES.CREATE, label: 'Create Poll', roles: ['INSTITUTION', 'ALL'] },
                    ].filter(link => {
                        if (!userRole) return true; // Show all if not logged in (they will be prompted to login)
                        return link.roles.includes(userRole);
                    }).map(({ to, label }) => (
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
                                {userRole === 'INSTITUTION' && (
                                    <span style={{ marginLeft: 8, background: 'var(--accent-warning)', color: '#000', padding: '2px 6px', borderRadius: 4, fontSize: 10, fontWeight: 'bold' }}>
                                        INSTITUTION
                                    </span>
                                )}
                            </div>
                            <button className="btn btn-outline btn-sm" onClick={disconnect}>
                                Disconnect
                            </button>
                        </div>
                    ) : (
                        <button
                            className="btn btn-primary btn-sm"
                            onClick={() => setIsModalOpen(true)}
                            disabled={isConnecting}
                        >
                            {isConnecting ? (
                                <>
                                    <span className="spinner" style={{ width: 14, height: 14 }} />
                                    Connecting…
                                </>
                            ) : (
                                '🔗 Connect Identity Wallet'
                            )}
                        </button>
                    )}
                </div>
            </div>

            <IdentityWalletModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onConnect={(userId, role) => {
                    processLogin(userId, role);
                    setIsModalOpen(false);
                }}
            />
        </nav>
    );
}
