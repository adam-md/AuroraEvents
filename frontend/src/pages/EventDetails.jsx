import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

export default function EventDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();

    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [purchasing, setPurchasing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadEvent();
    }, [id]);

    const loadEvent = async () => {
        try {
            const data = await api.getEvent(id);
            setEvent(data);
            if (data.ticketCategories?.length > 0) {
                setSelectedCategory(data.ticketCategories[0]);
            }
        } catch (error) {
            console.error('Failed to load event:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const handlePurchase = async () => {
        if (!isAuthenticated()) {
            navigate('/login');
            return;
        }

        if (!selectedCategory) return;

        setPurchasing(true);
        setError('');
        setSuccess('');

        try {
            await api.purchaseTickets([
                { categoryId: selectedCategory.id, quantity }
            ]);
            setSuccess('Tickets purchased successfully! Check your tickets page.');
            // Refresh event to get updated availability
            loadEvent();
            setQuantity(1);
        } catch (err) {
            setError(err.message);
        } finally {
            setPurchasing(false);
        }
    };

    if (loading) return <LoadingSpinner />;
    if (!event) return <div className="container page-header"><h1>Event not found</h1></div>;

    return (
        <div className="container event-details">
            <div className="event-hero">🎉</div>

            <div className="event-info">
                <div>
                    <h1>{event.name}</h1>

                    <div className="event-meta">
                        <div className="event-meta-item">
                            📅 <span>{formatDate(event.eventDate)}</span>
                        </div>
                        <div className="event-meta-item">
                            📍 <span>{event.venue}</span>
                        </div>
                    </div>

                    {event.description && (
                        <div className="event-description">
                            <h3 style={{ marginBottom: '1rem' }}>About This Event</h3>
                            <p>{event.description}</p>
                        </div>
                    )}
                </div>

                <div>
                    <div className="glass-card">
                        <h3 style={{ marginBottom: '1rem' }}>Get Tickets</h3>

                        {error && <div className="alert alert-error">{error}</div>}
                        {success && <div className="alert alert-success">{success}</div>}

                        {event.ticketCategories?.length > 0 ? (
                            <>
                                <div className="ticket-categories">
                                    {event.ticketCategories.map(category => (
                                        <div
                                            key={category.id}
                                            className={`ticket-category ${selectedCategory?.id === category.id ? 'selected' : ''}`}
                                            onClick={() => setSelectedCategory(category)}
                                            style={{ cursor: 'pointer' }}
                                        >
                                            <div className="category-info">
                                                <h4>{category.name}</h4>
                                                {category.description && <p>{category.description}</p>}
                                            </div>
                                            <div className="category-price">
                                                <div className="price">${category.price.toFixed(2)}</div>
                                                <div className={`availability ${category.availableQuantity < 10 ? 'low' : ''}`}>
                                                    {category.availableQuantity} left
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {selectedCategory && selectedCategory.availableQuantity > 0 && (
                                    <>
                                        <div className="quantity-selector">
                                            <span style={{ color: 'var(--text-secondary)' }}>Quantity:</span>
                                            <button
                                                className="quantity-btn"
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                disabled={quantity <= 1}
                                            >
                                                −
                                            </button>
                                            <span className="quantity-value">{quantity}</span>
                                            <button
                                                className="quantity-btn"
                                                onClick={() => setQuantity(Math.min(4, quantity + 1))}
                                                disabled={quantity >= 4 || quantity >= selectedCategory.availableQuantity}
                                            >
                                                +
                                            </button>
                                            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                                (max 4)
                                            </span>
                                        </div>

                                        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                                <span>Total:</span>
                                                <span style={{ fontSize: '1.5rem', fontWeight: '600', color: 'var(--accent)' }}>
                                                    ${(selectedCategory.price * quantity).toFixed(2)}
                                                </span>
                                            </div>
                                            <button
                                                className="btn btn-primary btn-lg"
                                                style={{ width: '100%' }}
                                                onClick={handlePurchase}
                                                disabled={purchasing}
                                            >
                                                {purchasing ? 'Processing...' : 'Buy Tickets'}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </>
                        ) : (
                            <p style={{ color: 'var(--text-secondary)' }}>
                                Tickets are not available yet. Check back soon!
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
