import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { MapView } from '../components/MapView';
import { Search, MapPin, Calendar, User, CheckCircle2, AlertCircle } from 'lucide-react';

export const SearchRide = () => {
  const { token, user } = useContext(AuthContext);

  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState('');
  const [rides, setRides] = useState([]);

  const [selectedRide, setSelectedRide] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [bookingLoading, setBookingLoading] = useState(null);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setMessage('');

    try {
      const queryParams = new URLSearchParams();
      if (from) queryParams.append('from', from);
      if (to) queryParams.append('to', to);
      if (date) queryParams.append('date', date);

      const res = await fetch(`/api/rides/search?${queryParams.toString()}`);
      const data = await res.json();

      if (res.ok) {
        setRides(data.rides || []);
        if (data.rides.length > 0) {
          setSelectedRide(data.rides[0]);
        }
      }
    } catch (err) {
      setError('Failed to search rides');
    }
  };

  useEffect(() => {
    handleSearch();
  }, []);

  const handleBook = async (rideId) => {
    if (!user || user.role !== 'passenger') {
      setError('Please log in as a Passenger to book rides');
      return;
    }

    setBookingLoading(rideId);
    setError('');
    setMessage('');

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ ride_id: rideId })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to submit booking request');

      setMessage('🎉 Booking request sent to driver successfully!');
      handleSearch();
    } catch (err) {
      setError(err.message);
    } finally {
      setBookingLoading(null);
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem' }}>
          Find Your <span className="gradient-text">Next Carpool Ride</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Search active rides, check routes on the interactive map, and reserve your seat instantly
        </p>
      </div>

      {message && <div className="alert-success">{message}</div>}
      {error && <div className="alert-error">{error}</div>}

      {/* Search Filter Form */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <form onSubmit={handleSearch} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>From (Pickup)</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Chennai"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>To (Destination)</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Bangalore"
              value={to}
              onChange={(e) => setTo(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Date</label>
            <input
              type="date"
              className="form-control"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ padding: '0.85rem' }}>
            <Search size={18} /> Search Rides
          </button>
        </form>
      </div>

      {/* Main Grid: Search Results & Map */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        {/* Results Column */}
        <div>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>
            Available Trips ({rides.length})
          </h3>

          {rides.length === 0 ? (
            <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              No rides matched your search parameters. Try clearing filters!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {rides.map((ride) => {
                const isSelected = selectedRide && selectedRide.id === ride.id;
                return (
                  <div
                    key={ride.id}
                    className="glass-panel"
                    onClick={() => setSelectedRide(ride)}
                    style={{
                      padding: '1.25rem',
                      cursor: 'pointer',
                      borderColor: isSelected ? 'var(--accent-cyan)' : 'var(--glass-border)',
                      background: isSelected ? 'rgba(0, 242, 254, 0.08)' : 'var(--bg-card)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span className="badge badge-driver"><User size={12} /> Driver: {ride.driver_email}</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--accent-emerald)', fontWeight: 600 }}>
                        {ride.rseats} Seats Open
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>
                      {ride.rstart} → {ride.rstop}
                    </h4>

                    {ride.rmid && (
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                        Stops: {ride.rmid}
                      </p>
                    )}

                    {/* Fare & Distance Chips */}
                    {(ride.distance_km > 0 || ride.fare_per_seat > 0) && (
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                        {ride.distance_km > 0 && (
                          <span style={{ fontSize: '0.78rem', background: '#eff6ff', color: '#1d4ed8', padding: '0.2rem 0.6rem', borderRadius: '6px', fontWeight: 600 }}>
                            📍 {ride.distance_km} km
                          </span>
                        )}
                        {ride.duration_mins > 0 && (
                          <span style={{ fontSize: '0.78rem', background: '#f3e8ff', color: '#7c3aed', padding: '0.2rem 0.6rem', borderRadius: '6px', fontWeight: 600 }}>
                            ⏱ {ride.duration_mins} min
                          </span>
                        )}
                        {ride.fare_per_seat > 0 && (
                          <span style={{ fontSize: '0.78rem', background: '#ecfdf5', color: '#059669', padding: '0.2rem 0.6rem', borderRadius: '6px', fontWeight: 600 }}>
                            💰 ₹{ride.fare_per_seat}/seat
                          </span>
                        )}
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Calendar size={14} /> {ride.rdate}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleBook(ride.id);
                        }}
                        className="btn-primary"
                        disabled={bookingLoading === ride.id}
                        style={{ padding: '0.45rem 0.9rem', fontSize: '0.85rem' }}
                      >
                        {bookingLoading === ride.id ? 'Booking...' : 'Request Seat'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Map Preview Column */}
        <div>
          <div className="glass-panel" style={{ padding: '1rem', position: 'sticky', top: '90px' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <MapPin color="var(--accent-cyan)" size={20} />
              {selectedRide ? `Selected Route (${selectedRide.rstart} to ${selectedRide.rstop})` : 'Interactive Map'}
            </h3>
            <MapView
              startLoc={selectedRide ? selectedRide.rstart : from}
              stopLoc={selectedRide ? selectedRide.rstop : to}
              height="420px"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
