import React, { useState, useEffect } from 'react';
import { blockchainFacade } from '../utils/blockchainFacade';

export default function PollSelector({ onSelect, type = 'vote' }) {
    const [polls, setPolls] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            const data = await blockchainFacade.fetchAllPolls();
            setPolls(data);
            setLoading(false);
        };
        load();
    }, []);

    if (loading) return <div className="spinner spinner-sm" style={{ margin: '20px auto' }} />;
    if (polls.length === 0) return <div className="glass-card" style={{ padding: 40, textAlign: 'center' }}>No active polls found.</div>;

    return polls.map(p => (
        <div key={p.id} className="glass-card" style={{ padding: 24, cursor: 'pointer', transition: 'transform 0.2s' }}
            onClick={() => onSelect(p.id)}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-4px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <span className="badge badge-active">Active</span>
                <span className="text-small text-muted">{new Date(p.createdAt).toLocaleDateString()}</span>
            </div>
            <h3 style={{ marginBottom: 12, fontSize: '1.1em' }}>{p.question}</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="text-small text-muted">{(p.options?.length || 0)} Options</span>
                <span className={`btn btn-sm ${type === 'vote' ? 'btn-primary' : 'btn-outline'}`}>
                    {type === 'vote' ? 'Vote Now' : 'View Results'}
                </span>
            </div>
        </div>
    ));
}
