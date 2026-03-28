-- BOQ Projects Table
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- BOQ Items Table
CREATE TABLE IF NOT EXISTS boq_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL,
  item_description TEXT NOT NULL,
  quantity REAL NOT NULL,
  unit TEXT NOT NULL,
  unit_rate REAL NOT NULL,
  amount REAL NOT NULL,
  category TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Unit Rates Table
CREATE TABLE IF NOT EXISTS unit_rates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  rate REAL NOT NULL,
  unit TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample data
INSERT OR IGNORE INTO unit_rates (item_name, category, rate, unit) VALUES
  ('Cement', 'Materials', 450, 'Bag'),
  ('Sand', 'Materials', 50, 'Cubic Meter'),
  ('Labour - Skilled', 'Labour', 600, 'Day'),
  ('Labour - Unskilled', 'Labour', 400, 'Day'),
  ('Bricks', 'Materials', 6, 'Piece'),
  ('Steel (TMT)', 'Materials', 75, 'kg');
