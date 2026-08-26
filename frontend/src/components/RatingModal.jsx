import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Star, X, Send } from 'lucide-react';

export const RatingModal = ({ rideId, revieweeEmail, revieweeRole, onClose, onSubmit }) => {
  const { token } = useContext(AuthContext);
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (rating === 0) { setError('Please select a star rating'); return; }
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ ride_id: rideId, reviewee_email: revieweeEmail, rating, comment })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onSubmit && onSubmit();
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(15, 23, 42, 0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }}>
      <div className="glass-panel" style={{ width: '420px', padding: '2rem', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', cursor: 'pointer' }}>
          <X size={22} color="var(--text-muted)" />
        </button>

        <h3 style={{ marginBottom: '0.5rem', fontSize: '1.4rem' }}>
          Rate Your <span className="gradient-text">Trip {revieweeRole}</span>
        </h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
          {revieweeEmail}
        </p>

        {/* Star Selector */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', justifyContent: 'center' }}>
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              size={40}
              fill={(hovered || rating) >= star ? '#f59e0b' : 'none'}
              color={(hovered || rating) >= star ? '#f59e0b' : '#cbd5e1'}
              style={{ cursor: 'pointer', transition: 'all 0.15s ease' }}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              onClick={() => setRating(star)}
            />
          ))}
        </div>

        {error && <div className="alert-error">{error}</div>}

        <div className="form-group">
          <label>Leave a Comment (Optional)</label>
          <textarea
            className="form-control"
            rows="3"
            placeholder="Share your experience with this trip..."
            value={comment}
            onChange={e => setComment(e.target.value)}
          />
        </div>

        <button onClick={handleSubmit} className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '0.5rem' }}>
          <Send size={16} /> {loading ? 'Submitting...' : 'Submit Review'}
        </button>
      </div>
    </div>
  );
};
