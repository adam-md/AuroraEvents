import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminDashboard() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [eventForm, setEventForm] = useState({
        name: '',
        description: '',
        venue: '',
        eventDate: '',
        imageUrl: '',
    });

    const [categoryForm, setCategoryForm] = useState({
        name: '',
        description: '',
        price: '',
        totalQuantity: '',
    });

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        try {
            const data = await api.getEvents();
            setEvents(data);
        } catch (error) {
            console.error('Failed to load events:', error);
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

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        setError('');

        try {
            await api.createEvent({
                ...eventForm,
                eventDate: new Date(eventForm.eventDate).toISOString(),
            });
            setSuccess('Event created successfully!');
            setShowModal(false);
            setEventForm({ name: '', description: '', venue: '', eventDate: '', imageUrl: '' });
            loadEvents();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        setError('');

        try {
            await api.createCategory(selectedEvent.id, {
                name: categoryForm.name,
                description: categoryForm.description,
                price: parseFloat(categoryForm.price),
                totalQuantity: parseInt(categoryForm.totalQuantity),
            });
            setSuccess('Ticket category added!');
            setShowCategoryModal(false);
            setCategoryForm({ name: '', description: '', price: '', totalQuantity: '' });
            loadEvents();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDeleteEvent = async (id) => {
        if (!confirm('Are you sure you want to delete this event?')) return;

        try {
            await api.deleteEvent(id);
            setSuccess('Event deleted');
            loadEvents();
        } catch (err) {
            setError(err.message);
        }
    };

    const openCategoryModal = (event) => {
        setSelectedEvent(event);
        setShowCategoryModal(true);
    };

    if (loading) return <LoadingSpinner />;

    return (
        <div className="container dashboard">
            <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1>Admin Dashboard</h1>
                    <p className="page-subtitle">Manage events and ticket categories</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <Link to="/admin/categories" className="btn btn-secondary">
                        Manage Categories
                    </Link>
                    <Link to="/admin/tickets" className="btn btn-secondary">
                        Manage Tickets
                    </Link>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        + Create Event
                    </button>
                </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {/* Events Table */}
            <div className="glass-card" style={{ marginTop: '2rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>All Events</h3>

                {events.length === 0 ? (
                    <div className="empty-state">
                        <p>No events yet. Create your first event!</p>
                    </div>
                ) : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Event</th>
                                <th>Date</th>
                                <th>Venue</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {events.map(event => (
                                <tr key={event.id}>
                                    <td>
                                        <strong>{event.name}</strong>
                                    </td>
                                    <td>{formatDate(event.eventDate)}</td>
                                    <td>{event.venue}</td>
                                    <td>
                                        <span className={`badge ${event.active ? 'badge-active' : 'badge-inactive'}`}>
                                            {event.active ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="admin-actions">
                                            <button
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => openCategoryModal(event)}
                                            >
                                                + Tickets
                                            </button>
                                            <button
                                                className="btn btn-danger btn-sm"
                                                onClick={() => handleDeleteEvent(event.id)}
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

            {/* Create Event Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Create New Event</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateEvent}>
                            <div className="modal-body">
                                <div className="form-group">
                                    <label className="form-label">Event Name *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={eventForm.name}
                                        onChange={e => setEventForm({ ...eventForm, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <textarea
                                        className="form-input"
                                        rows="3"
                                        value={eventForm.description}
                                        onChange={e => setEventForm({ ...eventForm, description: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Venue *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        value={eventForm.venue}
                                        onChange={e => setEventForm({ ...eventForm, venue: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Date & Time *</label>
                                    <input
                                        type="datetime-local"
                                        className="form-input"
                                        value={eventForm.eventDate}
                                        onChange={e => setEventForm({ ...eventForm, eventDate: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Create Event
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Create Category Modal */}
            {showCategoryModal && (
                <div className="modal-overlay" onClick={() => setShowCategoryModal(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Add Ticket Category</h3>
                            <button className="modal-close" onClick={() => setShowCategoryModal(false)}>×</button>
                        </div>
                        <form onSubmit={handleCreateCategory}>
                            <div className="modal-body">
                                <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                    Adding to: <strong>{selectedEvent?.name}</strong>
                                </p>
                                <div className="form-group">
                                    <label className="form-label">Category Name *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="e.g., VIP, General Admission"
                                        value={categoryForm.name}
                                        onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        placeholder="Optional description"
                                        value={categoryForm.description}
                                        onChange={e => setCategoryForm({ ...categoryForm, description: e.target.value })}
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                                    <div className="form-group">
                                        <label className="form-label">Price ($) *</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            className="form-input"
                                            value={categoryForm.price}
                                            onChange={e => setCategoryForm({ ...categoryForm, price: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Total Quantity *</label>
                                        <input
                                            type="number"
                                            min="1"
                                            className="form-input"
                                            value={categoryForm.totalQuantity}
                                            onChange={e => setCategoryForm({ ...categoryForm, totalQuantity: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setShowCategoryModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Add Category
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
