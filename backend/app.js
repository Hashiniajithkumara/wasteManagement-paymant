import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import paymentRoutes from './routes/paymentRoutes.js';
import billRoutes from './routes/billRoutes.js';

const app = express();

// Basic middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate limiter (simple default)
const limiter = rateLimit({ windowMs: 60 * 1000, max: 200 });
app.use(limiter);

// Routes
app.use('/api/payments', paymentRoutes);
app.use('/api/bills', billRoutes);

// Health
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Compatibility health endpoint used by smoke tests and uptime probes
// returns plain text 'OK' so external checks that expect that format succeed
app.get('/api/health', (req, res) => res.send('OK'));

// 404
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

export default app;
