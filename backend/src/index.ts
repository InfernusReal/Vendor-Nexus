import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { config } from './config/config';
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFoundHandler';
import { logger } from './utils/logger';

// Import routes
import authRoutes from './routes/auth';
import vendorRoutes from './routes/vendors';
import orderRoutes from './routes/orders';
import invoiceRoutes from './routes/invoices';
import attachmentRoutes from './routes/attachments';
import dashboardRoutes from './routes/dashboard';
import userRoutes from './routes/users';

const app = express();

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMaxRequests,
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// CORS configuration
const normalizeOrigin = (origin?: string | null) =>
  origin ? origin.replace(/\/$/, '').toLowerCase() : origin;

const allowedOrigins = config.corsOrigin;
const normalizedAllowedOrigins = allowedOrigins
  .map((origin) => normalizeOrigin(origin))
  .filter((origin): origin is string => Boolean(origin));
const allowAll = normalizedAllowedOrigins.includes('*');

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    if (allowAll) {
      return callback(null, true);
    }

    if (!origin) {
      const fallback = allowedOrigins[0] ?? '*';
      return callback(null, fallback === '*' ? true : fallback);
    }

    const normalizedOrigin = normalizeOrigin(origin);
    const isAllowed =
      !!normalizedOrigin
      && (normalizedAllowedOrigins.includes(normalizedOrigin)
        || (config.nodeEnv === 'development' && normalizedOrigin.startsWith('http://localhost')));

    if (isAllowed) {
      return callback(null, true);
    }

    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// General middleware
app.use(compression());
app.use(morgan('combined', {
  stream: { write: (message) => logger.info(message.trim()) }
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static files for uploads
app.use('/uploads', express.static(config.uploadPath));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/attachments', attachmentRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
const PORT = config.port;
app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT} in ${config.nodeEnv} mode`);
  logger.info(`🔗 Health check: http://localhost:${PORT}/health`);
  logger.info(`📝 API Documentation: http://localhost:${PORT}/api`);
});

export default app;
