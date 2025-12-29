import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import EventCard from '../components/EventCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Home() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadEvents();
    }, []);

    const loadEvents = async () => {
        try {
            const data = await api.getEvents();
            setEvents(data.slice(0, 6)); // Show first 6 on home
        } catch (error) {
            console.error('Failed to load events:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            {/* Hero Section */}
            <section className="hero">
                <div className="container">
                    <h1 className="hero-title">Discover Amazing Events</h1>
                    <p className="hero-subtitle">
                        Find and book tickets for concerts, festivals, sports, and more.
                        Your next unforgettable experience is just a click away.
                    </p>
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                        <Link to="/events" className="btn btn-primary btn-lg">
                            Browse Events
                        </Link>
                        <Link to="/register" className="btn btn-secondary btn-lg">
                            Get Started
                        </Link>
                    </div>
                </div>
            </section>

            {/* Featured Events */}
            <section className="container" style={{ paddingBottom: '4rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                    <h2>Featured Events</h2>
                    <Link to="/events" className="btn btn-secondary btn-sm">View All →</Link>
                </div>

                {loading ? (
                    <LoadingSpinner />
                ) : events.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🎭</div>
                        <p>No events available yet. Check back soon!</p>
                    </div>
                ) : (
                    <div className="events-grid">
                        {events.map(event => (
                            <EventCard key={event.id} event={event} />
                        ))}
                    </div>
                )}
            </section>

            {/* Features Section */}
            <section className="container" style={{ paddingBottom: '4rem' }}>
                <div className="stats-grid">
                    <div className="stat-card glass-card">
                        <div className="stat-value">🎫</div>
                        <div className="stat-label">Secure Tickets</div>
                    </div>
                    <div className="stat-card glass-card">
                        <div className="stat-value">📱</div>
                        <div className="stat-label">QR Code Entry</div>
                    </div>
                    <div className="stat-card glass-card">
                        <div className="stat-value">⚡</div>
                        <div className="stat-label">Instant Booking</div>
                    </div>
                    <div className="stat-card glass-card">
                        <div className="stat-value">🔒</div>
                        <div className="stat-label">Safe & Secure</div>
                    </div>
                </div>
            </section>
        </div>
    );
}
