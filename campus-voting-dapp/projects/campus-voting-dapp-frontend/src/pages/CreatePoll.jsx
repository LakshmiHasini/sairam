import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '../hooks/useWallet';
import { ROUTES } from '../utils/constants';
import { supabase } from '../utils/supabaseClient';
import { blockchainFacade } from '../utils/blockchainFacade';

const DURATION_OPTIONS = [
    { label: '1 hour', secs: 3600 },
    { label: '6 hours', secs: 21600 },
    { label: '12 hours', secs: 43200 },
    { label: '1 day', secs: 86400 },
    { label: '3 days', secs: 259200 },
    { label: '7 days', secs: 604800 },
];

export default function CreatePoll() {
    const navigate = useNavigate();
    const { accountAddress, isConnected, isConnecting, connect, peraWallet } = useWallet();

    const [question, setQuestion] = useState('');
    const [options, setOptions] = useState(['', '', '', '']);
    const [numOptions, setNumOptions] = useState(2);
    const [durationSecs, setDurationSecs] = useState(86400);
    const [tokenId, setTokenId] = useState('');
    const [useTokenGate, setUseTokenGate] = useState(false);

    const [isTxPending, setIsTxPending] = useState(false);
    const [txStatus, setTxStatus] = useState(null);

    const setOption = (i, val) => {
        const next = [...options];
        next[i] = val;
        setOptions(next);
    };

    const handleCreate = async () => {
        if (!accountAddress) return;
        if (!question.trim()) return setTxStatus({ type: 'error', message: 'Question cannot be empty.' });
        for (let i = 0; i < numOptions; i++) {
            if (!options[i].trim()) return setTxStatus({ type: 'error', message: `Option ${i + 1} cannot be empty.` });
        }

        setIsTxPending(true);
        setTxStatus(null);
        try {
            // Simulated facade call
            const txn = await blockchainFacade.buildCreatePollTxn(accountAddress, {
                question: question.trim(),
                options: options.slice(0, numOptions),
                durationSecs,
                tokenId: useTokenGate ? parseInt(tokenId) || 0 : 0,
            });
            const { txId } = await blockchainFacade.signAndSendTxn(txn, peraWallet, accountAddress);

            // Sync with Supabase (Decentralized Sync Layer)
            const { error } = await supabase
                .from('polls')
                .insert({
                    creator_address: accountAddress,
                    question: question.trim(),
                    options: options.slice(0, numOptions),
                    duration_secs: durationSecs,
                    token_id: useTokenGate ? parseInt(tokenId) || 0 : 0,
                    app_id: Math.floor(Math.random() * 10000), // Random facade App ID
                    is_active: true
                });

            if (error) {
                console.error('Error syncing poll to Supabase:', error);
            }

            setTxStatus({ type: 'success', message: `[Protocol Sync] Poll deployed to Ledger! Tx: ${txId.slice(0, 14)}…` });
            setTimeout(() => navigate(ROUTES.VOTE), 2000);
        } catch (err) {
            setTxStatus({ type: 'error', message: `Deployment Failed: ${err.message}` });
        } finally {
            setIsTxPending(false);
        }
    };


    if (!isConnected) {
        return (
            <div className="page">
                <div className="wallet-card glass-card">
                    <div className="wallet-icon"></div>
                    <h2 style={{ fontSize: '1.4em', marginBottom: 8 }}>Please login to institution dashboard to create polls.</h2>
                    <p className="text-muted" style={{ margin: '0 0 28px', fontWeight: 'bold' }}>
                        Authentication Required
                    </p>
                    <button
                        className="btn btn-success-outline btn-lg btn-full"
                        onClick={() => connect('INSTITUTION')}
                        disabled={isConnecting}
                    >
                        {isConnecting ? (
                            <>
                                <span className="spinner" />
                                Connecting…
                            </>
                        ) : (
                            'Institution Login'
                        )}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <div style={{ marginBottom: 32 }}>
                <h1 style={{ fontSize: 'clamp(22px,3vw,32px)', marginBottom: 8 }}>Create a Poll</h1>
                <p className="text-muted">Fill in the details below. This will call <code>create_poll()</code> on the smart contract.</p>
            </div>

            <div className="glass-card form-card">
                <div className="form-grid">
                    {/* Question */}
                    <div className="input-group">
                        <label>Poll Question *</label>
                        <input
                            className="input"
                            placeholder="e.g. Which tech stack should our hackathon use?"
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            maxLength={200}
                        />
                        <span className="text-small text-muted" style={{ textAlign: 'right' }}>{question.length}/200</span>
                    </div>

                    {/* Number of options */}
                    <div className="input-group">
                        <label>Number of Options</label>
                        <select className="input" value={numOptions} onChange={(e) => setNumOptions(Number(e.target.value))}>
                            {[2, 3, 4].map((n) => <option key={n} value={n}>{n} options</option>)}
                        </select>
                    </div>

                    {/* Options */}
                    <div>
                        <p className="form-section-title" style={{ marginBottom: 12 }}>Answer Options</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {Array.from({ length: numOptions }).map((_, i) => (
                                <div className="input-group" key={i}>
                                    <label>Option {i + 1} *</label>
                                    <input
                                        className="input"
                                        placeholder={`Option ${i + 1}`}
                                        value={options[i]}
                                        onChange={(e) => setOption(i, e.target.value)}
                                        maxLength={80}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Duration */}
                    <div className="input-group">
                        <label>Poll Duration</label>
                        <select className="input" value={durationSecs} onChange={(e) => setDurationSecs(Number(e.target.value))}>
                            {DURATION_OPTIONS.map(({ label, secs }) => (
                                <option key={secs} value={secs}>{label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Token gating */}
                    <div>
                        <p className="form-section-title" style={{ marginBottom: 12 }}>Voter Eligibility</p>
                        <div
                            style={{
                                display: 'flex', alignItems: 'center', gap: 12,
                                padding: '14px 18px', borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--border)', cursor: 'pointer',
                                background: useTokenGate ? 'rgba(245,158,11,0.06)' : 'var(--bg-card)',
                                borderColor: useTokenGate ? 'rgba(245,158,11,0.3)' : 'var(--border)',
                            }}
                            onClick={() => setUseTokenGate(!useTokenGate)}
                        >
                            <div style={{
                                width: 20, height: 20, borderRadius: 4, border: '2px solid',
                                borderColor: useTokenGate ? 'var(--accent-warning)' : 'var(--text-muted)',
                                background: useTokenGate ? 'var(--accent-warning)' : 'transparent',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0,
                            }}>
                                {useTokenGate && <span style={{ color: 'white', fontSize: 13, fontWeight: 700 }}></span>}
                            </div>
                            <div>
                                <div style={{ fontWeight: 500 }}>Require Campus Token (ASA)</div>
                                <div className="text-small text-muted">Only holders of a specific Algorand ASA can vote</div>
                            </div>
                        </div>
                        {useTokenGate && (
                            <div className="input-group" style={{ marginTop: 12 }}>
                                <label>ASA Token ID</label>
                                <input
                                    className="input"
                                    placeholder="e.g. 123456789"
                                    value={tokenId}
                                    onChange={(e) => setTokenId(e.target.value)}
                                    type="number"
                                    min="1"
                                />
                            </div>
                        )}
                    </div>

                    {/* Status */}
                    {txStatus && (
                        <div className={`alert ${txStatus.type === 'success' ? 'alert-success' : 'alert-error'}`}>
                            {txStatus.message}
                        </div>
                    )}

                    {/* Submit */}
                    <button
                        className="btn btn-primary btn-lg btn-full"
                        onClick={handleCreate}
                        disabled={isTxPending}
                    >
                        {isTxPending ? (
                            <><span className="spinner" /> Creating Poll…</>
                        ) : (
                            'Create Poll on Algorand'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}
