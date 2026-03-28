import express from 'express';

export default function boqRoutes(db) {
  const router = express.Router();

  // Get all BOQ items for a project
  router.get('/project/:projectId', (req, res) => {
    const { projectId } = req.params;
    db.all(
      'SELECT * FROM boq_items WHERE project_id = ? ORDER BY created_at DESC',
      [projectId],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json(rows);
      }
    );
  });

  // Get single BOQ item
  router.get('/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM boq_items WHERE id = ?', [id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'BOQ item not found' });
      }
      res.json(row);
    });
  });

  // Create BOQ item
  router.post('/', (req, res) => {
    const { project_id, item_description, quantity, unit, unit_rate, category } = req.body;

    if (!project_id || !item_description || !quantity || !unit || !unit_rate) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const amount = quantity * unit_rate;

    db.run(
      'INSERT INTO boq_items (project_id, item_description, quantity, unit, unit_rate, amount, category) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [project_id, item_description, quantity, unit, unit_rate, amount, category || ''],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
          id: this.lastID,
          project_id,
          item_description,
          quantity,
          unit,
          unit_rate,
          amount,
          category: category || '',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }
    );
  });

  // Update BOQ item
  router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { item_description, quantity, unit, unit_rate, category } = req.body;
    const amount = quantity * unit_rate;

    db.run(
      'UPDATE boq_items SET item_description = ?, quantity = ?, unit = ?, unit_rate = ?, amount = ?, category = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [item_description, quantity, unit, unit_rate, amount, category, id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, changes: this.changes });
      }
    );
  });

  // Delete BOQ item
  router.delete('/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM boq_items WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, changes: this.changes });
    });
  });

  // Get BOQ summary for a project
  router.get('/summary/:projectId', (req, res) => {
    const { projectId } = req.params;
    db.get(
      `SELECT 
        COUNT(*) as total_items,
        SUM(quantity) as total_quantity,
        SUM(amount) as total_amount
      FROM boq_items 
      WHERE project_id = ?`,
      [projectId],
      (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json(row || { total_items: 0, total_quantity: 0, total_amount: 0 });
      }
    );
  });

  return router;
}
