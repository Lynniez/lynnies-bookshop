import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';

// OAuth 2.0 / OpenID Connect: accept a Google access token (enabled when GOOGLE_CLIENT_ID is set).
// Google's tokeninfo endpoint tells us whether the token is valid, which app it was issued to, and the user's email.
async function userFromGoogleToken(token) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return null;

  const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(token)}`);
  if (!res.ok) return null;
  const info = await res.json();
  const issuedToUs = info.aud === clientId || info.azp === clientId;
  if (!issuedToUs || !info.email || String(info.email_verified) !== 'true') return null;

  const email = info.email.toLowerCase();
  let user = await User.findOne({ email }).select('-password');
  if (!user) {
    const created = await User.create({
      name: email.split('@')[0], email, password: crypto.randomBytes(24).toString('hex'),
    });
    user = await User.findById(created._id).select('-password');
  }
  return user;
}

async function userFromOwnJwt(token) {
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return await User.findById(decoded.id).select('-password');
  } catch {
    return null;
  }
}

// Protects a route: expects "Authorization: Bearer <token>" (our JWT, or an OAuth2 access token)
export async function protect(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    const token = header.split(' ')[1];
    const user = (await userFromOwnJwt(token)) || (await userFromGoogleToken(token));
    if (!user) return res.status(401).json({ message: 'Invalid or expired token' });
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function adminOnly(req, res, next) {
  if (!req.user?.isAdmin) {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
}
