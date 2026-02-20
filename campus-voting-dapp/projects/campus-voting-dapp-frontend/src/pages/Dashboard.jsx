import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { ROUTES } from '../utils/constants';
import { supabase } from '../utils/supabaseClient';

export default function Dashboard() {
    const { isConnected, accountAddress, userRole, connect, disconnect, isConnecting } = useWallet();
    const navigate = useNavigate();
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        if (isConnected && accountAddress) {
            const fetchProfile = async () => {
                const tableName = userRole === 'STUDENT' ? 'students' : 'institutions';
                const { data, error } = await supabase
                    .from(tableName)
                    .select('*')
                    .eq('address', accountAddress)
                    .single();
                if (data) setProfile(data);
            };
            fetchProfile();
        }
    }, [isConnected, accountAddress, userRole]);

    // If already logged in, show a simple dashboard
    if (isConnected) {
        return (
            <div className="page" style={{ maxWidth: 800, margin: '0 auto' }}>
                <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>
                    <h1 style={{ marginBottom: 12 }}>
                        Welcome to your {userRole === 'STUDENT' ? 'Student' : 'Institution'} Dashboard
                    </h1>
                    <p className="text-muted" style={{ marginBottom: 12 }}>
                        You are authenticated via the Algorand Decentralized Identity Protocol.
                    </p>
                    {profile && (
                        <div style={{ marginBottom: 32, fontSize: 13, color: 'var(--text-secondary)' }}>
                            <span style={{ marginRight: 16 }}>Member since: {new Date(profile.created_at).toLocaleDateString()}</span>
                            <span>Last sync: {new Date(profile.last_login).toLocaleString()}</span>
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
                        {userRole === 'STUDENT' && (
                            <>
                                <button className="btn btn-primary" onClick={() => navigate(ROUTES.VOTE)}>
                                    Vote on Live Polls
                                </button>
                                <button className="btn btn-outline" onClick={() => navigate(ROUTES.AUDIT)}>
                                    Audit Ledger
                                </button>
                            </>
                        )}
                        {userRole === 'INSTITUTION' && (
                            <>
                                <button className="btn btn-primary" onClick={() => navigate(ROUTES.CREATE)}>
                                    Create New Poll
                                </button>
                                <button className="btn btn-outline" onClick={() => navigate(ROUTES.RESULTS)}>
                                    View Analytics
                                </button>
                            </>
                        )}
                        <button className="btn btn-outline" style={{ borderColor: 'var(--accent-error)', color: 'var(--accent-error)' }} onClick={disconnect}>
                            Disconnect Wallet
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // Split screen login UI
    return (
        <div className="page" style={{ paddingTop: 40, maxWidth: 1000, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 40 }}>
                <h1 style={{ fontSize: 'clamp(28px, 4vw, 42px)', marginBottom: 16 }}>
                    Select Your Role to Enter
                </h1>
                <p className="text-muted">
                    Choose how you want to interact with the CampusVote platform. Both roles require a Pera Wallet connection to sign your identity on-chain.
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 48 }}>

                {/* Student Sidebar / Card */}
                <div className="glass-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', height: '100%', position: 'relative', overflow: 'hidden' }}>
                    <h2 style={{ marginBottom: 12 }}>Student Login</h2>
                    <p className="text-muted" style={{ marginBottom: 24 }}>
                        Connect your wallet to participate in active elections. Your identity remains private, but your vote is cryptographically secured and immutable.
                    </p>
                    <ul style={{ paddingLeft: 20, marginBottom: 24, color: 'var(--text-secondary)', fontSize: 14 }}>
                        <li style={{ marginBottom: 8 }}>View active polls</li>
                        <li style={{ marginBottom: 8 }}>Vote (only once)</li>
                        <li style={{ marginBottom: 8 }}>View results</li>
                        <li style={{ marginBottom: 8 }}>Audit votes</li>
                    </ul>
                    <button
                        className="btn btn-primary-outline btn-lg btn-full"
                        style={{ marginTop: 'auto' }}
                        onClick={() => connect('STUDENT')}
                        disabled={isConnecting}
                    >
                        {isConnecting ? 'Connecting...' : 'Login as Student'}
                    </button>
                </div>

                {/* Institution Sidebar / Card */}
                <div className="glass-card" style={{ padding: 32, display: 'flex', flexDirection: 'column', height: '100%', position: 'relative', overflow: 'hidden', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                    <h2 style={{ marginBottom: 12 }}>Institution Login</h2>
                    <p className="text-muted" style={{ marginBottom: 24 }}>
                        Access administrative tools. Deploy smart contracts, configure election rules, and monitor real-time Subledger analytics.
                    </p>
                    <ul style={{ paddingLeft: 20, marginBottom: 24, color: 'var(--text-secondary)', fontSize: 14 }}>
                        <li style={{ marginBottom: 8 }}>Deploy smart contracts</li>
                        <li style={{ marginBottom: 8 }}>Create polls</li>
                        <li style={{ marginBottom: 8 }}>Set eligibility rules</li>
                        <li style={{ marginBottom: 8 }}>End poll early (if needed)</li>
                        <li style={{ marginBottom: 8 }}>View participation analytics</li>
                    </ul>
                    <button
                        className="btn btn-success-outline btn-lg btn-full"
                        style={{ marginTop: 'auto' }}
                        onClick={() => connect('INSTITUTION')}
                        disabled={isConnecting}
                    >
                        {isConnecting ? 'Connecting...' : 'Login as Institution'}
                    </button>
                </div>

            </div>
        </div>
    );
}
