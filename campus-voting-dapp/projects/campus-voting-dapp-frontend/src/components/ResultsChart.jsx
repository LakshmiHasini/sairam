import React from 'react';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from 'recharts';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd'];

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div
                style={{
                    background: '#0f1023',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 8,
                    padding: '10px 16px',
                    fontSize: 13,
                }}
            >
                <p style={{ color: '#94a3b8', marginBottom: 4 }}>{label}</p>
                <p style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 16 }}>
                    {payload[0].value} vote{payload[0].value !== 1 ? 's' : ''}
                </p>
            </div>
        );
    }
    return null;
};

export default function ResultsChart({ pollData }) {
    if (!pollData) return null;

    const { options, numOptions, votesA, votesB, votesC, votesD, totalVotes } = pollData;

    const votes = [votesA, votesB, votesC, votesD].slice(0, numOptions);
    const displayOptions = (options || []).slice(0, numOptions);

    const data = displayOptions.map((label, i) => ({
        name: label.length > 14 ? label.slice(0, 12) + '…' : label,
        fullName: label,
        votes: votes[i] || 0,
        pct: totalVotes > 0 ? Math.round(((votes[i] || 0) / totalVotes) * 100) : 0,
    }));

    return (
        <div className="chart-grid">
            {/* Bar Chart */}
            <div className="glass-card chart-container">
                <h3 className="chart-title">📊 Vote Distribution</h3>
                <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis
                            dataKey="name"
                            tick={{ fill: '#94a3b8', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <YAxis
                            tick={{ fill: '#94a3b8', fontSize: 12 }}
                            axisLine={false}
                            tickLine={false}
                        />
                        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                        <Bar dataKey="votes" radius={[6, 6, 0, 0]}>
                            {data.map((_, i) => (
                                <Cell key={i} fill={COLORS[i % COLORS.length]} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>

            {/* Pie Chart */}
            <div className="glass-card chart-container">
                <h3 className="chart-title">🍕 Vote Share</h3>
                {totalVotes === 0 ? (
                    <div
                        style={{
                            height: 240,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: 'var(--text-muted)',
                            fontSize: 14,
                        }}
                    >
                        No votes yet
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height={240}>
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={55}
                                outerRadius={85}
                                paddingAngle={3}
                                dataKey="votes"
                                nameKey="name"
                            >
                                {data.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value, name) => [`${value} votes`, name]}
                                contentStyle={{
                                    background: '#0f1023',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    borderRadius: 8,
                                    fontSize: 13,
                                }}
                            />
                            <Legend
                                iconType="circle"
                                iconSize={8}
                                wrapperStyle={{ fontSize: 12, color: '#94a3b8' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}
