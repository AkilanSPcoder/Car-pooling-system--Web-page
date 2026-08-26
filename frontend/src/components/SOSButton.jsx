import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getSocket } from '../utils/socket';
import { AlertTriangle } from 'lucide-react';

export const SOSButton = ({ rideId, passengerNames = [] }) => {
  const { token, user } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSOS = async () => {
    if (!window.confirm('🆘 EMERGENCY: This will alert emergency contacts with your live GPS location and ride details. Continue?')) return;
    setLoading(true);

    try {
      // Try to get browser geolocation
      const getPosition = () =>
        new Promise((resolve) => {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
              () => resolve({ lat: 13.0827, lng: 80.2707 }) // fallback to Chennai
            );
          } else {
            resolve({ lat: 13.0827, lng: 80.2707 });
          }
        });

      const { lat, lng } = await getPosition();

      // Emit SOS via Socket.io to ride room
      const socket = getSocket(token);
      if (rideId) {
        socket.emit('sos_alert', { rideId, lat, lng, email: user.email });
      }

      // Send to backend SOS endpoint
      await fetch('/api/notifications/sos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ride_id: rideId, lat, lng, passenger_names: passengerNames })
      });

      setSent(true);
      setTimeout(() => setSent(false), 10000);
    } catch (err) {
      console.error('SOS failed:', err);
      alert('Failed to send SOS. Please call emergency services directly!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleSOS}
      disabled={loading}
      style={{
        background: sent ? '#16a34a' : 'linear-gradient(135deg, #dc2626, #b91c1c)',
        color: '#fff',
        border: 'none',
        borderRadius: '12px',
        padding: '0.65rem 1.25rem',
        fontWeight: 700,
        fontSize: '0.9rem',
        cursor: loading ? 'wait' : 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.5rem',
        boxShadow: sent ? '0 4px 20px rgba(22, 163, 74, 0.4)' : '0 4px 20px rgba(220, 38, 38, 0.35)',
        transition: 'all 0.3s ease',
        animation: sent ? 'none' : loading ? 'none' : 'pulse 2s infinite'
      }}
    >
      <AlertTriangle size={18} />
      {loading ? 'Sending SOS...' : sent ? '✅ SOS Alert Sent!' : '🆘 SOS Emergency'}
    </button>
  );
};
