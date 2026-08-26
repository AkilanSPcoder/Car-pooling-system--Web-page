import express from 'express';
import { run } from '../db.js';

const router = express.Router();

// POST /api/public/contact - Submit contact message
router.post('/contact', async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email, and message are required' });
    }

    await run(
      'INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)',
      [name, email, message]
    );

    res.status(201).json({ message: 'Thank you! Your message has been sent successfully.' });
  } catch (err) {
    console.error('Contact submission error:', err);
    res.status(500).json({ error: 'Server error submitting contact message' });
  }
});

// POST /api/public/feedback - Submit system feedback
router.post('/feedback', async (req, res) => {
  try {
    const { name, message } = req.body;

    if (!name || !message) {
      return res.status(400).json({ error: 'Name and feedback message are required' });
    }

    await run(
      'INSERT INTO feedback (name, message) VALUES (?, ?)',
      [name, message]
    );

    res.status(201).json({ message: 'Thank you for your feedback!' });
  } catch (err) {
    console.error('Feedback submission error:', err);
    res.status(500).json({ error: 'Server error submitting feedback' });
  }
});

export default router;
