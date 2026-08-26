import express from 'express';
import { run, query } from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// POST /api/rides - Create a new ride posting (Driver only)
router.post('/', authenticateToken, requireRole('driver'), async (req, res) => {
  try {
    const { rstart, rstop, rmid, rseats, rdate } = req.body;
    const driver_email = req.user.email;

    if (!rstart || !rstop || !rseats || !rdate) {
      return res.status(400).json({ error: 'Please provide start location, destination, seats, and date' });
    }

    const result = await run(
      'INSERT INTO rides (driver_email, rstart, rstop, rmid, rseats, rdate) VALUES (?, ?, ?, ?, ?, ?)',
      [driver_email, rstart, rstop, rmid || '', parseInt(rseats, 10), rdate]
    );

    res.status(201).json({
      message: 'Ride posted successfully',
      rideId: result.id
    });
  } catch (err) {
    console.error('Error posting ride:', err);
    res.status(500).json({ error: 'Server error while posting ride' });
  }
});

// GET /api/rides/search - Search available rides
router.get('/search', async (req, res) => {
  try {
    const { from, to, date } = req.query;

    let sql = 'SELECT * FROM rides WHERE rseats > 0';
    const params = [];

    if (from) {
      sql += ' AND LOWER(rstart) LIKE ?';
      params.push(`%${from.toLowerCase()}%`);
    }
    if (to) {
      sql += ' AND LOWER(rstop) LIKE ?';
      params.push(`%${to.toLowerCase()}%`);
    }
    if (date) {
      sql += ' AND rdate = ?';
      params.push(date);
    }

    sql += ' ORDER BY created_at DESC';

    const rides = await query(sql, params);
    res.json({ rides });
  } catch (err) {
    console.error('Error searching rides:', err);
    res.status(500).json({ error: 'Server error while searching rides' });
  }
});

// GET /api/rides/driver - Fetch driver's posted rides
router.get('/driver', authenticateToken, requireRole('driver'), async (req, res) => {
  try {
    const driver_email = req.user.email;
    const rides = await query(
      'SELECT * FROM rides WHERE driver_email = ? ORDER BY created_at DESC',
      [driver_email]
    );
    res.json({ rides });
  } catch (err) {
    console.error('Error fetching driver rides:', err);
    res.status(500).json({ error: 'Server error while fetching driver rides' });
  }
});

export default router;
