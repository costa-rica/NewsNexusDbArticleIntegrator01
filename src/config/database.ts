import { Sequelize } from 'sequelize';
import { dbPaths } from './env';
import { initModels, ModelSet } from '../models';

/**
 * Creates a Sequelize instance for a SQLite database
 */
function createSequelizeInstance(dbPath: string, dbName: string): Sequelize {
  return new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: false, // Set to console.log to see SQL queries
    define: {
      timestamps: true, // All tables have createdAt and updatedAt
    },
  });
}

// Source database (small database)
export const sourceDb = createSequelizeInstance(dbPaths.small, 'source');

// Destination database (main News Nexus database)
export const destDb = createSequelizeInstance(dbPaths.main, 'destination');

// Initialize models for both databases
export const sourceModels: ModelSet = initModels(sourceDb);
export const destModels: ModelSet = initModels(destDb);

/**
 * Test database connections
 */
export async function testConnections(): Promise<void> {
  try {
    await sourceDb.authenticate();
    console.log('✓ Source database connection established');
  } catch (error) {
    throw new Error(
      `Unable to connect to source database: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }

  try {
    await destDb.authenticate();
    console.log('✓ Destination database connection established');
  } catch (error) {
    throw new Error(
      `Unable to connect to destination database: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

/**
 * Close all database connections
 */
export async function closeConnections(): Promise<void> {
  await sourceDb.close();
  await destDb.close();
  console.log('✓ Database connections closed');
}
