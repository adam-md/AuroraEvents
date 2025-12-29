export default function TicketCard({ ticket }) {
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="ticket-card glass-card">
            <div className="ticket-qr">
                {ticket.qrCodeImage ? (
                    <img src={ticket.qrCodeImage} alt="QR Code" />
                ) : (
                    <div style={{ padding: '2rem', color: '#666' }}>QR Loading...</div>
                )}
            </div>
            <div className="ticket-info">
                <h4>{ticket.eventName}</h4>
                <p>🎫 {ticket.categoryName}</p>
                <p>📍 {ticket.venue}</p>
                <p>📅 {formatDate(ticket.eventDate)}</p>
                <span className={`ticket-status ${ticket.used ? 'used' : 'valid'}`}>
                    {ticket.used ? 'Used' : 'Valid'}
                </span>
            </div>
        </div>
    );
}
