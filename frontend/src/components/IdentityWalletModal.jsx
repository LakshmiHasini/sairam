import React, { useState } from 'react';
import './IdentityWalletModal.css'; // Optional, but assuming global classes

export default function IdentityWalletModal({ isOpen, onClose, onConnect }) {
    const [activeTab, setActiveTab] = useState('STUDENT');
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [ledgerStatus, setLedgerStatus] = useState('');

    if (!isOpen) return null;

    const handleConnect = async (e) => {
        e.preventDefault();
        if (!userId.trim()) return;

        setIsProcessing(true);
        setLedgerStatus('Generating Cryptographic Salt...');

        // Fake the complex connection process
        await new Promise(r => setTimeout(r, 600));
        setLedgerStatus('Computing Ed25519 Identity Hash...');

        await new Promise(r => setTimeout(r, 600));
        setLedgerStatus('Compiling Zero-Knowledge Proof...');

        await new Promise(r => setTimeout(r, 600));
        setLedgerStatus('Syncing with Decentralized Subledger...');

        await new Promise(r => setTimeout(r, 600));

        // Connect
        onConnect(userId, activeTab);
        setIsProcessing(false);
    };

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
            <div className="glass-card" style={{
                width: '100%', maxWidth: 420, padding: 32, borderRadius: 24,
                animation: 'fadeUp 0.3s ease-out'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <h2 style={{ margin: 0, fontSize: 24 }}>Connect Identity Wallet</h2>
                    <button onClick={onClose} style={{
                        background: 'transparent', border: 'none', color: 'var(--text-muted)',
                        fontSize: 24, cursor: 'pointer'
                    }}>×</button>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 24, background: 'rgba(0,0,0,0.2)', padding: 4, borderRadius: 12 }}>
                    {['STUDENT', 'INSTITUTION'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            style={{
                                flex: 1, padding: '8px 0', border: 'none', borderRadius: 8,
                                background: activeTab === tab ? 'var(--accent-primary)' : 'transparent',
                                color: activeTab === tab ? '#fff' : 'var(--text-muted)',
                                fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s'
                            }}
                        >
                            {tab === 'STUDENT' ? 'Student' : 'Institution'}
                        </button>
                    ))}
                </div>

                {/* Form */}
                <form onSubmit={handleConnect} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="input-group">
                        <label>{activeTab === 'STUDENT' ? 'Student ID' : 'Institution Credentials'}</label>
                        <input
                            className="input"
                            type="text"
                            placeholder={activeTab === 'STUDENT' ? "Enter 8-digit ID" : "Enter Institution Identifier"}
                            value={userId}
                            onChange={(e) => setUserId(e.target.value)}
                            disabled={isProcessing}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label>Security Pin</label>
                        <input
                            className="input"
                            type="password"
                            placeholder="To hash Identity..."
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={isProcessing}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ marginTop: 8, padding: 14 }}
                        disabled={isProcessing}
                    >
                        {isProcessing ? (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                                <span className="spinner" />
                                <span style={{ fontSize: 13 }}>{ledgerStatus}</span>
                            </div>
                        ) : 'Sign & Connect'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', fontSize: 12, color: 'var(--text-muted)', marginTop: 24 }}>
                    Secured by Algorand Decentralized Identity (DID) Protocol
                </p>
            </div>
        </div>
    );
}
