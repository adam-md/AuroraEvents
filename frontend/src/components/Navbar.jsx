import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout, isAdmin, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="navbar">
            <div className="container">
                <Link to="/" className="nav-brand">
                    ✨ Aurora Events
                </Link>

                <ul className="nav-links">
                    <li>
                        <Link to="/" className="nav-link">Home</Link>
                    </li>
                    <li>
                        <Link to="/events" className="nav-link">Events</Link>
                    </li>
                    {isAuthenticated() && (
                        <>
                            <li>
                                <Link to="/my-tickets" className="nav-link">My Tickets</Link>
                            </li>
                            {isAdmin() && (
                                <li>
                                    <Link to="/admin" className="nav-link">
                                        Admin <span className="badge badge-admin">Admin</span>
                                    </Link>
                                </li>
                            )}
                        </>
                    )}
                </ul>

                <div className="nav-actions">
                    {isAuthenticated() ? (
                        <>
                            <Link to="/dashboard" className="btn btn-secondary btn-sm">
                                {user.firstName}
                            </Link>
                            <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="btn btn-secondary btn-sm">
                                Login
                            </Link>
                            <Link to="/register" className="btn btn-primary btn-sm">
                                Sign Up
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
}
