import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Shield, Users, Car, MessageSquare, Mail, CheckCircle2, Clock } from 'lucide-react';

export const AdminDashboard = () => {
  const { token } = useContext(AuthContext);

  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Failed to load admin data');
      })
      .then(d => setData(d))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <h2>Loading Admin Dashboard...</h2>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="container" style={{ padding: '4rem 0' }}>
        <div className="alert-error">{error || 'Access denied or server error.'}</div>
      </div>
    );
  }

  const { stats, bookings, contactMessages, feedbackList } = data;

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <div className="badge badge-admin" style={{ marginBottom: '0.5rem' }}>
          <Shield size={14} inline /> Administrator Overview
        </div>
        <h1 style={{ fontSize: '2.2rem' }}>
          System <span className="gradient-text">Management Dashboard</span>
        </h1>
      </div>

      {/* Stats Widgets */}
      <div className="grid-3" style={{ marginBottom: '2.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(0, 242, 254, 0.15)', color: 'var(--accent-cyan)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <Users size={28} />
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Registered Users</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{stats.users}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(127, 0, 255, 0.15)', color: 'var(--accent-pink)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <Car size={28} />
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Rides Posted</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{stats.rides}</div>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', color: 'var(--accent-emerald)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
            <CheckCircle2 size={28} />
          </div>
          <div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Total Booking Requests</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 700 }}>{stats.bookings}</div>
          </div>
        </div>
      </div>

      {/* Bookings Table */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2.5rem' }}>
        <h3 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>All System Bookings</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Passenger</th>
                <th>Driver</th>
                <th>Route</th>
                <th>Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No bookings found</td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.booking_id}>
                    <td>#{b.booking_id}</td>
                    <td>
                      <div><strong>{b.passenger_name}</strong></div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{b.passenger_email}</div>
                    </td>
                    <td>{b.driver_email}</td>
                    <td>{b.rstart} → {b.rstop}</td>
                    <td>{b.rdate}</td>
                    <td>
                      <span className={`badge badge-${b.status}`}>
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contact Messages & Feedback Grid */}
      <div className="grid-2">
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Mail size={18} color="var(--accent-cyan)" /> Contact Messages ({contactMessages.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
            {contactMessages.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No contact messages.</p>
            ) : (
              contactMessages.map((msg) => (
                <div key={msg.id} style={{ background: 'rgba(10, 13, 20, 0.5)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontWeight: 600 }}>{msg.name} ({msg.email})</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.4rem 0' }}>{msg.message}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{new Date(msg.created_at).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={18} color="var(--accent-pink)" /> Platform Feedback ({feedbackList.length})
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '400px', overflowY: 'auto' }}>
            {feedbackList.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No feedback submitted yet.</p>
            ) : (
              feedbackList.map((fb) => (
                <div key={fb.id} style={{ background: 'rgba(10, 13, 20, 0.5)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontWeight: 600 }}>{fb.name}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '0.4rem 0' }}>{fb.message}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{new Date(fb.created_at).toLocaleString()}</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
