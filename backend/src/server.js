import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { supabase } from './supabase.js';
import { requireAuth, verifyToken } from './auth.js';

const origin = process.env.CLIENT_URL || 'http://localhost:5173';
const app = express();
app.use(cors({ origin }));
app.use(express.json());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin } });

// Each logged-in user joins a private room named by their user id
io.use(async (socket, next) => {
  const user = await verifyToken(socket.handshake.auth?.token);
  if (!user) return next(new Error('unauthorized'));
  socket.join(user.id);
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

// All other users (contact list)
app.get('/api/users', requireAuth, async (req, res) => {
  const { data, error } = await supabase.from('profiles').select('id, username').neq('id', req.user.id).order('username');
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Conversation with one user
app.get('/api/messages/:userId', requireAuth, async (req, res) => {
  const me = req.user.id, other = req.params.userId;
  const { data, error } = await supabase.from('messages').select('*')
    .or(`and(sender_id.eq.${me},receiver_id.eq.${other}),and(sender_id.eq.${other},receiver_id.eq.${me})`)
    .order('created_at', { ascending: true }).limit(500);
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// Send message -> save in Supabase -> push live to both users
app.post('/api/messages', requireAuth, async (req, res) => {
  const { receiver_id, content } = req.body;
  if (!receiver_id || !content?.trim()) return res.status(400).json({ error: 'receiver_id and content required' });
  const { data, error } = await supabase.from('messages')
    .insert({ sender_id: req.user.id, receiver_id, content: content.trim() }).select().single();
  if (error) return res.status(500).json({ error: error.message });
  io.to(receiver_id).to(req.user.id).emit('message', data);
  res.status(201).json(data);
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
