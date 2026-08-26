import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';

// Custom Map Marker Icons using Leaflet divIcon
const createCustomIcon = (color, label) => {
  return L.divIcon({
    className: 'custom-map-pin',
    html: `<div style="
      background-color: ${color};
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 3px solid #ffffff;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.25);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      font-weight: bold;
      font-size: 12px;
    ">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14]
  });
};

const startIcon = createCustomIcon('#2563eb', 'A');
const stopIcon = createCustomIcon('#7c3aed', 'B');

// Click listener inside Leaflet Map
function LocationMarker({ onSelectLocation }) {
  useMapEvents({
    click(e) {
      if (onSelectLocation) {
        onSelectLocation(e.latlng);
      }
    },
  });
  return null;
}

export const MapView = ({ startLoc, stopLoc, height = '320px', onMapClick }) => {
  const [startCoords, setStartCoords] = useState([13.0827, 80.2707]);
  const [stopCoords, setStopCoords] = useState(null);
  const [loading, setLoading] = useState(false);

  const geocodeAddress = async (address) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`);
      const data = await res.json();
      if (data && data.length > 0) {
        return [parseFloat(data[0].lat), parseFloat(data[0].lon)];
      }
    } catch (e) {
      console.warn('Geocoding error:', e);
    }
    return null;
  };

  useEffect(() => {
    let isMounted = true;
    const fetchCoords = async () => {
      setLoading(true);
      if (startLoc) {
        const coordsA = await geocodeAddress(startLoc);
        if (isMounted && coordsA) setStartCoords(coordsA);
      }
      if (stopLoc) {
        const coordsB = await geocodeAddress(stopLoc);
        if (isMounted && coordsB) setStopCoords(coordsB);
      }
      if (isMounted) setLoading(false);
    };
    fetchCoords();
    return () => { isMounted = false; };
  }, [startLoc, stopLoc]);

  return (
    <div style={{ position: 'relative', height, width: '100%' }}>
      {loading && (
        <div style={{
          position: 'absolute',
          top: 10,
          right: 10,
          zIndex: 1000,
          background: 'rgba(255, 255, 255, 0.9)',
          border: '1px solid var(--glass-border)',
          color: 'var(--accent-blue)',
          padding: '0.4rem 0.8rem',
          borderRadius: '8px',
          fontSize: '0.8rem',
          fontWeight: 600,
          boxShadow: '0 2px 8px rgba(0,0,0,0.05)'
        }}>
          Updating map route...
        </div>
      )}
      <MapContainer
        center={startCoords || [13.0827, 80.2707]}
        zoom={10}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%', borderRadius: '16px' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {startCoords && (
          <Marker position={startCoords} icon={startIcon}>
            <Popup>
              <strong>Origin:</strong> {startLoc || 'Pickup Location'}
            </Popup>
          </Marker>
        )}

        {stopCoords && (
          <Marker position={stopCoords} icon={stopIcon}>
            <Popup>
              <strong>Destination:</strong> {stopLoc || 'Dropoff Location'}
            </Popup>
          </Marker>
        )}

        {startCoords && stopCoords && (
          <Polyline
            positions={[startCoords, stopCoords]}
            pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.8, dashArray: '8, 8' }}
          />
        )}

        <LocationMarker onSelectLocation={onMapClick} />
      </MapContainer>
    </div>
  );
};
