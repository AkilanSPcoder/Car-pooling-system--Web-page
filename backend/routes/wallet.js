import express from 'express';
import { run, query, getOne } from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/wallet - Get current user wallet balance and transactions
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user_email = req.user.email;

    let wallet = await getOne('SELECT * FROM wallets WHERE user_email = ?', [user_email]);
    if (!wallet) {
      await run('INSERT INTO wallets (user_email, balance) VALUES (?, 500)', [user_email]);
      wallet = { user_email, balance: 500 };
    }

    const transactions = await query(
      'SELECT * FROM wallet_transactions WHERE user_email = ? ORDER BY created_at DESC LIMIT 20',
      [user_email]
    );

    res.json({ wallet, transactions });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch wallet' });
  }
});

// POST /api/wallet/topup - Add funds to wallet
router.post('/topup', authenticateToken, async (req, res) => {
  try {
    const { amount } = req.body;
    const user_email = req.user.email;

    if (!amount || amount <= 0) {
      return res.status(400).json({ error: 'Invalid top-up amount' });
    }

    const existing = await getOne('SELECT * FROM wallets WHERE user_email = ?', [user_email]);
    if (existing) {
      await run('UPDATE wallets SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP WHERE user_email = ?', [amount, user_email]);
    } else {
      await run('INSERT INTO wallets (user_email, balance) VALUES (?, ?)', [user_email, amount]);
    }

    await run(
      'INSERT INTO wallet_transactions (user_email, amount, type, description) VALUES (?, ?, "credit", "Wallet Top-Up")',
      [user_email, amount]
    );

    const updated = await getOne('SELECT * FROM wallets WHERE user_email = ?', [user_email]);
    res.json({ message: `₹${amount} added to your wallet`, wallet: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to process top-up' });
  }
});

export default router;
