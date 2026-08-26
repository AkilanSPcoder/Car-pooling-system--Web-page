import React, { useContext } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Car, Search, PlusCircle, UserCheck, Shield, MessageSquare, LogOut, LogIn, UserPlus } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: 'rgba(10, 13, 20, 0.85)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--glass-border)',
      position: 'sticky',
      top: 0,
      zIndex: 100
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: '1rem',
        paddingBottom: '1rem'
      }}>
        {/* Brand Logo */}
        <RouterLink to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            background: 'var(--gradient-main)',
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(0, 242, 254, 0.4)'
          }}>
            <Car size={24} color="#ffffff" />
          </div>
          <span className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 700, fontFamily: 'var(--font-heading)' }}>
            SmartPool
          </span>
        </RouterLink>

        {/* Navigation Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <RouterLink to="/" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 500 }}>
            Home
          </RouterLink>

          {user && user.role === 'driver' && (
            <>
              <RouterLink to="/offer-ride" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <PlusCircle size={18} /> Offer Ride
              </RouterLink>
              <RouterLink to="/driver-requests" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <UserCheck size={18} /> Passenger Requests
              </RouterLink>
            </>
          )}

          {user && user.role === 'passenger' && (
            <>
              <RouterLink to="/search-ride" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Search size={18} /> Search Rides
              </RouterLink>
              <RouterLink to="/my-bookings" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Car size={18} /> My Bookings
              </RouterLink>
            </>
          )}

          {user && user.role === 'admin' && (
            <RouterLink to="/admin" style={{ color: 'var(--accent-amber)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
              <Shield size={18} /> Admin Dashboard
            </RouterLink>
          )}

          <RouterLink to="/contact" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
            Contact
          </RouterLink>
          <RouterLink to="/feedback" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
            Feedback
          </RouterLink>

          {/* Auth Action Buttons */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem' }}>
              <span className={`badge badge-${user.role}`}>
                {user.role}
              </span>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                {user.name}
              </span>
              <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                <LogOut size={16} /> Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '0.75rem', marginLeft: '1rem' }}>
              <RouterLink to="/login" className="btn-secondary" style={{ padding: '0.5rem 1rem' }}>
                <LogIn size={16} /> Login
              </RouterLink>
              <RouterLink to="/register" className="btn-primary" style={{ padding: '0.5rem 1.2rem' }}>
                <UserPlus size={16} /> Register
              </RouterLink>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
