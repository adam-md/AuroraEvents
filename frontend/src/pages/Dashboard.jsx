import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
    const { user } = useAuth();
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ totalTickets: 0, totalSpent: 0 });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const purchasesData = await api.getPurchases();
            setPurchases(purchasesData);

            // Calculate stats
            let totalTickets = 0;
            let totalSpent = 0;
            purchasesData.forEach(p => {
                totalTickets += p.tickets?.length || 0;
                totalSpent += parseFloat(p.totalAmount) || 0;
            });
            setStats({ totalTickets, totalSpent });
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="dashboard container">
            <div className="dashboard-header">
                <h1>Welcome back, {user?.firstName}! 👋</h1>
                <p className="page-subtitle">Here's an overview of your activity</p>
            </div>

            {/* Stats */}
            <div className="stats-grid">
                <div className="stat-card glass-card">
                    <div className="stat-value">{stats.totalTickets}</div>
                    <div className="stat-label">Total Tickets</div>
                </div>
                <div className="stat-card glass-card">
                    <div className="stat-value">{purchases.length}</div>
                    <div className="stat-label">Purchases</div>
                </div>
                <div className="stat-card glass-card">
                    <div className="stat-value">${stats.totalSpent.toFixed(2)}</div>
                    <div className="stat-label">Total Spent</div>
                </div>
                <div className="stat-card glass-card">
                    <div className="stat-value">🎫</div>
                    <div className="stat-label">
                        <Link to="/my-tickets" style={{ color: 'var(--primary)' }}>View Tickets</Link>
                    </div>
                </div>
            </div>

            {/* Recent Purchases */}
            <div className="glass-card" style={{ marginTop: '2rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h3>Recent Purchases</h3>
                    <Link to="/my-tickets" className="btn btn-secondary btn-sm">View All Tickets</Link>
                </div>

                {purchases.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🎟️</div>
                        <p>No purchases yet. Start by browsing events!</p>
                        <Link to="/events" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                            Browse Events
                        </Link>
                    </div>
                ) : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Date</th>
                                <th>Tickets</th>
                                <th>Total</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {purchases.slice(0, 5).map(purchase => (
                                <tr key={purchase.id}>
                                    <td>#{purchase.id}</td>
                                    <td>{formatDate(purchase.purchasedAt)}</td>
                                    <td>{purchase.tickets?.length || 0} tickets</td>
                                    <td style={{ color: 'var(--accent)', fontWeight: '600' }}>
                                        ${parseFloat(purchase.totalAmount).toFixed(2)}
                                    </td>
                                    <td>
                                        <Link to={`/my-tickets`} className="btn btn-secondary btn-sm">
                                            View
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
