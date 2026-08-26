import express from 'express';
import { query, getOne } from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// GET /api/admin/dashboard - Overview stats, all bookings, and contact messages (Admin only)
router.get('/dashboard', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const totalUsers = await getOne('SELECT COUNT(*) as count FROM users');
    const totalRides = await getOne('SELECT COUNT(*) as count FROM rides');
    const totalBookings = await getOne('SELECT COUNT(*) as count FROM bookings');
    const totalFeedback = await getOne('SELECT COUNT(*) as count FROM feedback');

    const bookings = await query(
      `SELECT b.id as booking_id, b.passenger_name, b.passenger_email, b.status, b.booked_at,
              r.rstart, r.rstop, r.rdate, r.driver_email
       FROM bookings b
       JOIN rides r ON b.ride_id = r.id
       ORDER BY b.booked_at DESC`
    );

    const contactMessages = await query(
      'SELECT * FROM contact_messages ORDER BY created_at DESC'
    );

    const feedbackList = await query(
      'SELECT * FROM feedback ORDER BY created_at DESC'
    );

    res.json({
      stats: {
        users: totalUsers.count,
        rides: totalRides.count,
        bookings: totalBookings.count,
        feedback: totalFeedback.count
      },
      bookings,
      contactMessages,
      feedbackList
    });
  } catch (err) {
    console.error('Admin dashboard error:', err);
    res.status(500).json({ error: 'Server error loading admin dashboard' });
  }
});

export default router;
