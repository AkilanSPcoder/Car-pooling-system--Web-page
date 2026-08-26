import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogIn, UserCheck, Car, User, Shield } from 'lucide-react';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('driver');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, password, role);
      if (user.role === 'driver') navigate('/offer-ride');
      else if (user.role === 'passenger') navigate('/search-ride');
      else navigate('/admin');
    } catch (err) {
      setError(err.message || 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '480px', marginTop: '3rem' }}>
      <div className="glass-panel" style={{ padding: '2.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>
            Welcome Back to <span className="gradient-text">SmartPool</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Sign in to manage your rides, bookings, and journey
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
            <label>Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="e.g. driver@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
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
            <LogIn size={18} /> {loading ? 'Signing in...' : `Sign in as ${role.toUpperCase()}`}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Don't have an account yet? <Link to="/register" style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>Create an account</Link>
        </p>
      </div>
    </div>
  );
};
