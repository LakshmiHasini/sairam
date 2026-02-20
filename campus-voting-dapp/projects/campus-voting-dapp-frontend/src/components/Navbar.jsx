import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { ROUTES } from '../utils/constants';

export default function Navbar() {
    const { isConnected, shortAddress, userRole, connect, disconnect } = useWallet();

    return (
        <nav className="navbar">
            <div className="navbar-inner">
                <Link to={ROUTES.HOME} className="navbar-logo">
                    <span className="navbar-logo-text">CampusVote</span>
                </Link>

                <ul className="navbar-nav">
                    <li>
                        <NavLink to={ROUTES.HOME} className={({ isActive }) => (isActive ? 'active' : '')}>Home</NavLink>
                    </li>
                    <li>
                        <NavLink to={ROUTES.VOTE} className={({ isActive }) => (isActive ? 'active' : '')}>Vote</NavLink>
                    </li>
                    <li>
                        <NavLink to={ROUTES.RESULTS} className={({ isActive }) => (isActive ? 'active' : '')}>Results</NavLink>
                    </li>
                    <li>
                        <NavLink to={ROUTES.AUDIT} className={({ isActive }) => (isActive ? 'active' : '')}>Audit</NavLink>
                    </li>
                    <li>
                        <NavLink to={ROUTES.CREATE} className={({ isActive }) => (isActive ? 'active' : '')}>Create Poll</NavLink>
                    </li>
                    {isConnected && (
                        <li>
                            <NavLink to={ROUTES.DASHBOARD} className={({ isActive }) => (isActive ? 'active' : '')}>Dashboard</NavLink>
                        </li>
                    )}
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
                        <Link
                            to={ROUTES.DASHBOARD}
                            className="btn btn-primary btn-reverse-hover btn-sm"
                        >
                            Dashboard Login
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
