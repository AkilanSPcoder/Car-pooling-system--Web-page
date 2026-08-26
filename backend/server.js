import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb } from './db.js';
import { JWT_SECRET } from './middleware/auth.js';

import authRoutes from './routes/auth.js';
import rideRoutes from './routes/rides.js';
import bookingRoutes from './routes/bookings.js';
import adminRoutes from './routes/admin.js';
import publicRoutes from './routes/public.js';
import chatRoutes from './routes/chat.js';
import reviewRoutes from './routes/reviews.js';
import verificationRoutes from './routes/verification.js';
import notificationRoutes from './routes/notifications.js';
import walletRoutes from './routes/wallet.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const PORT = process.env.PORT || 5000;

// ── Socket.io setup ────────────────────────────────────────────────────────
export const io = new SocketServer(httpServer, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

// JWT handshake authentication for Socket.io
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) {
    // Allow anonymous connections for public tracking (passengers searching)
    socket.user = null;
    return next();
  }
  try {
    socket.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    next(new Error('Invalid token'));
  }
});

io.on('connection', (socket) => {
  const userEmail = socket.user?.email || 'anonymous';
  console.log(`🔌 Socket connected: ${userEmail}`);

  // Join a specific ride room for tracking & chat
  socket.on('join_ride_room', (rideId) => {
    const room = `room:ride_${rideId}`;
    socket.join(room);
    console.log(`📍 ${userEmail} joined ${room}`);
  });

  // Driver broadcasts live GPS location
  socket.on('driver_location', ({ rideId, lat, lng }) => {
    const room = `room:ride_${rideId}`;
    io.to(room).emit('driver_location_update', { lat, lng, timestamp: new Date().toISOString() });
  });

  // Real-time chat relay
  socket.on('send_message', ({ rideId, senderEmail, receiverEmail, content }) => {
    const room = `room:ride_${rideId}`;
    io.to(room).emit('new_message', {
      senderEmail,
      receiverEmail,
      content,
      created_at: new Date().toISOString()
    });
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Socket disconnected: ${userEmail}`);
  });
});

// ── Middleware ─────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// Serve uploaded verification files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── API Routes ─────────────────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/rides', rideRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/wallet', walletRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'SmartPool Enterprise API is running', socket: 'active' });
});

// ── Start Server ───────────────────────────────────────────────────────────
initDb()
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log(`🚀 SmartPool Express Backend running at http://localhost:${PORT}`);
      console.log(`⚡ Socket.io real-time engine active`);
    });
  })
  .catch((err) => {
    console.error('❌ Failed to initialize DB:', err);
  });
