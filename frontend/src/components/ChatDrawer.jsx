import React, { useState, useEffect, useRef, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { getSocket } from '../utils/socket';
import { X, Send, MessageCircle } from 'lucide-react';

export const ChatDrawer = ({ rideId, otherUserEmail, isOpen, onClose }) => {
  const { token, user } = useContext(AuthContext);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef(null);

  // Load message history
  useEffect(() => {
    if (!isOpen || !rideId) return;
    setLoading(true);
    fetch(`/api/chat/${rideId}/messages`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(r => r.json())
      .then(d => { setMessages(d.messages || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [isOpen, rideId, token]);

  // Socket.io real-time listener
  useEffect(() => {
    if (!isOpen || !rideId) return;
    const socket = getSocket(token);
    socket.emit('join_ride_room', rideId);

    const handleNewMsg = (msg) => {
      setMessages(prev => [...prev, msg]);
    };
    socket.on('new_message', handleNewMsg);

    return () => { socket.off('new_message', handleNewMsg); };
  }, [isOpen, rideId, token]);

  // Auto-scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const content = input.trim();
    setInput('');

    // Emit via Socket.io for real-time delivery
    const socket = getSocket(token);
    socket.emit('send_message', { rideId, senderEmail: user.email, receiverEmail: otherUserEmail, content });

    // Persist to DB
    await fetch(`/api/chat/${rideId}/message`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ receiver_email: otherUserEmail, content })
    });
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', right: 0, top: 0, bottom: 0, width: '380px', zIndex: 999,
      background: '#ffffff', boxShadow: '-8px 0 40px rgba(15, 23, 42, 0.15)',
      display: 'flex', flexDirection: 'column', borderLeft: '1px solid #e2e8f0'
    }}>
      {/* Header */}
      <div style={{
        padding: '1.25rem 1.5rem',
        background: 'var(--gradient-main)', color: '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <MessageCircle size={22} />
          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem' }}>In-Trip Chat</div>
            <div style={{ fontSize: '0.8rem', opacity: 0.85 }}>{otherUserEmail}</div>
          </div>
        </div>
        <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: '8px', color: '#fff', padding: '0.4rem', cursor: 'pointer' }}>
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {loading ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem' }}>Loading messages...</p>
        ) : messages.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem' }}>
            No messages yet. Say hello! 👋
          </p>
        ) : (
          messages.map((msg, i) => {
            const isMine = msg.sender_email === user.email || msg.senderEmail === user.email;
            return (
              <div key={i} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                <div style={{
                  maxWidth: '75%',
                  padding: '0.65rem 1rem',
                  borderRadius: isMine ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  background: isMine ? 'var(--gradient-main)' : '#f1f5f9',
                  color: isMine ? '#fff' : 'var(--text-main)',
                  fontSize: '0.9rem',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                }}>
                  {msg.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '1rem', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '0.75rem' }}>
        <input
          type="text"
          className="form-control"
          placeholder="Type a message..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSend()}
          style={{ flex: 1 }}
        />
        <button onClick={handleSend} className="btn-primary" style={{ padding: '0.65rem', minWidth: '44px' }}>
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};
