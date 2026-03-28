import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Trash2, Download, ArrowLeft } from 'lucide-react';
import { boqAPI, projectsAPI, unitRatesAPI } from '../utils/api';
import { useFetch } from '../hooks/useFetch';
import toast from 'react-hot-toast';
import './BOQEditor.css';

interface Project {
  id: number;
  name: string;
  description: string;
  status: string;
}

interface BOQItem {
  id: number;
  project_id: number;
  item_description: string;
  quantity: number;
  unit: string;
  unit_rate: number;
  amount: number;
  category: string;
}

interface Summary {
  total_items: number;
  total_quantity: number;
  total_amount: number;
}

export default function BOQEditor() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const [project, setProject] = useState<Project | null>(null);
  const [items, setItems] = useState<BOQItem[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    item_description: '',
    quantity: '',
    unit: '',
    unit_rate: '',
    category: '',
  });

  const { data: projectData } = useFetch(
    () => projectsAPI.getById(Number(projectId)),
    [projectId]
  );

  const { data: itemsData } = useFetch(
    () => boqAPI.getByProject(Number(projectId)),
    [projectId]
  );

  const { data: summaryData } = useFetch(
    () => boqAPI.getSummary(Number(projectId)),
    [projectId, items]
  );

  useEffect(() => {
    if (projectData) setProject(projectData);
  }, [projectData]);

  useEffect(() => {
    if (itemsData) setItems(itemsData);
  }, [itemsData]);

  useEffect(() => {
    if (summaryData) setSummary(summaryData);
  }, [summaryData]);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.item_description.trim() || !formData.quantity || !formData.unit || !formData.unit_rate) {
      toast.error('All fields are required');
      return;
    }

    try {
      if (editingId) {
        await boqAPI.update(editingId, {
          item_description: formData.item_description,
          quantity: Number(formData.quantity),
          unit: formData.unit,
          unit_rate: Number(formData.unit_rate),
          category: formData.category,
        });
        setItems(
          items.map(item =>
            item.id === editingId
              ? {
                  ...item,
                  ...formData,
                  quantity: Number(formData.quantity),
                  unit_rate: Number(formData.unit_rate),
                  amount: Number(formData.quantity) * Number(formData.unit_rate),
                }
              : item
          )
        );
        toast.success('Item updated');
        setEditingId(null);
      } else {
        const response = await boqAPI.create({
          project_id: Number(projectId),
          item_description: formData.item_description,
          quantity: Number(formData.quantity),
          unit: formData.unit,
          unit_rate: Number(formData.unit_rate),
          category: formData.category,
        });
        setItems([...items, response.data]);
        toast.success('Item added');
      }

      setFormData({
        item_description: '',
        quantity: '',
        unit: '',
        unit_rate: '',
        category: '',
      });
      setShowForm(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to save item');
    }
  };

  const handleEditItem = (item: BOQItem) => {
    setFormData({
      item_description: item.item_description,
      quantity: item.quantity.toString(),
      unit: item.unit,
      unit_rate: item.unit_rate.toString(),
      category: item.category,
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDeleteItem = async (id: number) => {
    if (window.confirm('Delete this item?')) {
      try {
        await boqAPI.delete(id);
        setItems(items.filter(item => item.id !== id));
        toast.success('Item deleted');
      } catch (err: any) {
        toast.error(err.response?.data?.error || 'Failed to delete item');
      }
    }
  };

  const handleExportPDF = () => {
    // TODO: Implement PDF export
    toast.info('PDF export feature coming soon');
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      item_description: '',
      quantity: '',
      unit: '',
      unit_rate: '',
      category: '',
    });
  };

  if (!project) {
    return <div className="loading">Loading project...</div>;
  }

  return (
    <div className="boq-editor">
      <div className="editor-header">
        <button className="btn-back" onClick={() => navigate('/')}>
          <ArrowLeft size={20} />
          Back
        </button>
        <div>
          <h1>{project.name}</h1>
          {project.description && <p className="project-desc">{project.description}</p>}
        </div>
        <button className="btn btn-primary" onClick={handleExportPDF}>
          <Download size={20} />
          Export PDF
        </button>
      </div>

      {showForm && (
        <div className="form-section">
          <h3>{editingId ? 'Edit Item' : 'Add New Item'}</h3>
          <form onSubmit={handleAddItem} className="item-form">
            <div className="form-row">
              <div className="form-group">
                <label>Description *</label>
                <input
                  type="text"
                  value={formData.item_description}
                  onChange={(e) =>
                    setFormData({ ...formData, item_description: e.target.value })
                  }
                  placeholder="Item description"
                  required
                />
              </div>
              <div className="form-group">
                <label>Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="e.g., Materials"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: e.target.value })
                  }
                  placeholder="0"
                  required
                />
              </div>
              <div className="form-group">
                <label>Unit *</label>
                <input
                  type="text"
                  value={formData.unit}
                  onChange={(e) =>
                    setFormData({ ...formData, unit: e.target.value })
                  }
                  placeholder="e.g., Bag"
                  required
                />
              </div>
              <div className="form-group">
                <label>Unit Rate *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.unit_rate}
                  onChange={(e) =>
                    setFormData({ ...formData, unit_rate: e.target.value })
                  }
                  placeholder="0"
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update Item' : 'Add Item'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {!showForm && (
        <button className="btn btn-primary add-btn" onClick={() => setShowForm(true)}>
          <Plus size={20} />
          Add Item
        </button>
      )}

      <div className="items-table-container">
        {items.length === 0 ? (
          <div className="empty-state">
            <p>No items yet. Add one to get started!</p>
          </div>
        ) : (
          <table className="items-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Unit Rate</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.item_description}</td>
                  <td>{item.category || '-'}</td>
                  <td className="numeric">{item.quantity}</td>
                  <td>{item.unit}</td>
                  <td className="numeric">₹{item.unit_rate.toFixed(2)}</td>
                  <td className="numeric amount" >₹{item.amount.toFixed(2)}</td>
                  <td>
                    <div className="actions">
                      <button
                        className="action-btn edit"
                        onClick={() => handleEditItem(item)}
                        title="Edit"
                      >
                        ✎
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={() => handleDeleteItem(item.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {summary && (
        <div className="summary-section">
          <div className="summary-card">
            <div className="summary-item">
              <span className="label">Total Items</span>
              <span className="value">{summary.total_items}</span>
            </div>
            <div className="summary-item">
              <span className="label">Total Quantity</span>
              <span className="value">{summary.total_quantity?.toFixed(2)}</span>
            </div>
            <div className="summary-item highlight">
              <span className="label">Total Amount</span>
              <span className="value">₹{summary.total_amount?.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
