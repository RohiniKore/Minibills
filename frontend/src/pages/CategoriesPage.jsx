import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, X, Loader2 } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function CategoriesPage({ token, showToast, onUnauthorized }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalType, setModalType] = useState(null); // 'create', 'edit'
  const [selectedItem, setSelectedItem] = useState(null);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
    defaultGstPercent: 0,
    active: true
  });

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest('/categories?all=true', token, 'GET', null, onUnauthorized);
      if (data) setCategories(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, showToast, onUnauthorized]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const openCreateModal = () => {
    setCategoryForm({ name: '', description: '', defaultGstPercent: 0, active: true });
    setModalType('create');
  };

  const openEditModal = (cat) => {
    setSelectedItem(cat);
    setCategoryForm({
      name: cat.name,
      description: cat.description || '',
      defaultGstPercent: cat.defaultGstPercent,
      active: cat.active
    });
    setModalType('edit');
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest('/categories', token, 'POST', categoryForm, onUnauthorized);
      if (data) {
        showToast('Category created successfully!');
        setModalType(null);
        fetchCategories();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleEditCategory = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest(`/categories/${selectedItem.id}`, token, 'PUT', categoryForm, onUnauthorized);
      if (data) {
        showToast('Category updated successfully!');
        setModalType(null);
        fetchCategories();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (window.confirm('Are you sure you want to deactivate/delete this category?')) {
      try {
        const ok = await apiRequest(`/categories/${id}`, token, 'DELETE', null, onUnauthorized);
        if (ok) {
          showToast('Category deactivated successfully!');
          fetchCategories();
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
  };

  return (
    <div>
      <div className="header-row">
        <div>
          <h1 className="header-title">Categories</h1>
          <span className="header-subtitle">Manage inventory categories and defaults GST</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {loading && <Loader2 className="spin" style={{ animation: 'spin 1s linear infinite' }} />}
          <button className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={18} /> Add Category
          </button>
        </div>
      </div>

      <div className="card-table">
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Default GST (%)</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center' }}>
                    {loading ? 'Loading...' : 'No categories found'}
                  </td>
                </tr>
              ) : (
                categories.map(cat => (
                  <tr key={cat.id}>
                    <td style={{ fontWeight: 600 }}>{cat.name}</td>
                    <td>{cat.description || '—'}</td>
                    <td>{cat.defaultGstPercent}%</td>
                    <td>
                      <span className={`badge ${cat.active ? 'badge-success' : 'badge-danger'}`}>
                        {cat.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(cat)}>
                          <Edit size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteCategory(cat.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalType && (
        <div className="modal-overlay" onClick={() => setModalType(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <form onSubmit={modalType === 'create' ? handleCreateCategory : handleEditCategory}>
              <div className="modal-header">
                <h3>{modalType === 'create' ? 'Create Category' : 'Edit Category'}</h3>
                <button type="button" className="theme-toggle-btn" onClick={() => setModalType(null)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Category Name</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. Electronics"
                    value={categoryForm.name}
                    onChange={e => setCategoryForm(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Description (Optional)</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Category details..."
                    value={categoryForm.description}
                    onChange={e => setCategoryForm(prev => ({ ...prev, description: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Default GST Percent (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="form-input"
                    value={categoryForm.defaultGstPercent}
                    onChange={e => setCategoryForm(prev => ({ ...prev, defaultGstPercent: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="catActive"
                    checked={categoryForm.active}
                    onChange={e => setCategoryForm(prev => ({ ...prev, active: e.target.checked }))}
                  />
                  <label htmlFor="catActive" className="form-label" style={{ margin: 0, cursor: 'pointer' }}>
                    Active Status
                  </label>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalType(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
