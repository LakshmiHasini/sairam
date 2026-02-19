import React, { useState } from 'react';

export default function VoteOptions({ options, numOptions, voterStatus, onVote, isTxPending }) {
    const [selected, setSelected] = useState(null);
    const hasVoted = voterStatus > 0;

    const displayOptions = (options || []).slice(0, numOptions);

    const handleSubmit = () => {
        if (selected !== null && !hasVoted) onVote(selected + 1); // 1-indexed
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {displayOptions.map((label, i) => {
                const isVotedOption = hasVoted && voterStatus === i + 1;
                return (
                    <div
                        key={i}
                        className={`vote-option${selected === i || isVotedOption ? ' selected' : ''}`}
                        onClick={() => !hasVoted && setSelected(i)}
                        style={{ opacity: hasVoted && !isVotedOption ? 0.5 : 1 }}
                    >
                        <div className="vote-option-radio">
                            {(selected === i || isVotedOption) && (
                                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'white' }} />
                            )}
                        </div>
                        <span style={{ flex: 1 }}>{label}</span>
                        {isVotedOption && (
                            <span style={{ fontSize: 13, color: 'var(--accent-success)', fontWeight: 600 }}>
                                ✓ Your vote
                            </span>
                        )}
                    </div>
                );
            })}

            {!hasVoted && (
                <button
                    className="btn btn-primary btn-lg btn-full"
                    style={{ marginTop: 8 }}
                    onClick={handleSubmit}
                    disabled={selected === null || isTxPending}
                >
                    {isTxPending ? (
                        <>
                            <span className="spinner" />
                            Submitting vote…
                        </>
                    ) : (
                        '🗳️ Cast My Vote'
                    )}
                </button>
            )}
        </div>
    );
}
