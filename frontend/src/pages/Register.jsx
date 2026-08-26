import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { UserPlus, Car, User, Shield } from 'lucide-react';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('driver');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await register(name, email, password, role);
      if (user.role === 'driver') navigate('/offer-ride');
      else if (user.role === 'passenger') navigate('/search-ride');
      else navigate('/admin');
    } catch (err) {
      setError(err.message || 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '500px', marginTop: '3rem' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>
            Create Your <span className="gradient-text">SmartPool Account</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Join thousands of daily carpoolers sharing trips
          </p>
        </div>

        {error && <div className="alert-error">{error}</div>}

        {/* Role Selector Tabs */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '0.5rem',
          background: '#f1f5f9',
          padding: '0.35rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '1.5rem',
          border: '1px solid var(--glass-border)'
        }}>
          <button
            type="button"
            onClick={() => setRole('driver')}
            style={{
              padding: '0.6rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: role === 'driver' ? '#e0f2fe' : 'transparent',
              color: role === 'driver' ? '#0369a1' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.3rem',
              transition: 'var(--transition-fast)'
            }}
          >
            <Car size={16} /> Driver
          </button>

          <button
            type="button"
            onClick={() => setRole('passenger')}
            style={{
              padding: '0.6rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: role === 'passenger' ? '#f3e8ff' : 'transparent',
              color: role === 'passenger' ? '#6b21a8' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.3rem',
              transition: 'var(--transition-fast)'
            }}
          >
            <User size={16} /> Passenger
          </button>

          <button
            type="button"
            onClick={() => setRole('admin')}
            style={{
              padding: '0.6rem',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: role === 'admin' ? '#fef3c7' : 'transparent',
              color: role === 'admin' ? '#92400e' : 'var(--text-muted)',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.3rem',
              transition: 'var(--transition-fast)'
            }}
          >
            <Shield size={16} /> Admin
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="name@domain.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Create Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: '1rem', padding: '0.85rem' }}
          >
            <UserPlus size={18} /> {loading ? 'Creating account...' : 'Register Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Already have an account? <Link to="/login" style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};
