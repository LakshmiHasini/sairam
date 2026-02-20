import React from 'react';

export default function Footer() {
    return (
        <footer className="footer" style={{ marginTop: 64, padding: '48px 24px', borderTop: '1px solid var(--border-light)', textAlign: 'center' }}>
            <div className="container" style={{ maxWidth: 1200, margin: '0 auto' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32, textAlign: 'left', marginBottom: 48 }}>
                    <div>
                        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 16, color: 'var(--text-primary)' }}>CampusVote</h3>
                        <p className="text-muted" style={{ fontSize: '0.9rem', lineHeight: 1.6 }}>
                            The next generation of decentralized governance for students. Powered by Algorand and Supabase.
                        </p>
                    </div>
                    <div>
                        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>Quick Links</h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.9rem' }}>
                            <li style={{ marginBottom: 8 }}><a href="/" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Home</a></li>
                            <li style={{ marginBottom: 8 }}><a href="/dashboard" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Dashboard</a></li>
                            <li style={{ marginBottom: 8 }}><a href="/audit" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Audit Trail</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>Resources</h4>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '0.9rem' }}>
                            <li style={{ marginBottom: 8 }}><a href="https://algorand.co" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Algorand Developer Portal</a></li>
                            <li style={{ marginBottom: 8 }}><a href="https://perawallet.app" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Pera Wallet</a></li>
                            <li style={{ marginBottom: 8 }}><a href="https://testnet.algoexplorer.io" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-secondary)', textDecoration: 'none' }}>Testnet Explorer</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>Community</h4>
                        <div style={{ display: 'flex', gap: 16 }}>
                            <a href="#" className="btn-icon" style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>GitHub</a>
                            <a href="#" className="btn-icon" style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>Discord</a>
                        </div>
                    </div>
                </div>
                <div style={{ borderTop: '1px solid var(--border-light)', paddingTop: 24 }}>
                    <p className="text-muted" style={{ fontSize: '0.8rem' }}>
                        &copy; {new Date().getFullYear()} CampusVote. Built with ❤️ for Campus Democracy.
                    </p>
                </div>
            </div>
        </footer>
    );
}
