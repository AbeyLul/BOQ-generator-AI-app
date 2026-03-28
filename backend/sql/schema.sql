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
  -- Materials
  ('Cement', 'Materials', 450, 'Bag'),
  ('Sand', 'Materials', 50, 'Cubic Meter'),
  ('Bricks', 'Materials', 6, 'Piece'),
  ('Steel (TMT)', 'Materials', 75, 'kg'),
  ('Aggregate 20mm', 'Materials', 1200, 'Cubic Meter'),
  ('Aggregate 40mm', 'Materials', 1100, 'Cubic Meter'),
  ('Paint - Emulsion', 'Materials', 350, 'Litre'),
  ('Tiles - Ceramic', 'Materials', 45, 'Square Meter'),
  ('Wood - Teak', 'Materials', 1200, 'Cubic Feet'),
  ('Glass - Plain', 'Materials', 180, 'Square Meter'),

  -- Labour
  ('Labour - Skilled', 'Labour', 600, 'Day'),
  ('Labour - Unskilled', 'Labour', 400, 'Day'),
  ('Mason', 'Labour', 650, 'Day'),
  ('Carpenter', 'Labour', 550, 'Day'),
  ('Electrician', 'Labour', 500, 'Day'),
  ('Plumber', 'Labour', 500, 'Day'),
  ('Painter', 'Labour', 450, 'Day'),
  ('Supervisor', 'Labour', 800, 'Day'),

  -- Equipment
  ('Concrete Mixer', 'Equipment', 1500, 'Day'),
  ('Vibrator', 'Equipment', 300, 'Day'),
  ('Scaffolding', 'Equipment', 25, 'Square Meter'),
  ('Wheel Barrow', 'Equipment', 150, 'Day'),
  ('Excavator', 'Equipment', 8000, 'Day'),
  ('Crane', 'Equipment', 12000, 'Day'),

  -- Electrical
  ('Wiring - Copper', 'Electrical', 180, 'Meter'),
  ('Switch - Modular', 'Electrical', 150, 'Piece'),
  ('MCB - 32A', 'Electrical', 450, 'Piece'),
  ('LED Bulb', 'Electrical', 120, 'Piece'),
  ('Ceiling Fan', 'Electrical', 1800, 'Piece'),
  ('Cable - 3 Core', 'Electrical', 95, 'Meter'),

  -- Plumbing
  ('PVC Pipe - 4"', 'Plumbing', 280, 'Meter'),
  ('CP Fittings', 'Plumbing', 85, 'Piece'),
  ('Water Tank - 1000L', 'Plumbing', 8500, 'Piece'),
  ('Sanitary Ware', 'Plumbing', 2500, 'Set'),
  ('Water Pump', 'Plumbing', 6500, 'Piece'),

  -- Finishing
  ('POP - Plaster of Paris', 'Finishing', 25, 'Square Meter'),
  ('Wall Putty', 'Finishing', 18, 'Square Meter'),
  ('Primer', 'Finishing', 45, 'Litre'),
  ('Varnish', 'Finishing', 180, 'Litre'),
  ('Granite Countertop', 'Finishing', 280, 'Square Meter'),

  -- Excavation
  ('Earth Excavation', 'Excavation', 35, 'Cubic Meter'),
  ('Rock Excavation', 'Excavation', 85, 'Cubic Meter'),
  ('Backfilling', 'Excavation', 25, 'Cubic Meter'),
  ('Trench Excavation', 'Excavation', 45, 'Meter'),

  -- Concrete
  ('RCC M20', 'Concrete', 6500, 'Cubic Meter'),
  ('RCC M25', 'Concrete', 7200, 'Cubic Meter'),
  ('PCC M10', 'Concrete', 4800, 'Cubic Meter'),
  ('Concrete Curing', 'Concrete', 15, 'Square Meter'),

  -- Masonry
  ('Brickwork - External', 'Masonry', 380, 'Cubic Meter'),
  ('Brickwork - Internal', 'Masonry', 350, 'Cubic Meter'),
  ('Blockwork - AAC', 'Masonry', 420, 'Cubic Meter'),
  ('Plastering', 'Masonry', 85, 'Square Meter'),

  -- Carpentry
  ('Door Frame - Wooden', 'Carpentry', 1200, 'Piece'),
  ('Door Shutter', 'Carpentry', 1800, 'Piece'),
  ('Window Frame', 'Carpentry', 950, 'Piece'),
  ('Plywood - Marine', 'Carpentry', 85, 'Square Meter'),

  -- Painting
  ('Interior Painting', 'Painting', 35, 'Square Meter'),
  ('Exterior Painting', 'Painting', 45, 'Square Meter'),
  ('Texture Paint', 'Painting', 65, 'Square Meter'),
  ('Wood Polish', 'Painting', 25, 'Square Meter'),

  -- Flooring
  ('Vitrified Tiles', 'Flooring', 85, 'Square Meter'),
  ('Marble Flooring', 'Flooring', 180, 'Square Meter'),
  ('Wooden Flooring', 'Flooring', 220, 'Square Meter'),
  ('Carpet', 'Flooring', 95, 'Square Meter'),

  -- Roofing
  ('RCC Roof Slab', 'Roofing', 2800, 'Square Meter'),
  ('Waterproofing', 'Roofing', 65, 'Square Meter'),
  ('Parapet Wall', 'Roofing', 850, 'Running Meter'),
  ('Roof Treatment', 'Roofing', 45, 'Square Meter'),

  -- HVAC
  ('Split AC - 1.5T', 'HVAC', 35000, 'Piece'),
  ('Ducting', 'HVAC', 180, 'Square Meter'),
  ('Exhaust Fan', 'HVAC', 2500, 'Piece'),
  ('VRF System', 'HVAC', 450, 'TR'),

  -- Safety
  ('Safety Helmet', 'Safety', 150, 'Piece'),
  ('Safety Net', 'Safety', 25, 'Square Meter'),
  ('First Aid Kit', 'Safety', 1200, 'Piece'),
  ('Fire Extinguisher', 'Safety', 1800, 'Piece'),

  -- Transportation
  ('Material Transport', 'Transportation', 15, 'Ton-KM'),
  ('Equipment Transport', 'Transportation', 25, 'Ton-KM'),
  ('Labour Transport', 'Transportation', 50, 'Trip');
