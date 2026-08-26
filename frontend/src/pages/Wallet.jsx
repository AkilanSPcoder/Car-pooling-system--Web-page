import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Wallet as WalletIcon, TrendingUp, TrendingDown, PlusCircle, History } from 'lucide-react';

export const Wallet = () => {
  const { token } = useContext(AuthContext);
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [topupAmt, setTopupAmt] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchWallet = async () => {
    try {
      const res = await fetch('/api/wallet', { headers: { 'Authorization': `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) { setWallet(data.wallet); setTransactions(data.transactions || []); }
    } catch { }
    setLoading(false);
  };

  useEffect(() => { fetchWallet(); }, [token]);

  const handleTopUp = async () => {
    const amount = parseFloat(topupAmt);
    if (!amount || amount <= 0) { setError('Enter a valid amount'); return; }
    setMessage(''); setError('');
    try {
      const res = await fetch('/api/wallet/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ amount })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessage(data.message);
      setTopupAmt('');
      fetchWallet();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.2rem' }}>
          My <span className="gradient-text">Wallet</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Manage your SmartPool balance and transaction history</p>
      </div>

      {loading ? (
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>Loading wallet...</div>
      ) : (
        <div className="grid-2" style={{ alignItems: 'start' }}>

          {/* Balance Card */}
          <div className="glass-panel" style={{ padding: '2.5rem', textAlign: 'center', background: 'var(--gradient-main)', color: '#fff', border: 'none' }}>
            <WalletIcon size={48} style={{ marginBottom: '1rem', opacity: 0.9 }} />
            <div style={{ fontSize: '0.9rem', opacity: 0.8, marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Current Balance</div>
            <div style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1 }}>
              ₹{wallet?.balance?.toFixed(2) ?? '0.00'}
            </div>

            {/* Top-Up Form */}
            <div style={{ marginTop: '2rem', display: 'flex', gap: '0.75rem' }}>
              <input
                type="number"
                min="50"
                max="10000"
                placeholder="Enter amount"
                value={topupAmt}
                onChange={e => setTopupAmt(e.target.value)}
                style={{ flex: 1, padding: '0.65rem 1rem', borderRadius: '12px', border: '2px solid rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.15)', color: '#fff', fontSize: '1rem' }}
              />
              <button onClick={handleTopUp} style={{ background: 'rgba(255,255,255,0.9)', color: '#1d4ed8', border: 'none', borderRadius: '12px', padding: '0.65rem 1rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}>
                <PlusCircle size={18} /> Top Up
              </button>
            </div>

            {message && <div style={{ marginTop: '1rem', background: 'rgba(255,255,255,0.2)', borderRadius: '8px', padding: '0.5rem 1rem', fontSize: '0.9rem' }}>✅ {message}</div>}
            {error && <div style={{ marginTop: '1rem', background: 'rgba(220,38,38,0.3)', borderRadius: '8px', padding: '0.5rem 1rem', fontSize: '0.9rem' }}>❌ {error}</div>}
          </div>

          {/* Transactions List */}
          <div className="glass-panel" style={{ padding: '1.5rem', maxHeight: '450px', overflowY: 'auto' }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <History size={20} color="var(--accent-blue)" /> Transaction History
            </h3>
            {transactions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem 0' }}>No transactions yet</p>
            ) : (
              transactions.map((tx, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 0', borderBottom: i < transactions.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {tx.type === 'credit'
                      ? <TrendingUp size={20} color="var(--accent-emerald)" />
                      : <TrendingDown size={20} color="var(--accent-rose)" />}
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{tx.description}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>{new Date(tx.created_at).toLocaleString()}</div>
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, color: tx.type === 'credit' ? 'var(--accent-emerald)' : 'var(--accent-rose)', fontSize: '1rem' }}>
                    {tx.type === 'credit' ? '+' : '-'}₹{tx.amount?.toFixed(2)}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
