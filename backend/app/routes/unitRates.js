import express from 'express';

export default function unitRatesRoutes(db) {
  const router = express.Router();

  // Get all unit rates
  router.get('/', (req, res) => {
    const category = req.query.category;
    let query = 'SELECT * FROM unit_rates';
    let params = [];

    if (category) {
      query += ' WHERE category = ?';
      params.push(category);
    }

    query += ' ORDER BY category, item_name';

    db.all(query, params, (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  });

  // Get unit rate by ID
  router.get('/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM unit_rates WHERE id = ?', [id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Unit rate not found' });
      }
      res.json(row);
    });
  });

  // Create unit rate
  router.post('/', (req, res) => {
    const { item_name, category, rate, unit } = req.body;

    if (!item_name || !category || !rate || !unit) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    db.run(
      'INSERT INTO unit_rates (item_name, category, rate, unit) VALUES (?, ?, ?, ?)',
      [item_name, category, rate, unit],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
          id: this.lastID,
          item_name,
          category,
          rate,
          unit,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }
    );
  });

  // Update unit rate
  router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { item_name, category, rate, unit } = req.body;

    db.run(
      'UPDATE unit_rates SET item_name = ?, category = ?, rate = ?, unit = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [item_name, category, rate, unit, id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, changes: this.changes });
      }
    );
  });

  // Delete unit rate
  router.delete('/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM unit_rates WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, changes: this.changes });
    });
  });

  // Get categories
  router.get('/categories/list', (req, res) => {
    db.all('SELECT DISTINCT category FROM unit_rates ORDER BY category', [], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows.map(r => r.category));
    });
  });

  return router;
}
