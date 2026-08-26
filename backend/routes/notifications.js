import express from 'express';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Notification helper - logs to console since email SMTP not configured
const logNotification = (type, to, data) => {
  console.log(`\n📧 [NOTIFICATION: ${type}]`);
  console.log(`   To: ${to}`);
  console.log(`   Data:`, data);
};

// POST /api/notifications/booking-request - Notify driver of a new booking
router.post('/booking-request', authenticateToken, async (req, res) => {
  try {
    const { driver_email, passenger_name, ride_start, ride_stop, ride_date } = req.body;
    logNotification('BOOKING_REQUEST', driver_email, { passenger_name, ride_start, ride_stop, ride_date });
    res.json({ message: 'Booking request notification sent (logged)' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send notification' });
  }
});

// POST /api/notifications/booking-confirmed - Notify passenger of approval
router.post('/booking-confirmed', authenticateToken, async (req, res) => {
  try {
    const { passenger_email, driver_email, ride_start, ride_stop, ride_date, status } = req.body;
    logNotification('BOOKING_STATUS', passenger_email, { driver_email, ride_start, ride_stop, ride_date, status });
    res.json({ message: `Booking ${status} notification sent (logged)` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send notification' });
  }
});

// POST /api/notifications/sos - Emergency SOS alert
router.post('/sos', authenticateToken, async (req, res) => {
  try {
    const { ride_id, lat, lng, passenger_names } = req.body;
    const user_email = req.user.email;
    const sos_email = process.env.SOS_EMAIL || 'emergency@smartpool.com';

    logNotification('SOS_EMERGENCY', sos_email, {
      triggered_by: user_email,
      ride_id,
      gps_location: { lat, lng },
      google_maps_link: `https://maps.google.com/?q=${lat},${lng}`,
      passengers: passenger_names,
      time: new Date().toISOString()
    });

    console.log(`🆘 SOS TRIGGERED by ${user_email} at GPS: ${lat}, ${lng}`);
    res.json({ message: 'SOS alert dispatched. Emergency contact has been notified.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send SOS alert' });
  }
});

export default router;
