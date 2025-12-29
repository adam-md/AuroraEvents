import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminTickets() {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [filter, setFilter] = useState('all'); // all, valid, used
    const [search, setSearch] = useState('');

    useEffect(() => {
        loadTickets();
    }, []);

    const loadTickets = async () => {
        try {
            const data = await api.getAllTickets();
            setTickets(data);
        } catch (err) {
            setError('Failed to load tickets');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (ticketId, currentStatus) => {
        setError('');
        setSuccess('');
        try {
            await api.updateTicketStatus(ticketId, !currentStatus);
            setSuccess(`Ticket status updated to ${!currentStatus ? 'Used' : 'Valid'}`);
            loadTickets();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = async (ticketId) => {
        if (!confirm('Are you sure you want to delete this ticket? This will refund one ticket to the available pool.')) {
            return;
        }
        setError('');
        setSuccess('');
        try {
            await api.deleteTicket(ticketId);
            setSuccess('Ticket deleted successfully');
            loadTickets();
        } catch (err) {
            setError(err.message);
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

    const filteredTickets = tickets.filter(ticket => {
        // Filter by status
        if (filter === 'valid' && ticket.used) return false;
        if (filter === 'used' && !ticket.used) return false;

        // Filter by search
        if (search) {
            const searchLower = search.toLowerCase();
            return (
                ticket.eventName?.toLowerCase().includes(searchLower) ||
                ticket.categoryName?.toLowerCase().includes(searchLower) ||
                ticket.qrCode?.toLowerCase().includes(searchLower)
            );
        }
        return true;
    });

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container dashboard">
            <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1>Ticket Management</h1>
                    <p className="page-subtitle">View, update, or delete tickets</p>
                </div>
                <Link to="/admin" className="btn btn-secondary">
                    ← Back to Admin
                </Link>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {/* Filters */}
            <div className="glass-card" style={{ marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                        className={`btn ${filter === 'all' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                        onClick={() => setFilter('all')}
                    >
                        All ({tickets.length})
                    </button>
                    <button
                        className={`btn ${filter === 'valid' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                        onClick={() => setFilter('valid')}
                    >
                        Valid ({tickets.filter(t => !t.used).length})
                    </button>
                    <button
                        className={`btn ${filter === 'used' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                        onClick={() => setFilter('used')}
                    >
                        Used ({tickets.filter(t => t.used).length})
                    </button>
                </div>
                <input
                    type="text"
                    className="form-input"
                    placeholder="Search by event, category, or QR code..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{ maxWidth: '300px', flex: 1 }}
                />
            </div>

            {/* Tickets Table */}
            <div className="glass-card">
                {filteredTickets.length === 0 ? (
                    <div className="empty-state">
                        <p>No tickets found matching your criteria.</p>
                    </div>
                ) : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Event</th>
                                <th>Category</th>
                                <th>QR Code</th>
                                <th>Created</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTickets.map(ticket => (
                                <tr key={ticket.id}>
                                    <td>#{ticket.id}</td>
                                    <td>
                                        <strong>{ticket.eventName}</strong>
                                        <br />
                                        <small style={{ color: 'var(--text-muted)' }}>{ticket.venue}</small>
                                    </td>
                                    <td>{ticket.categoryName}</td>
                                    <td>
                                        <code style={{ fontSize: '0.8rem', background: 'var(--bg-card)', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>
                                            {ticket.qrCode}
                                        </code>
                                    </td>
                                    <td>{formatDate(ticket.createdAt)}</td>
                                    <td>
                                        <span className={`ticket-status ${ticket.used ? 'used' : 'valid'}`}>
                                            {ticket.used ? 'Used' : 'Valid'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="admin-actions">
                                            <button
                                                className={`btn btn-sm ${ticket.used ? 'btn-secondary' : 'btn-accent'}`}
                                                onClick={() => handleToggleStatus(ticket.id, ticket.used)}
                                                title={ticket.used ? 'Mark as Valid' : 'Mark as Used'}
                                            >
                                                {ticket.used ? 'Unmark' : 'Mark Used'}
                                            </button>
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleDelete(ticket.id)}
                                                title="Delete ticket"
                                            >
                                                Delete
                                            </button>
                                        </div>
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
