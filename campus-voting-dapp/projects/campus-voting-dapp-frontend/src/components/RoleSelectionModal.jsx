import React from 'react';

export default function RoleSelectionModal({ isOpen, onClose, onSelectRole }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay" style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
            <div className="glass-card" style={{
                width: '100%', maxWidth: 400, padding: 32, borderRadius: 24,
                animation: 'fadeIn 0.2s ease-out'
            }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <h2 style={{ margin: 0, fontSize: 24 }}>Select Your Role</h2>
                    <button onClick={onClose} style={{
                        background: 'transparent', border: 'none', color: 'var(--text-muted)',
                        fontSize: 24, cursor: 'pointer'
                    }}>×</button>
                </div>
                <p className="text-muted" style={{ marginBottom: 24 }}>
                    Are you logging in to vote as a student, or to manage polls as an institution? We will connect your Pera Wallet next.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <button
                        className="btn btn-outline"
                        style={{ padding: '16px', fontSize: 16, textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12 }}
                        onClick={() => onSelectRole('STUDENT')}
                    >
                        <span style={{ fontSize: 24 }}></span>
                        <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>Student</div>
                            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Vote on active campus polls</div>
                        </div>
                    </button>

                    <button
                        className="btn btn-outline"
                        style={{ padding: '16px', fontSize: 16, textAlign: 'left', display: 'flex', alignItems: 'center', gap: 12 }}
                        onClick={() => onSelectRole('INSTITUTION')}
                    >
                        <span style={{ fontSize: 24 }}></span>
                        <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>Institution</div>
                            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>Create and manage polls</div>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    );
}
