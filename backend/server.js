const app = require('./app');
const { initializeDatabase } = require('./config/database');
require('dotenv').config();

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    const dbReady = await initializeDatabase();
    if (dbReady) {
      console.log('Database initialized successfully');
    } else {
      console.log('Database unavailable; server running in degraded mode');
    }

    app.listen(PORT, () => {
      console.log(`AssetFlow employee backend listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
})();
