import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import { seedDatabase } from './utils/seeder.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import causeRoutes from './routes/causeRoutes.js';
import eventRoutes from './routes/eventRoutes.js';
import volunteerRoutes from './routes/volunteerRoutes.js';
import donationRoutes from './routes/donationRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';
import statsRoutes from './routes/statsRoutes.js';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);

// Security HTTP headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

// Initialize DB and Auto-Seeder
await connectDB();
await seedDatabase();

// CORS configuration supporting local dev, Vercel, and custom production domains
const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const devOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173'
];

const isProduction = process.env.NODE_ENV === 'production';
const productionDefaults = ['https://rido-ngo.vercel.app'];

const isAllowedOrigin = (origin) => {
  const normalizedOrigin = origin.replace(/\/+$/, '');

  // Always allow explicitly configured CLIENT_URL origins, production default, or wildcard
  if (
    configuredOrigins.includes('*') ||
    configuredOrigins.includes(normalizedOrigin) ||
    productionDefaults.includes(normalizedOrigin)
  ) {
    return true;
  }

  // Allow localhost/dev origins when not in production
  if (!isProduction && devOrigins.includes(normalizedOrigin)) {
    return true;
  }

  // Allow HTTPS Vercel production and preview deployments
  try {
    const parsed = new URL(normalizedOrigin);
    if (parsed.protocol === 'https:' && parsed.hostname.endsWith('.vercel.app')) {
      return true;
    }

    // Allow www. / non-www. counterpart of configured CLIENT_URL domains
    for (const allowed of configuredOrigins) {
      if (allowed === '*') continue;
      try {
        const allowedUrl = new URL(allowed);
        const stripWww = (h) => h.replace(/^www\./, '');
        if (
          parsed.protocol === allowedUrl.protocol &&
          stripWww(parsed.hostname) === stripWww(allowedUrl.hostname)
        ) {
          return true;
        }
      } catch {
        // Ignore malformed CLIENT_URL entry
      }
    }
  } catch {
    return false;
  }

  return false;
};

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server, curl, health checks, and mobile apps with no origin
      if (!origin) return callback(null, true);
      if (isAllowedOrigin(origin) || !isProduction) {
        return callback(null, true);
      }
      console.warn(`[CORS] Blocked request from unauthorized origin: ${origin}`);
      const corsError = new Error(`CORS blocked for origin: ${origin}`);
      corsError.statusCode = 403;
      return callback(corsError);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Body parsers
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static uploads if fallback local storage is used
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

// Health check endpoint (Requirement 22)
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  res.json({
    status: 'ok',
    service: 'RIDO REST API',
    uptime: `${Math.floor(process.uptime())} seconds`,
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStateMap[dbState] || 'unknown',
      connected: dbState === 1
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/causes', causeRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/volunteers', volunteerRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/stats', statsRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to RIDO API Services',
    healthCheck: '/api/health',
    documentation: 'See README.md for endpoint specifications'
  });
});

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(` RIDO API Server active on port ${PORT}`);
  console.log(` Mode: ${process.env.NODE_ENV || 'development'}`);
  console.log(` Health check: http://localhost:${PORT}/api/health`);
  console.log(`=========================================`);
});
