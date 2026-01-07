import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// PostgreSQL connection pool
export const db = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// TimescaleDB connection pool
export const timescaleDb = new Pool({
  connectionString: process.env.TIMESCALE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test database connections
export const testDatabaseConnection = async (): Promise<boolean> => {
  try {
    // Test PostgreSQL
    const pgClient = await db.connect();
    await pgClient.query('SELECT NOW()');
    pgClient.release();
    console.log('✅ PostgreSQL connected successfully');

    // Test TimescaleDB
    const tsClient = await timescaleDb.connect();
    await tsClient.query('SELECT NOW()');
    tsClient.release();
    console.log('✅ TimescaleDB connected successfully');

    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    return false;
  }
};

// Error handlers
db.on('error', (err: Error) => {
  console.error('Unexpected error on PostgreSQL client', err);
});

timescaleDb.on('error', (err: Error) => {
  console.error('Unexpected error on TimescaleDB client', err);
});