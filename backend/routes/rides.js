import express from 'express';
import { run, query, getOne } from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// POST /api/rides - Create a new ride posting (Driver only) with OSRM routing + fare
router.post('/', authenticateToken, requireRole('driver'), async (req, res) => {
  try {
    const { rstart, rstop, rmid, rseats, rdate } = req.body;
    const driver_email = req.user.email;

    if (!rstart || !rstop || !rseats || !rdate) {
      return res.status(400).json({ error: 'Please provide start location, destination, seats, and date' });
    }

    const seats = parseInt(rseats, 10);

    // ── OSRM Route Calculation via Nominatim + OSRM ──────────────────────────
    let distance_km = 0;
    let duration_mins = 0;
    let fare_per_seat = 0;

    try {
      // Geocode start location
      const startGeo = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(rstart)}`
      );
      const startData = await startGeo.json();

      // Geocode destination location
      const stopGeo = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(rstop)}`
      );
      const stopData = await stopGeo.json();

      if (startData.length > 0 && stopData.length > 0) {
        const startLng = parseFloat(startData[0].lon);
        const startLat = parseFloat(startData[0].lat);
        const stopLng = parseFloat(stopData[0].lon);
        const stopLat = parseFloat(stopData[0].lat);

        // OSRM Public API route calculation
        const osrmRes = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${stopLng},${stopLat}?overview=false`
        );
        const osrmData = await osrmRes.json();

        if (osrmData.code === 'Ok' && osrmData.routes.length > 0) {
          distance_km = parseFloat((osrmData.routes[0].distance / 1000).toFixed(2));
          duration_mins = parseFloat((osrmData.routes[0].duration / 60).toFixed(1));
          // Fare formula: Base ₹30 + (₹6 per km) split across seats
          fare_per_seat = parseFloat(((30 + distance_km * 6) / seats).toFixed(2));
        }
      }
    } catch (routeErr) {
      console.warn('OSRM routing failed, using defaults:', routeErr.message);
    }

    const result = await run(
      'INSERT INTO rides (driver_email, rstart, rstop, rmid, rseats, rdate, distance_km, duration_mins, fare_per_seat) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [driver_email, rstart, rstop, rmid || '', seats, rdate, distance_km, duration_mins, fare_per_seat]
    );

    res.status(201).json({
      message: 'Ride posted successfully',
      rideId: result.id,
      distance_km,
      duration_mins,
      fare_per_seat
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
