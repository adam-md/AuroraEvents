import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function AdminCategories() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [editingCategory, setEditingCategory] = useState(null);
    const [editForm, setEditForm] = useState({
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
            // Get all events with their categories
            const eventsData = await api.getEvents();
            // Fetch full details for each event to get categories
            const eventsWithCategories = await Promise.all(
                eventsData.map(e => api.getEvent(e.id))
            );
            setEvents(eventsWithCategories);
        } catch (err) {
            setError('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (category) => {
        setEditingCategory(category);
        setEditForm({
            name: category.name,
            description: category.description || '',
            price: category.price.toString(),
            totalQuantity: category.totalQuantity.toString(),
        });
    };

    const handleCancelEdit = () => {
        setEditingCategory(null);
        setEditForm({ name: '', description: '', price: '', totalQuantity: '' });
    };

    const handleSaveEdit = async () => {
        setError('');
        setSuccess('');
        try {
            await api.updateCategory(editingCategory.id, {
                name: editForm.name,
                description: editForm.description,
                price: parseFloat(editForm.price),
                totalQuantity: parseInt(editForm.totalQuantity),
            });
            setSuccess('Category updated successfully!');
            setEditingCategory(null);
            loadEvents();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = async (categoryId, categoryName) => {
        if (!confirm(`Are you sure you want to delete "${categoryName}"? This will also delete all associated tickets.`)) {
            return;
        }
        setError('');
        setSuccess('');
        try {
            await api.deleteCategory(categoryId);
            setSuccess('Category deleted successfully');
            loadEvents();
        } catch (err) {
            setError(err.message);
        }
    };

    if (loading) return <LoadingSpinner />;

    // Flatten all categories with event info
    const allCategories = events.flatMap(event =>
        (event.ticketCategories || []).map(cat => ({
            ...cat,
            eventName: event.name,
            eventId: event.id,
        }))
    );

    return (
        <div className="container dashboard">
            <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1>Ticket Categories</h1>
                    <p className="page-subtitle">Manage pricing and availability</p>
                </div>
                <Link to="/admin" className="btn btn-secondary">
                    ← Back to Admin
                </Link>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {/* Categories Table */}
            <div className="glass-card" style={{ marginTop: '1.5rem' }}>
                {allCategories.length === 0 ? (
                    <div className="empty-state">
                        <p>No ticket categories found. Create events and add categories first.</p>
                        <Link to="/admin" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                            Go to Admin Dashboard
                        </Link>
                    </div>
                ) : (
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Event</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Available / Total</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {allCategories.map(category => (
                                <tr key={category.id}>
                                    <td>
                                        <strong>{category.eventName}</strong>
                                    </td>
                                    <td>
                                        {editingCategory?.id === category.id ? (
                                            <input
                                                type="text"
                                                className="form-input"
                                                value={editForm.name}
                                                onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                                                style={{ width: '150px' }}
                                            />
                                        ) : (
                                            <>
                                                {category.name}
                                                {category.description && (
                                                    <small style={{ display: 'block', color: 'var(--text-muted)' }}>
                                                        {category.description}
                                                    </small>
                                                )}
                                            </>
                                        )}
                                    </td>
                                    <td>
                                        {editingCategory?.id === category.id ? (
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0.01"
                                                className="form-input"
                                                value={editForm.price}
                                                onChange={e => setEditForm({ ...editForm, price: e.target.value })}
                                                style={{ width: '100px' }}
                                            />
                                        ) : (
                                            <span style={{ color: 'var(--accent)', fontWeight: '600' }}>
                                                ${category.price.toFixed(2)}
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        {editingCategory?.id === category.id ? (
                                            <input
                                                type="number"
                                                min="1"
                                                className="form-input"
                                                value={editForm.totalQuantity}
                                                onChange={e => setEditForm({ ...editForm, totalQuantity: e.target.value })}
                                                style={{ width: '80px' }}
                                            />
                                        ) : (
                                            <>
                                                <span className={category.availableQuantity < 10 ? 'text-danger' : ''}>
                                                    {category.availableQuantity}
                                                </span>
                                                {' / '}
                                                {category.totalQuantity}
                                            </>
                                        )}
                                    </td>
                                    <td>
                                        <div className="admin-actions">
                                            {editingCategory?.id === category.id ? (
                                                <>
                                                    <button
                                                        className="btn btn-primary btn-sm"
                                                        onClick={handleSaveEdit}
                                                    >
                                                        Save
                                                    </button>
                                                    <button
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={handleCancelEdit}
                                                    >
                                                        Cancel
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        className="btn btn-secondary btn-sm"
                                                        onClick={() => handleEditClick(category)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => handleDelete(category.id, category.name)}
                                                    >
                                                        Delete
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Quick Summary */}
            <div className="stats-grid" style={{ marginTop: '2rem' }}>
                <div className="stat-card glass-card">
                    <div className="stat-value">{allCategories.length}</div>
                    <div className="stat-label">Total Categories</div>
                </div>
                <div className="stat-card glass-card">
                    <div className="stat-value">
                        {allCategories.reduce((sum, c) => sum + c.availableQuantity, 0)}
                    </div>
                    <div className="stat-label">Available Tickets</div>
                </div>
                <div className="stat-card glass-card">
                    <div className="stat-value">
                        {allCategories.reduce((sum, c) => sum + c.totalQuantity, 0)}
                    </div>
                    <div className="stat-label">Total Tickets</div>
                </div>
            </div>
        </div>
    );
}
