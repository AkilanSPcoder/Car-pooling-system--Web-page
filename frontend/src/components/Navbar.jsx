import React, { useContext } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Car, Search, PlusCircle, UserCheck, Shield, MessageSquare, LogOut, LogIn, UserPlus, Wallet, Navigation } from 'lucide-react';

export const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav style={{
      background: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid var(--glass-border)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      boxShadow: '0 4px 20px rgba(15, 23, 42, 0.05)',
      width: '100%'
    }}>
      <div style={{
        width: '100%',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1.25rem 3.5rem'
      }}>
        {/* Brand Logo - Pushed to Left Corner */}
        <RouterLink to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <div style={{
            background: 'var(--gradient-main)',
            width: '50px',
            height: '50px',
            borderRadius: '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 20px rgba(37, 99, 235, 0.35)'
          }}>
            <Car size={28} color="#ffffff" />
          </div>
          <span className="gradient-text" style={{ fontSize: '1.8rem', fontWeight: 700, fontFamily: 'var(--font-heading)', letterSpacing: '-0.03em' }}>
            SmartPool
          </span>
        </RouterLink>

        {/* Navigation Links - Pushed to Right Corner */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <RouterLink to="/" style={{ color: 'var(--text-main)', textDecoration: 'none', fontWeight: 600, fontSize: '1.05rem' }}>
            Home
          </RouterLink>

          {user && user.role === 'driver' && (
            <>
              <RouterLink to="/offer-ride" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '1.05rem' }}>
                <PlusCircle size={20} color="var(--accent-blue)" /> Offer Ride
              </RouterLink>
              <RouterLink to="/driver-requests" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '1.05rem' }}>
                <UserCheck size={20} color="var(--accent-purple)" /> Passengers
              </RouterLink>
              <RouterLink to="/live-tracking" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '1.05rem' }}>
                <Navigation size={20} color="var(--accent-emerald)" /> Live Track
              </RouterLink>
              <RouterLink to="/wallet" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '1.05rem' }}>
                <Wallet size={20} color="var(--accent-amber)" /> Wallet
              </RouterLink>
            </>
          )}

          {user && user.role === 'passenger' && (
            <>
              <RouterLink to="/search-ride" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '1.05rem' }}>
                <Search size={20} color="var(--accent-blue)" /> Search Rides
              </RouterLink>
              <RouterLink to="/my-bookings" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '1.05rem' }}>
                <Car size={20} color="var(--accent-purple)" /> My Bookings
              </RouterLink>
              <RouterLink to="/wallet" style={{ color: 'var(--text-main)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600, fontSize: '1.05rem' }}>
                <Wallet size={20} color="var(--accent-amber)" /> Wallet
              </RouterLink>
            </>
          )}

          {user && user.role === 'admin' && (
            <RouterLink to="/admin" style={{ color: 'var(--accent-amber)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '1.05rem' }}>
              <Shield size={20} /> Admin Dashboard
            </RouterLink>
          )}

          <RouterLink to="/contact" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 500, fontSize: '1.05rem' }}>
            Contact
          </RouterLink>
          <RouterLink to="/feedback" style={{ color: 'var(--text-muted)', textDecoration: 'none', fontWeight: 500, fontSize: '1.05rem' }}>
            Feedback
          </RouterLink>

          {/* Auth Action Buttons */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.2rem', marginLeft: '1rem' }}>
              <span className={`badge badge-${user.role}`} style={{ padding: '0.4rem 0.9rem', fontSize: '0.8rem' }}>
                {user.role}
              </span>
              <span style={{ fontSize: '1rem', color: 'var(--text-main)', fontWeight: 600 }}>
                {user.name}
              </span>
              <button onClick={handleLogout} className="btn-secondary" style={{ padding: '0.55rem 1.1rem', fontSize: '0.95rem' }}>
                <LogOut size={18} /> Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '1rem', marginLeft: '1rem' }}>
              <RouterLink to="/login" className="btn-secondary" style={{ padding: '0.65rem 1.3rem', fontSize: '0.95rem' }}>
                <LogIn size={18} /> Login
              </RouterLink>
              <RouterLink to="/register" className="btn-primary" style={{ padding: '0.65rem 1.5rem', fontSize: '0.95rem' }}>
                <UserPlus size={18} /> Register
              </RouterLink>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
