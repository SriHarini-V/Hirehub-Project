require('dotenv').config();
const app = require('./app');

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
  process.exit(1);
}

const PORT = process.env.PORT || 5000;
async function start() {
  try {
    const pool = require('./config/db');
    // Add profile columns to existing databases without deleting user data.
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS date_of_birth DATE');
    await pool.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(20)');
    const server = app.listen(PORT, () => {
      console.log(`HireHub API running at http://localhost:${PORT}`);
    });
    process.on('SIGINT', async () => { await pool.end(); server.close(() => process.exit(0)); });
    process.on('SIGTERM', async () => { await pool.end(); server.close(() => process.exit(0)); });
  } catch (error) {
    console.error('Failed to start HireHub API:', error);
    process.exit(1);
  }
}
start();

