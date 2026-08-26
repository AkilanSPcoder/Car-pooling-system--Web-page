import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { UserCheck, CheckCircle, XCircle, Calendar, User, Clock } from 'lucide-react';

export const DriverRequests = () => {
  const { token } = useContext(AuthContext);

  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await fetch('/api/bookings/driver-requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setRequests(data.requests || []);
      } else {
        setError(data.error || 'Failed to load passenger requests');
      }
    } catch (err) {
      setError('Server error loading passenger requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [token]);

  const handleUpdateStatus = async (bookingId, newStatus) => {
    setError('');
    setMessage('');

    try {
      const res = await fetch(`/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update request');

      setMessage(`Request successfully ${newStatus}!`);
      fetchRequests();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem' }}>
          Passenger <span className="gradient-text">Booking Requests ({requests.length})</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Review and approve passenger seat requests for your published rides
        </p>
      </div>

      {message && <div className="alert-success">{message}</div>}
      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
          Loading passenger requests...
        </div>
      ) : requests.length === 0 ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <UserCheck size={48} color="var(--accent-cyan)" style={{ marginBottom: '1rem' }} />
          <h3>No Pending Passenger Requests</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
            When passengers request seats on your offered rides, they will appear here for your review!
          </p>
        </div>
      ) : (
        <div className="grid-2">
          {requests.map((req) => (
            <div key={req.booking_id} className="glass-panel" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <span className={`badge badge-${req.status}`}>
                  {req.status}
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                  {new Date(req.booked_at).toLocaleDateString()}
                </span>
              </div>

              <h3 style={{ fontSize: '1.15rem', marginBottom: '0.4rem' }}>
                {req.rstart} → {req.rstop}
              </h3>

              <div style={{ background: 'rgba(255, 255, 255, 0.04)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', margin: '0.75rem 0' }}>
                <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                  Passenger: {req.passenger_name}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Email: {req.passenger_email}
                </div>
              </div>

              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
                Travel Date: {req.rdate} | Available Seats: {req.rseats}
              </div>

              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {req.status !== 'confirmed' && (
                  <button
                    onClick={() => handleUpdateStatus(req.booking_id, 'confirmed')}
                    className="btn-success"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem' }}
                  >
                    <CheckCircle size={15} /> Approve & Confirm
                  </button>
                )}

                {req.status !== 'cancelled' && (
                  <button
                    onClick={() => handleUpdateStatus(req.booking_id, 'cancelled')}
                    className="btn-danger"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.85rem' }}
                  >
                    <XCircle size={15} /> Decline Request
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
