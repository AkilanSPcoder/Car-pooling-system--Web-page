import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { OfferRide } from './pages/OfferRide';
import { SearchRide } from './pages/SearchRide';
import { MyBookings } from './pages/MyBookings';
import { DriverRequests } from './pages/DriverRequests';
import { AdminDashboard } from './pages/AdminDashboard';
import { Contact } from './pages/Contact';
import { Feedback } from './pages/Feedback';
import { LiveTracking } from './pages/LiveTracking';
import { Wallet } from './pages/Wallet';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = React.useContext(AuthContext);

  if (loading) {
    return <div className="container" style={{ padding: '4rem', textAlign: 'center' }}>Loading session...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Navbar />
          <main style={{ flex: 1 }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/feedback" element={<Feedback />} />

              {/* Driver Routes */}
              <Route path="/offer-ride" element={
                <ProtectedRoute allowedRoles={['driver']}>
                  <OfferRide />
                </ProtectedRoute>
              } />
              <Route path="/driver-requests" element={
                <ProtectedRoute allowedRoles={['driver']}>
                  <DriverRequests />
                </ProtectedRoute>
              } />
              <Route path="/live-tracking" element={
                <ProtectedRoute allowedRoles={['driver', 'passenger']}>
                  <LiveTracking />
                </ProtectedRoute>
              } />

              {/* Passenger Routes */}
              <Route path="/search-ride" element={<SearchRide />} />
              <Route path="/my-bookings" element={
                <ProtectedRoute allowedRoles={['passenger']}>
                  <MyBookings />
                </ProtectedRoute>
              } />

              {/* Shared Authenticated Routes */}
              <Route path="/wallet" element={
                <ProtectedRoute allowedRoles={['driver', 'passenger']}>
                  <Wallet />
                </ProtectedRoute>
              } />

              {/* Admin Routes */}
              <Route path="/admin" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <footer style={{
            borderTop: '1px solid var(--glass-border)',
            padding: '1.5rem 0',
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            marginTop: '3rem'
          }}>
            <div className="container">
              © {new Date().getFullYear()} SmartPool Carpooling. Built with React & Node.js
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
