import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { run, getOne } from '../db.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Multer file upload configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${req.user.email.replace('@', '_')}_${file.fieldname}_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } }); // 5MB limit

// POST /api/verification/upload - Driver uploads ID card and license
router.post(
  '/upload',
  authenticateToken,
  requireRole('driver'),
  upload.fields([{ name: 'id_card' }, { name: 'license' }]),
  async (req, res) => {
    try {
      const user_email = req.user.email;
      const id_card_url = req.files?.id_card ? `/uploads/${req.files.id_card[0].filename}` : null;
      const license_url = req.files?.license ? `/uploads/${req.files.license[0].filename}` : null;

      const existing = await getOne('SELECT id FROM verifications WHERE user_email = ?', [user_email]);

      if (existing) {
        await run(
          'UPDATE verifications SET id_card_url = COALESCE(?, id_card_url), license_url = COALESCE(?, license_url), status = "pending", submitted_at = CURRENT_TIMESTAMP WHERE user_email = ?',
          [id_card_url, license_url, user_email]
        );
      } else {
        await run(
          'INSERT INTO verifications (user_email, id_card_url, license_url, status) VALUES (?, ?, ?, "pending")',
          [user_email, id_card_url, license_url]
        );
      }

      res.status(201).json({ message: 'Documents submitted for verification. Pending admin review.' });
    } catch (err) {
      console.error('Verification upload error:', err);
      res.status(500).json({ error: 'Failed to upload verification documents' });
    }
  }
);

// GET /api/verification/status - Check driver's verification status
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const record = await getOne(
      'SELECT status, submitted_at FROM verifications WHERE user_email = ?',
      [req.user.email]
    );
    res.json({ verification: record || { status: 'not_submitted' } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch verification status' });
  }
});

// GET /api/verification/all - Admin: get all pending verifications
router.get('/all', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { query } = await import('../db.js');
    const verifications = await query('SELECT * FROM verifications ORDER BY submitted_at DESC');
    res.json({ verifications });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch verifications' });
  }
});

// PUT /api/verification/:id/approve - Admin: approve or reject
router.put('/:id/approve', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { status } = req.body; // 'verified' or 'rejected'
    if (!['verified', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be verified or rejected' });
    }
    await run('UPDATE verifications SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: `Verification ${status} successfully` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update verification status' });
  }
});

export default router;
