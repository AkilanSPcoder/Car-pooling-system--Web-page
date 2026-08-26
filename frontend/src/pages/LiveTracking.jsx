import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getSocket } from '../utils/socket';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Navigation, Clock, Car } from 'lucide-react';

// Fix leaflet icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
});

const driverIcon = L.divIcon({
  html: `<div style="background:linear-gradient(135deg,#3b82f6,#8b5cf6);color:#fff;border-radius:50%;width:40px;height:40px;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 12px rgba(59,130,246,0.5);border:3px solid #fff;">🚗</div>`,
  className: '',
  iconSize: [40, 40],
  iconAnchor: [20, 20]
});

export const LiveTracking = () => {
  const { token, user } = useContext(AuthContext);
  const rideId = new URLSearchParams(window.location.search).get('ride');
  const [driverPos, setDriverPos] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);
  const [isDriverMode] = useState(user?.role === 'driver');
  const watchRef = useRef(null);

  const DEFAULT_CENTER = [13.0827, 80.2707]; // Chennai

  useEffect(() => {
    if (!rideId) return;
    const socket = getSocket(token);
    socket.emit('join_ride_room', rideId);

    // Listen for driver location updates
    socket.on('driver_location_update', ({ lat, lng, timestamp }) => {
      setDriverPos([parseFloat(lat), parseFloat(lng)]);
      setLastUpdate(new Date(timestamp).toLocaleTimeString());
    });

    // If driver: start broadcasting location
    if (isDriverMode && navigator.geolocation) {
      watchRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          setDriverPos([lat, lng]);
          socket.emit('driver_location', { rideId, lat, lng });
        },
        (err) => console.warn('GPS error:', err.message),
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      );
    }

    return () => {
      socket.off('driver_location_update');
      if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
    };
  }, [rideId, token, isDriverMode]);

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem' }}>
          Live <span className="gradient-text">Trip Tracking</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          {isDriverMode ? '📡 Broadcasting your live GPS location to passengers' : '🗺️ Tracking driver location in real-time'}
        </p>
      </div>

      {!rideId ? (
        <div className="glass-panel" style={{ padding: '3rem', textAlign: 'center' }}>
          <Car size={48} color="var(--accent-blue)" style={{ marginBottom: '1rem' }} />
          <h3>No Active Ride</h3>
          <p style={{ color: 'var(--text-muted)' }}>Navigate here from your bookings to track an active ride.</p>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          {/* Status Bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 12, height: 12, background: driverPos ? '#16a34a' : '#d1d5db', borderRadius: '50%', animation: driverPos ? 'ping 1s infinite' : 'none' }} />
              <span style={{ fontWeight: 600, color: driverPos ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                {driverPos ? 'Driver Online' : 'Waiting for driver signal...'}
              </span>
            </div>
            {lastUpdate && (
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                <Clock size={13} /> Updated {lastUpdate}
              </span>
            )}
          </div>

          {/* Map */}
          <div style={{ borderRadius: '16px', overflow: 'hidden', height: '520px' }}>
            <MapContainer
              center={driverPos || DEFAULT_CENTER}
              zoom={14}
              style={{ width: '100%', height: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {driverPos && (
                <Marker position={driverPos} icon={driverIcon}>
                  <Popup>
                    <strong>Driver Location</strong><br />
                    GPS: {driverPos[0].toFixed(5)}, {driverPos[1].toFixed(5)}<br />
                    Last update: {lastUpdate}
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>

          {isDriverMode && (
            <div style={{ marginTop: '1rem', padding: '1rem', background: '#eff6ff', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <Navigation size={20} color="#1d4ed8" />
              <span style={{ color: '#1e40af', fontWeight: 600 }}>
                Your device GPS is being broadcast to all confirmed passengers in real-time.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
