import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { unitRatesAPI } from '../utils/api';
import { useFetch } from '../hooks/useFetch';
import toast from 'react-hot-toast';
import './UnitRates.css';

interface UnitRate {
  id: number;
  item_name: string;
  category: string;
  rate: number;
  unit: string;
  created_at: string;
  updated_at: string;
}

export default function UnitRates() {
  const [rates, setRates] = useState<UnitRate[]>([]);
  const [filteredRates, setFilteredRates] = useState<UnitRate[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categories, setCategories] = useState<string[]>([]);
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);

  const [formData, setFormData] = useState({
    item_name: '',
    category: '',
    rate: '',
    unit: '',
  });

  const { data: ratesData } = useFetch(
    () => unitRatesAPI.getAll(),
    []
  );

  const { data: categoriesData } = useFetch(
    () => unitRatesAPI.getCategories(),
    [rates] // Refetch categories when rates change
  );

  useEffect(() => {
    if (ratesData) {
      setRates(ratesData);
      filterRates(ratesData, selectedCategory);
    }
  }, [ratesData]);

  useEffect(() => {
    if (categoriesData) {
      setCategories(categoriesData);
    }
  }, [categoriesData]);

  const filterRates = (allRates: UnitRate[], category: string) => {
    if (category) {
      setFilteredRates(allRates.filter(r => r.category === category));
    } else {
      setFilteredRates(allRates);
    }
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    filterRates(rates, category);
  };

  const handleAddRate = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.item_name.trim() || !formData.category.trim() || !formData.rate || !formData.unit.trim()) {
      toast.error('All fields are required');
      return;
    }

    const rateValue = parseFloat(formData.rate);
    if (isNaN(rateValue) || rateValue <= 0) {
      toast.error('Rate must be a positive number');
      return;
    }

    try {
      if (editingId) {
        await unitRatesAPI.update(editingId, {
          item_name: formData.item_name,
          category: formData.category,
          rate: rateValue,
          unit: formData.unit,
        });
        setRates(
          rates.map(r =>
            r.id === editingId
              ? {
                  ...r,
                  ...formData,
                  rate: rateValue,
                }
              : r
          )
        );
        toast.success('Rate updated');
        setEditingId(null);
      } else {
        const response = await unitRatesAPI.create({
          item_name: formData.item_name,
          category: formData.category,
          rate: rateValue,
          unit: formData.unit,
        });
        setRates([...rates, response.data]);
        toast.success('Rate added');
      }

      setFormData({
        item_name: '',
        category: '',
        rate: '',
        unit: '',
      });
      setIsAddingNewCategory(false);
      setShowForm(false);
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to save rate');
    }
  };

  const handleEditRate = (rate: UnitRate) => {
    setFormData({
      item_name: rate.item_name,
      category: rate.category,
      rate: rate.rate.toString(),
      unit: rate.unit,
    });
    setEditingId(rate.id);
    setIsAddingNewCategory(false); // Reset to select mode when editing
    setShowForm(true);
  };

  const handleDeleteRate = async (id: number) => {
    if (window.confirm('Delete this unit rate?')) {
      try {
        await unitRatesAPI.delete(id);
        setRates(rates.filter(r => r.id !== id));
        filterRates(rates.filter(r => r.id !== id), selectedCategory);
        toast.success('Rate deleted');
      } catch (err: any) {
        toast.error(err.response?.data?.error || 'Failed to delete rate');
      }
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setIsAddingNewCategory(false);
    setFormData({
      item_name: '',
      category: '',
      rate: '',
      unit: '',
    });
  };

  return (
    <div className="unit-rates">
      <div className="unit-rates-header">
        <h1>Unit Rates Database</h1>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          <Plus size={20} />
          Add Rate
        </button>
      </div>

      {showForm && (
        <div className="form-section">
          <h3>{editingId ? 'Edit Unit Rate' : 'Add New Unit Rate'}</h3>
          <form onSubmit={handleAddRate} className="rate-form">
            <div className="form-row">
              <div className="form-group">
                <label>Item Name *</label>
                <input
                  type="text"
                  value={formData.item_name}
                  onChange={(e) =>
                    setFormData({ ...formData, item_name: e.target.value })
                  }
                  placeholder="e.g., Cement Bag"
                  required
                />
              </div>
              <div className="form-group">
                <label>Category *</label>
                {!isAddingNewCategory ? (
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      if (e.target.value === '__add_new__') {
                        setIsAddingNewCategory(true);
                        setFormData({ ...formData, category: '' });
                      } else {
                        setFormData({ ...formData, category: e.target.value });
                      }
                    }}
                    required={!isAddingNewCategory}
                  >
                    <option value="">-- Select Category --</option>
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                    <option value="__add_new__">➕ Add New Category</option>
                  </select>
                ) : (
                  <div className="new-category-input">
                    <input
                      type="text"
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                      placeholder="Enter new category name"
                      required={isAddingNewCategory}
                    />
                    <button
                      type="button"
                      className="btn-cancel-category"
                      onClick={() => {
                        setIsAddingNewCategory(false);
                        setFormData({ ...formData, category: '' });
                      }}
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Unit *</label>
                <input
                  type="text"
                  value={formData.unit}
                  onChange={(e) =>
                    setFormData({ ...formData, unit: e.target.value })
                  }
                  placeholder="e.g., Bag, Cubic Meter"
                  required
                />
              </div>
              <div className="form-group">
                <label>Rate (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.rate}
                  onChange={(e) =>
                    setFormData({ ...formData, rate: e.target.value })
                  }
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update Rate' : 'Add Rate'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="filters">
        <div className="filter-group">
          <label>Filter by Category:</label>
          <select
            value={selectedCategory}
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="rates-table-container">
        {filteredRates.length === 0 ? (
          <div className="empty-state">
            <p>No unit rates found. {!selectedCategory && 'Add one to get started!'}</p>
          </div>
        ) : (
          <table className="rates-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Rate (₹)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredRates.map((rate) => (
                <tr key={rate.id}>
                  <td>{rate.item_name}</td>
                  <td>
                    <span className="category-badge">{rate.category}</span>
                  </td>
                  <td>{rate.unit}</td>
                  <td className="numeric">₹{rate.rate.toFixed(2)}</td>
                  <td>
                    <div className="actions">
                      <button
                        className="action-btn edit"
                        onClick={() => handleEditRate(rate)}
                        title="Edit"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={() => handleDeleteRate(rate.id)}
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

      {filteredRates.length > 0 && (
        <div className="stats">
          <p>Total Rates: <strong>{filteredRates.length}</strong></p>
        </div>
      )}
    </div>
  );
}
