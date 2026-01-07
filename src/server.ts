import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { testDatabaseConnection } from './config/database';
import { connectRedis } from './config/redis';
import { runMigrations } from './database/migrate';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

// Import routes
import authRoutes from './routes/auth.routes';

dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// ========================================
// MIDDLEWARE
// ========================================

app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========================================
// ROUTES
// ========================================

// Health check routes
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: '🚀 Trading Platform API',
    version: '1.0.0',
    status: 'running',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);

// ========================================
// ERROR HANDLING
// ========================================

app.use(notFoundHandler);
app.use(errorHandler);

// ========================================
// DATABASE INITIALIZATION & SERVER START
// ========================================

const startServer = async () => {
  try {
    console.log('\n' + '='.repeat(50));
    console.log('🚀 INITIALIZING TRADING PLATFORM SERVER');
    console.log('='.repeat(50) + '\n');

    // Connect to databases
    console.log('📊 Connecting to databases...');
    const dbConnected = await testDatabaseConnection();
    if (!dbConnected) {
      throw new Error('Database connection failed');
    }

    // Connect to Redis
    console.log('📦 Connecting to Redis...');
    const redisConnected = await connectRedis();
    if (!redisConnected) {
      throw new Error('Redis connection failed');
    }

    // Run database migrations
    console.log('🔄 Running database migrations...');
    const migrationsRun = await runMigrations();
    if (!migrationsRun) {
      console.warn('⚠️  Migrations failed, but continuing...');
    }

    // Start Express server
    app.listen(PORT, () => {
      console.log('\n' + '='.repeat(50));
      console.log('✅ SERVER STARTED SUCCESSFULLY!');
      console.log('='.repeat(50));
      console.log(`📡 Port: ${PORT}`);
      console.log(`📊 Environment: ${process.env.NODE_ENV}`);
      console.log(`🌐 CORS enabled for: ${process.env.CORS_ORIGIN}`);
      console.log(`⏰ Started at: ${new Date().toLocaleString()}`);
      console.log('='.repeat(50) + '\n');
      console.log('📝 Available routes:');
      console.log(`   - GET  http://localhost:${PORT}/`);
      console.log(`   - GET  http://localhost:${PORT}/health`);
      console.log(`   - POST http://localhost:${PORT}/api/auth/register`);
      console.log(`   - POST http://localhost:${PORT}/api/auth/login`);
      console.log(`   - GET  http://localhost:${PORT}/api/auth/profile`);
      console.log('\n' + '='.repeat(50) + '\n');
    });

  } catch (error) {
    console.error('\n❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('\n👋 SIGINT received, shutting down gracefully...');
  process.exit(0);
});

