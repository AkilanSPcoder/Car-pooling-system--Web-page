import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { ChatDrawer } from '../components/ChatDrawer';
import { SOSButton } from '../components/SOSButton';
import { RatingModal } from '../components/RatingModal';
import { Car, Calendar, Clock, XCircle, MessageCircle, Navigation, Star } from 'lucide-react';

export const MyBookings = () => {
  const { token } = useContext(AuthContext);

  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatRideId, setChatRideId] = useState(null);
  const [chatOtherEmail, setChatOtherEmail] = useState(null);

  const [ratingItem, setRatingItem] = useState(null);

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/bookings/my-bookings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) setBookings(data.bookings || []);
      else setError(data.error || 'Failed to fetch bookings');
    } catch {
      setError('Server error loading bookings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, [token]);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setError(''); setMessage('');
    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ status: 'cancelled' })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessage('Booking cancelled successfully.');
      fetchBookings();
    } catch (err) { setError(err.message); }
  };

  const statusColor = { confirmed: 'var(--accent-emerald)', requested: 'var(--accent-amber)', cancelled: 'var(--accent-rose)', completed: '#2563eb' };

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem' }}>
          My Ride <span className="gradient-text">Bookings ({bookings.length})</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Track status, chat with driver, and rate your completed trips</p>
      </div>

      {message && <div className="alert-success">{message}</div>}
      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>Loading your bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <Car size={48} color="var(--accent-blue)" style={{ marginBottom: '1rem' }} />
          <h3>No Bookings Found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>Search for available rides to book a seat!</p>
        </div>
      ) : (
        <div className="grid-2">
          {bookings.map((item) => (
            <div key={item.booking_id} className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <span className={`badge badge-${item.status}`}>{item.status}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                  <Clock size={12} /> {new Date(item.booked_at).toLocaleDateString()}
                </span>
              </div>

              <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem' }}>{item.rstart} → {item.rstop}</h3>

              {item.fare_per_seat > 0 && (
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '8px', padding: '0.5rem 0.9rem', marginBottom: '0.75rem', display: 'inline-block' }}>
                  <span style={{ fontSize: '0.85rem', color: '#1d4ed8', fontWeight: 600 }}>
                    💰 Fare: ₹{item.fare_per_seat?.toFixed(2)} per seat
                  </span>
                </div>
              )}

              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                Driver: <strong>{item.driver_email}</strong>
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Calendar size={15} /> {item.rdate}
                {item.distance_km > 0 && <span style={{ marginLeft: '0.5rem' }}>• {item.distance_km}km • ~{item.duration_mins}min</span>}
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                {item.status !== 'cancelled' && (
                  <button onClick={() => handleCancelBooking(item.booking_id)} className="btn-danger" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}>
                    <XCircle size={15} /> Cancel
                  </button>
                )}

                {item.status === 'confirmed' && (
                  <>
                    <button
                      onClick={() => { setChatRideId(item.ride_id); setChatOtherEmail(item.driver_email); setChatOpen(true); }}
                      className="btn-secondary"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}
                    >
                      <MessageCircle size={15} color="var(--accent-blue)" /> Chat
                    </button>

                    <button
                      onClick={() => window.open(`/live-tracking?ride=${item.ride_id}`, '_blank')}
                      className="btn-secondary"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}
                    >
                      <Navigation size={15} color="var(--accent-purple)" /> Live Track
                    </button>

                    <SOSButton rideId={item.ride_id} passengerNames={[]} />
                  </>
                )}

                {item.status === 'completed' && (
                  <button
                    onClick={() => setRatingItem(item)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: '#fefce8', color: '#a16207', border: '1px solid #fde68a', borderRadius: '12px', padding: '0.5rem 0.9rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}
                  >
                    <Star size={15} fill="#f59e0b" color="#f59e0b" /> Rate Trip
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chat Drawer */}
      <ChatDrawer
        rideId={chatRideId}
        otherUserEmail={chatOtherEmail}
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
      />

      {/* Rating Modal */}
      {ratingItem && (
        <RatingModal
          rideId={ratingItem.ride_id}
          revieweeEmail={ratingItem.driver_email}
          revieweeRole="Driver"
          onClose={() => setRatingItem(null)}
          onSubmit={() => { setMessage('Review submitted! Thank you.'); fetchBookings(); }}
        />
      )}
    </div>
  );
};
