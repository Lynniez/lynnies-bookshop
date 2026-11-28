import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';

const app = express();

// CORS: allow the React development origins (override with CLIENT_ORIGIN, comma separated)
const origins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://localhost:3000').split(',');
app.use(cors({ origin: origins }));
app.use(express.json());

// Rate limiting: 100 requests / 15 min for the whole API, 5 / 15 min for login (per client IP)
const WINDOW = 15 * 60 * 1000;
const apiLimiter = rateLimit({
  windowMs: WINDOW, limit: Number(process.env.API_RATE_MAX) || 100,
  standardHeaders: 'draft-7', legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
});
const loginLimiter = rateLimit({
  windowMs: WINDOW, limit: Number(process.env.LOGIN_RATE_MAX) || 5,
  standardHeaders: 'draft-7', legacyHeaders: false,
  message: { message: 'Too many login attempts, please try again in 15 minutes.' },
});
app.use('/api', apiLimiter);
app.use('/api/auth/login', loginLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.get('/', (req, res) => res.json({ message: 'API running successfully' }));

// 404 and error handlers: always answer in JSON, with the same { message } format
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.name === 'CastError') return res.status(400).json({ message: `Invalid value for "${err.path}"` });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  if (err.code === 11000) return res.status(409).json({ message: 'Duplicate value' });
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

export default app;
