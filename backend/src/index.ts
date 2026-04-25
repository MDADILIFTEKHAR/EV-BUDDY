import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { errorHandler } from './middleware/errorHandler';

// Route modular imports
import authRoutes from './routes/auth';
import tripRoutes from './routes/trip';
import chargerRoutes from './routes/chargers';
import bookingRoutes from './routes/booking';
import paymentRoutes from './routes/payments';
import aiRoutes from './routes/ai';
import locationRoutes from './routes/location';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Application-level Middleware
app.use(cors());
app.use(express.json());

// Main Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'EV Smart Assistant API Running! 🚀' });
});

// Modular Feature Routes
app.use('/api/auth', authRoutes);
app.use('/api/trip', tripRoutes);
app.use('/api/location', locationRoutes);
app.use('/api/chargers', chargerRoutes);
app.use('/api/booking', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/ai', aiRoutes);

// Global Error Handler Array
app.use(errorHandler);

app.listen(port, () => {
  console.log(`[Express API]: Server running beautifully on port ${port} ⚡`);
});
