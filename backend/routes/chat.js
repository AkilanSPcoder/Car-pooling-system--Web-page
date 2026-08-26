import express from 'express';
import { run, query } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/chat/:ride_id/messages - Fetch message history for a ride room
router.get('/:ride_id/messages', authenticateToken, async (req, res) => {
  try {
    const { ride_id } = req.params;
    const messages = await query(
      'SELECT * FROM messages WHERE ride_id = ? ORDER BY created_at ASC',
      [ride_id]
    );
    res.json({ messages });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// POST /api/chat/:ride_id/message - Save and emit a chat message
router.post('/:ride_id/message', authenticateToken, async (req, res) => {
  try {
    const { ride_id } = req.params;
    const { receiver_email, content } = req.body;
    const sender_email = req.user.email;

    if (!content || !receiver_email) {
      return res.status(400).json({ error: 'Content and receiver are required' });
    }

    await run(
      'INSERT INTO messages (ride_id, sender_email, receiver_email, content) VALUES (?, ?, ?, ?)',
      [ride_id, sender_email, receiver_email, content]
    );

    res.status(201).json({ message: 'Message sent' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send message' });
  }
});

export default router;
