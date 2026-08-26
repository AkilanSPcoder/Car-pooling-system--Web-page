import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Car, Search, ShieldCheck, MapPin, Users, Zap, Award } from 'lucide-react';

export const Home = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="container">
      {/* Hero Section */}
      <section style={{
        textAlign: 'center',
        padding: '4rem 1rem 3rem 1rem',
        maxWidth: '850px',
        margin: '0 auto'
      }}>
        <div className="badge badge-driver" style={{ marginBottom: '1.5rem', padding: '0.4rem 1rem' }}>
          ✨ Next-Gen Smart Carpooling Platform
        </div>
        <h1 style={{ fontSize: '3.2rem', lineHeight: 1.2, marginBottom: '1.5rem' }}>
          Travel Together, Save Costs & <span className="gradient-text">Reduce Carbon Footprint</span>
        </h1>
        <p style={{ fontSize: '1.15rem', color: 'var(--text-muted)', marginBottom: '2.5rem' }}>
          SmartPool connects verified drivers offering vacant car seats with passengers heading the same way. Experience seamless routing, real-time map tracking, and instant booking control.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          {user ? (
            user.role === 'driver' ? (
              <Link to="/offer-ride" className="btn-primary" style={{ padding: '0.9rem 2rem', fontSize: '1.05rem' }}>
                <Car size={20} /> Offer a Ride Now
              </Link>
            ) : user.role === 'passenger' ? (
              <Link to="/search-ride" className="btn-primary" style={{ padding: '0.9rem 2rem', fontSize: '1.05rem' }}>
                <Search size={20} /> Search Available Rides
              </Link>
            ) : (
              <Link to="/admin" className="btn-primary" style={{ padding: '0.9rem 2rem', fontSize: '1.05rem' }}>
                <ShieldCheck size={20} /> Access Admin Panel
              </Link>
            )
          ) : (
            <>
              <Link to="/register" className="btn-primary" style={{ padding: '0.9rem 2rem', fontSize: '1.05rem' }}>
                <Zap size={20} /> Get Started Free
              </Link>
              <Link to="/login" className="btn-secondary" style={{ padding: '0.9rem 2rem', fontSize: '1.05rem' }}>
                Sign In to Account
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section style={{ marginTop: '4rem' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '2.5rem', fontSize: '2rem' }}>
          Why Choose <span className="gradient-text">SmartPool?</span>
        </h2>

        <div className="grid-3">
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-cyan)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <MapPin size={26} />
            </div>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1.25rem' }}>OpenStreetMap Integration</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Interactive location picking and route visualization using Leaflet JS & Nominatim API to quickly locate pickup stops.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ background: 'rgba(127, 0, 255, 0.15)', color: 'var(--accent-pink)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Users size={26} />
            </div>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1.25rem' }}>Role-Based Dashboard</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Tailored experience for drivers to publish rides and manage requests, passengers to reserve seats, and admins to monitor operations.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-emerald)', width: '50px', height: '50px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Award size={26} />
            </div>
            <h3 style={{ marginBottom: '0.75rem', fontSize: '1.25rem' }}>Instant Status Approvals</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
              Real-time booking status tracking (`requested`, `confirmed`, `cancelled`) with automatic seat capacity updates.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
