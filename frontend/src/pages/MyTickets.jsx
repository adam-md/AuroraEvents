import { useState, useEffect } from 'react';
import api from '../api/client';
import TicketCard from '../components/TicketCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Link } from 'react-router-dom';

export default function MyTickets() {
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadPurchases();
    }, []);

    const loadPurchases = async () => {
        try {
            const data = await api.getPurchases();
            // Load full details for each purchase to get QR codes
            const purchasesWithDetails = await Promise.all(
                data.map(p => api.getPurchase(p.id))
            );
            setPurchases(purchasesWithDetails);
        } catch (error) {
            console.error('Failed to load tickets:', error);
        } finally {
            setLoading(false);
        }
    };

    const allTickets = purchases.flatMap(p => p.tickets || []);

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container dashboard">
            <div className="page-header">
                <h1 className="page-title">My Tickets</h1>
                <p className="page-subtitle">All your purchased tickets with QR codes</p>
            </div>

            {allTickets.length === 0 ? (
                <div className="empty-state glass-card">
                    <div className="empty-state-icon">🎫</div>
                    <h3>No tickets yet</h3>
                    <p>Browse events and purchase tickets to see them here.</p>
                    <Link to="/events" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                        Browse Events
                    </Link>
                </div>
            ) : (
                <div className="tickets-grid">
                    {allTickets.map(ticket => (
                        <TicketCard key={ticket.id} ticket={ticket} />
                    ))}
                </div>
            )}
        </div>
    );
}
