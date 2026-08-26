import express from 'express';
import { run, query, getOne } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// POST /api/reviews - Submit a rating and review
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { ride_id, reviewee_email, rating, comment } = req.body;
    const reviewer_email = req.user.email;

    if (!ride_id || !reviewee_email || !rating) {
      return res.status(400).json({ error: 'ride_id, reviewee_email, and rating are required' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check if this reviewer already submitted for this ride
    const existing = await getOne(
      'SELECT id FROM reviews WHERE ride_id = ? AND reviewer_email = ?',
      [ride_id, reviewer_email]
    );
    if (existing) {
      return res.status(400).json({ error: 'You have already submitted a review for this ride' });
    }

    await run(
      'INSERT INTO reviews (ride_id, reviewer_email, reviewee_email, rating, comment) VALUES (?, ?, ?, ?, ?)',
      [ride_id, reviewer_email, reviewee_email, rating, comment || '']
    );

    res.status(201).json({ message: 'Review submitted successfully' });
  } catch (err) {
    console.error('Review submission error:', err);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// GET /api/reviews/:email - Get a user's average rating and review history
router.get('/:email', async (req, res) => {
  try {
    const { email } = req.params;

    const reviews = await query(
      'SELECT * FROM reviews WHERE reviewee_email = ? ORDER BY created_at DESC',
      [email]
    );

    const avgRow = await getOne(
      'SELECT AVG(rating) as avg_rating, COUNT(*) as total FROM reviews WHERE reviewee_email = ?',
      [email]
    );

    res.json({
      reviews,
      avg_rating: avgRow?.avg_rating ? parseFloat(avgRow.avg_rating.toFixed(1)) : null,
      total_reviews: avgRow?.total || 0
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

export default router;
