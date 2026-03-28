import express from 'express';

export default function projectRoutes(db) {
  const router = express.Router();

  // Get all projects
  router.get('/', (req, res) => {
    db.all('SELECT * FROM projects ORDER BY created_at DESC', [], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  });

  // Get project by ID
  router.get('/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM projects WHERE id = ?', [id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Project not found' });
      }
      res.json(row);
    });
  });

  // Create new project
  router.post('/', (req, res) => {
    const { name, description, status } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Project name is required' });
    }

    db.run(
      'INSERT INTO projects (name, description, status) VALUES (?, ?, ?)',
      [name, description || '', status || 'draft'],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json({
          id: this.lastID,
          name,
          description: description || '',
          status: status || 'draft',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
      }
    );
  });

  // Update project
  router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { name, description, status } = req.body;

    db.run(
      'UPDATE projects SET name = ?, description = ?, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [name, description, status, id],
      function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json({ success: true, changes: this.changes });
      }
    );
  });

  // Delete project
  router.delete('/:id', (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM projects WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ success: true, changes: this.changes });
    });
  });

  return router;
}
