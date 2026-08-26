import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Car, Calendar, User, XCircle, Clock } from 'lucide-react';

export const MyBookings = () => {
  const { token } = useContext(AuthContext);

  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings/my-bookings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setBookings(data.bookings || []);
      } else {
        setError(data.error || 'Failed to fetch bookings');
      }
    } catch (err) {
      setError('Server error loading bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [token]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking request?')) return;
    setError('');
    setMessage('');

    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'cancelled' })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to cancel booking');

      setMessage('Booking request cancelled successfully.');
      fetchBookings();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem' }}>
          My Ride <span className="gradient-text">Bookings ({bookings.length})</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Track the status of your requested trip seats and manage your bookings
        </p>
      </div>

      {message && <div className="alert-success">{message}</div>}
      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          Loading your bookings...
        </div>
      ) : bookings.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <Car size={48} color="var(--accent-cyan)" style={{ marginBottom: '1rem' }} />
          <h3>No Bookings Found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            You haven't requested any ride bookings yet. Search for available rides to get started!
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {bookings.map((item) => (
            <div key={item.booking_id} className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span className={`badge badge-${item.status}`}>
                  {item.status}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                  <Clock size={12} /> {new Date(item.booked_at).toLocaleDateString()}
                </span>
              </div>

              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>
                {item.rstart} → {item.rstop}
              </h3>

              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                Driver: <strong>{item.driver_email}</strong>
              </div>

              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Calendar size={15} /> Travel Date: {item.rdate}
              </div>

              {item.status !== 'cancelled' && (
                <button
                  onClick={() => handleCancelBooking(item.booking_id)}
                  className="btn-danger"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}
                >
                  <XCircle size={15} /> Cancel Booking
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
