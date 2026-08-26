import express from 'express';
import { run, query, getOne } from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// POST /api/bookings - Request a booking (Passenger only)
router.post('/', authenticateToken, requireRole('passenger'), async (req, res) => {
  try {
    const { ride_id } = req.body;
    const passenger_email = req.user.email;
    const passenger_name = req.user.name;

    if (!ride_id) {
      return res.status(400).json({ error: 'Ride ID is required' });
    }

    const ride = await getOne('SELECT * FROM rides WHERE id = ?', [ride_id]);
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    if (ride.rseats <= 0) {
      return res.status(400).json({ error: 'No available seats on this ride' });
    }

    // Check if passenger already requested this ride
    const existing = await getOne(
      'SELECT id FROM bookings WHERE ride_id = ? AND passenger_email = ? AND status != "cancelled"',
      [ride_id, passenger_email]
    );

    if (existing) {
      return res.status(400).json({ error: 'You have already booked or requested this ride' });
    }

    const result = await run(
      'INSERT INTO bookings (ride_id, passenger_email, passenger_name, status) VALUES (?, ?, ?, "requested")',
      [ride_id, passenger_email, passenger_name]
    );

    res.status(201).json({
      message: 'Booking request sent successfully',
      bookingId: result.id
    });
  } catch (err) {
    console.error('Error booking ride:', err);
    res.status(500).json({ error: 'Server error while processing booking' });
  }
});

// GET /api/bookings/my-bookings - Passenger bookings list
router.get('/my-bookings', authenticateToken, requireRole('passenger'), async (req, res) => {
  try {
    const passenger_email = req.user.email;
    const bookings = await query(
      `SELECT b.id as booking_id, b.status, b.booked_at, r.id as ride_id, r.rstart, r.rstop, r.rmid, r.rdate, r.driver_email
       FROM bookings b
       JOIN rides r ON b.ride_id = r.id
       WHERE b.passenger_email = ?
       ORDER BY b.booked_at DESC`,
      [passenger_email]
    );

    res.json({ bookings });
  } catch (err) {
    console.error('Error fetching passenger bookings:', err);
    res.status(500).json({ error: 'Server error while fetching bookings' });
  }
});

// GET /api/bookings/driver-requests - Booking requests for driver's rides
router.get('/driver-requests', authenticateToken, requireRole('driver'), async (req, res) => {
  try {
    const driver_email = req.user.email;
    const requests = await query(
      `SELECT b.id as booking_id, b.passenger_name, b.passenger_email, b.status, b.booked_at,
              r.id as ride_id, r.rstart, r.rstop, r.rdate, r.rseats
       FROM bookings b
       JOIN rides r ON b.ride_id = r.id
       WHERE r.driver_email = ?
       ORDER BY b.booked_at DESC`,
      [driver_email]
    );

    res.json({ requests });
  } catch (err) {
    console.error('Error fetching driver requests:', err);
    res.status(500).json({ error: 'Server error while fetching requests' });
  }
});

// PUT /api/bookings/:id/status - Confirm or cancel booking (Driver, Passenger, or Admin)
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    const bookingId = req.params.id;
    const { status } = req.body; // 'confirmed' or 'cancelled'

    if (!['confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Status must be confirmed or cancelled' });
    }

    const booking = await getOne(
      `SELECT b.*, r.driver_email, r.rseats, r.id as ride_id
       FROM bookings b
       JOIN rides r ON b.ride_id = r.id
       WHERE b.id = ?`,
      [bookingId]
    );

    if (!booking) {
      return res.status(404).json({ error: 'Booking request not found' });
    }

    // Permission checks
    const user = req.user;
    const isDriverOfRide = user.role === 'driver' && user.email === booking.driver_email;
    const isPassengerOfBooking = user.role === 'passenger' && user.email === booking.passenger_email;
    const isAdmin = user.role === 'admin';

    if (!isDriverOfRide && !isPassengerOfBooking && !isAdmin) {
      return res.status(403).json({ error: 'You are not authorized to update this booking' });
    }

    // If confirming, check available seats and decrement seat count
    if (status === 'confirmed' && booking.status !== 'confirmed') {
      if (booking.rseats <= 0) {
        return res.status(400).json({ error: 'No available seats left on this ride' });
      }
      await run('UPDATE rides SET rseats = rseats - 1 WHERE id = ?', [booking.ride_id]);
    }

    // If cancelling a confirmed booking, restore seat count
    if (status === 'cancelled' && booking.status === 'confirmed') {
      await run('UPDATE rides SET rseats = rseats + 1 WHERE id = ?', [booking.ride_id]);
    }

    await run('UPDATE bookings SET status = ? WHERE id = ?', [status, bookingId]);

    res.json({ message: `Booking status updated to ${status}` });
  } catch (err) {
    console.error('Error updating booking status:', err);
    res.status(500).json({ error: 'Server error while updating booking' });
  }
});

export default router;
