import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { MapView } from '../components/MapView';
import { Car, MapPin, Calendar, Users, PlusCircle, CheckCircle2 } from 'lucide-react';

export const OfferRide = () => {
  const { token } = useContext(AuthContext);

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [stops, setStops] = useState('');
  const [seats, setSeats] = useState(3);
  const [date, setDate] = useState('');

  const [rides, setRides] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchDriverRides = async () => {
    try {
      const res = await fetch('/api/rides/driver', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setRides(data.rides || []);
      }
    } catch (err) {
      console.error('Error fetching driver rides:', err);
    }
  };

  useEffect(() => {
    fetchDriverRides();
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/rides', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          rstart: from,
          rstop: to,
          rmid: stops,
          rseats: parseInt(seats, 10),
          rdate: date
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post ride');

      setMessage('🎉 Ride posted successfully!');
      setFrom('');
      setTo('');
      setStops('');
      fetchDriverRides();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem' }}>
          Offer a <span className="gradient-text">New Ride</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Share your commute with passengers going your way
        </p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Ride Submission Form */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          {message && <div className="alert-success">{message}</div>}
          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label><MapPin size={16} inline /> Starting Location (Origin)</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Guindy, Chennai"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label><MapPin size={16} inline /> Destination</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. T. Nagar, Chennai"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Intermediate Pickup Stops (Optional)</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Saidapet Metro, Saidapet"
                value={stops}
                onChange={(e) => setStops(e.target.value)}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label><Users size={16} inline /> Available Seats</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  className="form-control"
                  value={seats}
                  onChange={(e) => setSeats(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label><Calendar size={16} inline /> Travel Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '1rem' }}>
              <PlusCircle size={18} /> {loading ? 'Posting Ride...' : 'Publish Ride'}
            </button>
          </form>
        </div>

        {/* Map Preview */}
        <div>
          <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin color="var(--accent-cyan)" size={20} /> Route Map Preview
            </h3>
            <MapView startLoc={from} stopLoc={to} height="360px" />
          </div>
        </div>
      </div>

      {/* Driver's Posted Rides List */}
      <div style={{ marginTop: '3rem' }}>
        <h2 style={{ fontSize: '1.6rem', marginBottom: '1rem' }}>
          Your Posted <span className="gradient-text">Rides ({rides.length})</span>
        </h2>

        {rides.length === 0 ? (
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            You haven't posted any rides yet. Fill out the form above to get started!
          </div>
        ) : (
          <div className="grid-3">
            {rides.map((ride) => (
              <div key={ride.id} className="glass-panel" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <span className="badge badge-driver">Ride #{ride.id}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: 600 }}>
                    {ride.rseats} Seats Left
                  </span>
                </div>

                <p style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                  {ride.rstart} → {ride.rstop}
                </p>

                {ride.rmid && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                    Stops: {ride.rmid}
                  </p>
                )}

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  <Calendar size={14} /> {ride.rdate}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
