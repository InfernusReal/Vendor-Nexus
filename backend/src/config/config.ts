import dotenv from 'dotenv';

dotenv.config();

const parseDurationToMs = (value: string, fallback: number): number => {
  if (!value) return fallback;
  const trimmed = value.trim().toLowerCase();
  const match = trimmed.match(/^(\d+)(ms|s|m|h|d)$/);
  if (!match) {
    return fallback;
  }
  const amount = parseInt(match[1], 10);
  const unit = match[2];
  switch (unit) {
    case 'ms':
      return amount;
    case 's':
      return amount * 1000;
    case 'm':
      return amount * 60 * 1000;
    case 'h':
      return amount * 60 * 60 * 1000;
    case 'd':
      return amount * 24 * 60 * 60 * 1000;
    default:
      return fallback;
  }
};

const accessTtlRaw = process.env.JWT_EXPIRES_IN || '24h';
const refreshTtlRaw = process.env.JWT_REFRESH_EXPIRES_IN || '7d';
const accessTtlMs = parseDurationToMs(accessTtlRaw, 24 * 60 * 60 * 1000);
const refreshTtlMs = parseDurationToMs(refreshTtlRaw, 7 * 24 * 60 * 60 * 1000);

const parseOrigins = (value: string): string[] => value.split(',').map(origin => origin.trim()).filter(Boolean);

const corsOrigins = process.env.CORS_ORIGIN
  ? parseOrigins(process.env.CORS_ORIGIN)
  : ['http://localhost:3000', 'http://localhost:5173'];

export const config = {
  // Server Configuration
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT || '8000'),

  // Database Configuration
  databaseUrl: process.env.DATABASE_URL || 'mysql://root:password@localhost:3306/vendor_portal',

  // JWT Configuration
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-this-in-production',
  jwtExpiresIn: accessTtlRaw,
  jwtExpiresInMs: accessTtlMs,
  jwtExpiresInSeconds: Math.max(Math.floor(accessTtlMs / 1000), 1),
  jwtRefreshExpiresIn: refreshTtlRaw,
  jwtRefreshExpiresInMs: refreshTtlMs,
  jwtRefreshExpiresInSeconds: Math.max(Math.floor(refreshTtlMs / 1000), 1),

  // File Upload Configuration
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760'), // 10MB
  uploadPath: process.env.UPLOAD_PATH || './uploads',

  // Redis Configuration
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',

  // RabbitMQ Configuration
  rabbitmqUrl: process.env.RABBITMQ_URL || 'amqp://localhost:5672',

  // CORS Configuration
  corsOrigin: corsOrigins,

  // Rate Limiting
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'), // 15 minutes
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),

  // Logging
  logLevel: process.env.LOG_LEVEL || 'info',

  // Security
  bcryptRounds: 12,
  
  // Business Rules
  defaultCurrency: 'USD',
  maxAttachmentSize: 50 * 1024 * 1024, // 50MB
  allowedFileTypes: ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg', 'gif', 'xlsx', 'xls'],
};

// Validation
if (!config.jwtSecret || config.jwtSecret === 'your-super-secret-jwt-key-change-this-in-production') {
  console.warn('Warning: Using default JWT secret. Please set JWT_SECRET environment variable.');
}

export default config;
