import pool from './src/config/database';

async function migrate() {
  try {
    await pool.query(`
      ALTER TABLE users 
      ADD COLUMN IF NOT EXISTS cin_front_url VARCHAR(255),
      ADD COLUMN IF NOT EXISTS cin_back_url VARCHAR(255),
      ADD COLUMN IF NOT EXISTS license_url VARCHAR(255),
      ADD COLUMN IF NOT EXISTS selfie_url VARCHAR(255),
      ADD COLUMN IF NOT EXISTS country VARCHAR(100),
      ADD COLUMN IF NOT EXISTS state VARCHAR(100),
      ADD COLUMN IF NOT EXISTS city VARCHAR(100),
      ADD COLUMN IF NOT EXISTS postal_code VARCHAR(20),
      ADD COLUMN IF NOT EXISTS address VARCHAR(255),
      ADD COLUMN IF NOT EXISTS email_verified BOOLEAN DEFAULT false
    `);
    console.log('Migration successful: identity and address columns added');
  } catch (error) {
    console.error('Migration failed:', error);
  } finally {
    process.exit(0);
  }
}

migrate();
