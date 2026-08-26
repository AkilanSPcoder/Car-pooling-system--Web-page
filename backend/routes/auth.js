import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { run, getOne } from '../db.js';
import { JWT_SECRET, authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { uname, mailid, upwd, role } = req.body;

    if (!mailid || !upwd || !role) {
      return res.status(400).json({ error: 'Please provide email, password, and role' });
    }

    const validRoles = ['driver', 'passenger', 'admin'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: 'Invalid user role selected' });
    }

    const existingUser = await getOne('SELECT id FROM users WHERE mailid = ?', [mailid]);
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(upwd, 10);
    const result = await run(
      'INSERT INTO users (uname, mailid, upwd, role) VALUES (?, ?, ?, ?)',
      [uname || mailid.split('@')[0], mailid, hashedPassword, role]
    );

    const token = jwt.sign(
      { id: result.id, name: uname || mailid.split('@')[0], email: mailid, role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({
      message: 'User registered successfully',
      token,
      user: { id: result.id, name: uname || mailid.split('@')[0], email: mailid, role }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { mailid, upwd, role } = req.body;

    if (!mailid || !upwd) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }

    const user = await getOne('SELECT * FROM users WHERE mailid = ?', [mailid]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(upwd, user.upwd);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (role && user.role !== role) {
      return res.status(403).json({ error: `Account registered as ${user.role}, not ${role}` });
    }

    const token = jwt.sign(
      { id: user.id, name: user.uname, email: user.mailid, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      message: 'Login successful',
      token,
      user: { id: user.id, name: user.uname, email: user.mailid, role: user.role }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// GET /api/auth/me
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await getOne('SELECT id, uname, mailid, role FROM users WHERE id = ?', [req.user.id]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: { id: user.id, name: user.uname, email: user.mailid, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: 'Server error fetching user profile' });
  }
});

export default router;
