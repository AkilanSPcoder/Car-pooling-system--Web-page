import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { MapView } from '../components/MapView';
import { SOSButton } from '../components/SOSButton';
import { ChatDrawer } from '../components/ChatDrawer';
import { getSocket } from '../utils/socket';
import { Car, MapPin, Calendar, Users, PlusCircle, Star } from 'lucide-react';

export const OfferRide = () => {
  const { token, user } = useContext(AuthContext);

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [stops, setStops] = useState('');
  const [seats, setSeats] = useState(3);
  const [date, setDate] = useState('');

  const [rides, setRides] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [routeInfo, setRouteInfo] = useState(null);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatRideId, setChatRideId] = useState(null);
  const [chatOtherEmail, setChatOtherEmail] = useState(null);

  const fetchDriverRides = async () => {
    try {
      const res = await fetch('/api/rides/driver', { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) setRides(data.rides || []);
    } catch { }
  };

  useEffect(() => { fetchDriverRides(); }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(''); setError(''); setLoading(true); setRouteInfo(null);

    try {
      const res = await fetch('/api/rides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ rstart: from, rstop: to, rmid: stops, rseats: parseInt(seats, 10), rdate: date })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to post ride');

      setRouteInfo({
        distance_km: data.distance_km,
        duration_mins: data.duration_mins,
        fare_per_seat: data.fare_per_seat
      });
      setMessage('🎉 Ride posted successfully!');
      setFrom(''); setTo(''); setStops('');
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
        <p style={{ color: 'var(--text-muted)' }}>Share your commute with passengers going your way</p>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Ride Submission Form */}
        <div className="glass-panel" style={{ padding: '2rem' }}>
          {message && <div className="alert-success">{message}</div>}
          {error && <div className="alert-error">{error}</div>}

          {/* Route Info Result */}
          {routeInfo && routeInfo.distance_km > 0 && (
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '1rem 1.25rem', marginBottom: '1.25rem', display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Distance</div>
                <div style={{ fontWeight: 700, color: '#1d4ed8' }}>{routeInfo.distance_km} km</div>
              </div>
              <div style={{ textAlign: 'center', borderLeft: '1px solid #bfdbfe', borderRight: '1px solid #bfdbfe', padding: '0 0.5rem' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Est. Time</div>
                <div style={{ fontWeight: 700, color: '#7c3aed' }}>{routeInfo.duration_mins} min</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '0.25rem' }}>Fare/Seat</div>
                <div style={{ fontWeight: 700, color: '#059669' }}>₹{routeInfo.fare_per_seat}</div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Starting Location (Origin)</label>
              <input type="text" className="form-control" placeholder="e.g. Guindy, Chennai" value={from} onChange={e => setFrom(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Destination</label>
              <input type="text" className="form-control" placeholder="e.g. T. Nagar, Chennai" value={to} onChange={e => setTo(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Intermediate Pickup Stops (Optional)</label>
              <input type="text" className="form-control" placeholder="e.g. Saidapet Metro" value={stops} onChange={e => setStops(e.target.value)} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="form-group">
                <label>Available Seats</label>
                <input type="number" min="1" max="8" className="form-control" value={seats} onChange={e => setSeats(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Travel Date</label>
                <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} required />
              </div>
            </div>
            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '1rem' }}>
              <PlusCircle size={18} /> {loading ? 'Posting & Computing Route...' : 'Publish Ride'}
            </button>
          </form>
        </div>

        {/* Map Preview */}
        <div>
          <div className="glass-panel" style={{ padding: '1rem', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin color="var(--accent-blue)" size={20} /> Route Map Preview
            </h3>
            <MapView startLoc={from} stopLoc={to} height="360px" />
          </div>
        </div>
      </div>

      {/* Driver's Posted Rides */}
      <div style={{ marginTop: '3rem' }}>
        <h2 style={{ fontSize: '1.6rem', marginBottom: '1rem' }}>
          Your Posted <span className="gradient-text">Rides ({rides.length})</span>
        </h2>
        {rides.length === 0 ? (
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Fill out the form above to post your first ride!
          </div>
        ) : (
          <div className="grid-3">
            {rides.map(ride => (
              <div key={ride.id} className="glass-panel" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <span className="badge badge-driver">Ride #{ride.id}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>{ride.rseats} Seats Left</span>
                </div>
                <p style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '0.5rem' }}>{ride.rstart} → {ride.rstop}</p>
                {ride.rmid && <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>Stops: {ride.rmid}</p>}
                {ride.distance_km > 0 && (
                  <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <span style={{ fontSize: '0.8rem', background: '#eff6ff', color: '#1d4ed8', padding: '0.2rem 0.6rem', borderRadius: '6px', fontWeight: 600 }}>{ride.distance_km} km</span>
                    <span style={{ fontSize: '0.8rem', background: '#f3e8ff', color: '#7c3aed', padding: '0.2rem 0.6rem', borderRadius: '6px', fontWeight: 600 }}>{ride.duration_mins} min</span>
                    <span style={{ fontSize: '0.8rem', background: '#ecfdf5', color: '#059669', padding: '0.2rem 0.6rem', borderRadius: '6px', fontWeight: 600 }}>₹{ride.fare_per_seat}/seat</span>
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
                  <Calendar size={14} /> {ride.rdate}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <SOSButton rideId={ride.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ChatDrawer rideId={chatRideId} otherUserEmail={chatOtherEmail} isOpen={chatOpen} onClose={() => setChatOpen(false)} />
    </div>
  );
};
