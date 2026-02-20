import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

export default function PollCard({ pollData, showLink = true }) {
    if (!pollData) return null;

    const {
        question,
        options,
        numOptions,
        votesA,
        votesB,
        votesC,
        votesD,
        totalVotes,
        endTime,
        pollActive,
        tokenId,
    } = pollData;

    const limit = Number(numOptions) || 0;
    const votes = [votesA || 0, votesB || 0, votesC || 0, votesD || 0].slice(0, limit);
    const displayOptions = (options || []).slice(0, limit);
    const now = Math.floor(Date.now() / 1000);
    const isActive = pollActive === 1 && endTime > now;

    const pct = (v) =>
        totalVotes > 0 ? Math.round((v / totalVotes) * 100) : 0;

    const secsLeft = endTime - now;
    const countdown = (() => {
        if (secsLeft <= 0) return 'Ended';
        const d = Math.floor(secsLeft / 86400);
        const h = Math.floor((secsLeft % 86400) / 3600);
        const m = Math.floor((secsLeft % 3600) / 60);
        if (d > 0) return `${d}d ${h}h left`;
        if (h > 0) return `${h}h ${m}m left`;
        return `${m}m left`;
    })();

    return (
        <div className="glass-card poll-card">
            <div className="poll-card-header">
                <div>
                    <p className="poll-question">{question || 'No active poll'}</p>
                    <div className="poll-meta">
                        <span>{isActive ? <span className="dot-active" /> : <span className="dot-ended" />} {isActive ? 'Active' : 'Ended'}</span>
                        <span>{countdown}</span>
                        <span>{totalVotes} vote{totalVotes !== 1 ? 's' : ''}</span>
                        {tokenId > 0 && <span>Token-gated</span>}
                    </div>
                </div>
                <span className={`badge ${isActive ? 'badge-active' : 'badge-ended'}`}>
                    {isActive ? 'Live' : 'Ended'}
                </span>
            </div>

            <div className="poll-options-preview">
                {displayOptions.map((label, i) => (
                    <div key={i} className="poll-option-bar">
                        <span className="poll-option-label" title={label}>{label || `Option ${i + 1}`}</span>
                        <div className="poll-option-track">
                            <div className="poll-option-fill" style={{ width: `${pct(votes[i])}%` }} />
                        </div>
                        <span className="poll-option-pct">{pct(votes[i])}%</span>
                    </div>
                ))}
            </div>

            {showLink && (
                <div style={{ marginTop: 20 }}>
                    <Link
                        to={isActive ? ROUTES.VOTE : ROUTES.RESULTS}
                        className="btn btn-primary btn-sm"
                    >
                        {isActive ? 'Vote Now' : 'See Results'}
                    </Link>
                </div>
            )}
        </div>
    );
}
