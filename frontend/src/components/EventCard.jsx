import { Link } from 'react-router-dom';

export default function EventCard({ event }) {
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    };

    const getLowestPrice = () => {
        if (!event.ticketCategories || event.ticketCategories.length === 0) {
            return null;
        }
        const prices = event.ticketCategories.map(c => c.price);
        return Math.min(...prices);
    };

    const lowestPrice = getLowestPrice();

    return (
        <Link to={`/events/${event.id}`} className="event-card glass-card">
            <div className="event-card-image">
                🎉
            </div>
            <div className="event-card-content">
                <span className="event-card-date">{formatDate(event.eventDate)}</span>
                <h3 className="event-card-title">{event.name}</h3>
                <p className="event-card-venue">
                    📍 {event.venue}
                </p>
                <div className="event-card-price">
                    <span className="price-label">Starting from</span>
                    <span className="price-value">
                        {lowestPrice !== null ? `$${lowestPrice.toFixed(2)}` : 'TBA'}
                    </span>
                </div>
            </div>
        </Link>
    );
}
