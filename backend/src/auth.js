import { supabase } from './supabase.js';

export async function verifyToken(token) {
  if (!token) return null;
  const { data, error } = await supabase.auth.getUser(token);
  return error ? null : data.user;
}

export async function requireAuth(req, res, next) {
  const user = await verifyToken(req.headers.authorization?.replace('Bearer ', ''));
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  req.user = user;
  next();
}
