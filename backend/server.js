import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import projectRoutes from './app/routes/projects.js';
import boqRoutes from './app/routes/boq.js';
import unitRatesRoutes from './app/routes/unitRates.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Database setup
const DB_PATH = join(__dirname, 'data', 'boq.db');
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database schema
function initializeDatabase() {
  const schemaPath = join(__dirname, 'sql', 'schema.sql');
  import('fs').then(({ readFileSync }) => {
    const schema = readFileSync(schemaPath, 'utf8');
    const statements = schema.split(';').filter(stmt => stmt.trim());
    
    let completed = 0;
    statements.forEach((stmt, index) => {
      if (stmt.trim()) {
        db.serialize(() => {
          db.run(stmt + ';', (err) => {
            if (err) {
              // Ignore errors for INSERT statements if table already has data
              if (!stmt.includes('INSERT') || !err.message.includes('UNIQUE')) {
                console.error('Schema error:', err);
              }
            }
            completed++;
            if (completed === statements.length) {
              console.log('Database schema initialized');
            }
          });
        });
      }
    });
  });
}

// Routes
app.use('/api/projects', projectRoutes(db));
app.use('/api/boq', boqRoutes(db));
app.use('/api/unit-rates', unitRatesRoutes(db));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'BOQ Generator API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

// Start server
app.listen(PORT, () => {
  console.log(`BOQ Generator API running on http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close(() => {
    console.log('Database closed');
    process.exit(0);
  });
});

export default app;
