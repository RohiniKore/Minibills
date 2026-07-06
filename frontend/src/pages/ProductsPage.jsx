import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function ProductsPage({ token, showToast, onUnauthorized }) {
  const [products, setProducts] = useState({ content: [], pageable: {}, totalPages: 0, number: 0 });
  const [categories, setCategories] = useState([]);
  const [productSearch, setProductSearch] = useState('');
  const [productPage, setProductPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [modalType, setModalType] = useState(null); // 'create', 'edit'
  const [selectedItem, setSelectedItem] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    sku: '',
    price: '',
    taxPercent: 0,
    stock: 0,
    categoryId: '',
    active: true
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest(
        `/products?search=${productSearch}&page=${productPage}&size=10`,
        token,
        'GET',
        null,
        onUnauthorized
      );
      if (data) setProducts(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, productSearch, productPage, showToast, onUnauthorized]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const loadCategories = async () => {
    try {
      const data = await apiRequest('/categories', token, 'GET', null, onUnauthorized);
      if (data) {
        setCategories(data);
        return data;
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
    return [];
  };

  const openCreateModal = async () => {
    const cats = await loadCategories();
    setProductForm({
      name: '',
      sku: '',
      price: '',
      taxPercent: 0,
      stock: 0,
      categoryId: cats.length > 0 ? cats[0].id : '',
      active: true
    });
    setModalType('create');
  };

  const openEditModal = async (prod) => {
    setSelectedItem(prod);
    await loadCategories();
    setProductForm({
      name: prod.name,
      sku: prod.sku,
      price: prod.price,
      taxPercent: prod.taxPercent,
      stock: prod.stock,
      categoryId: prod.categoryId,
      active: prod.active
    });
    setModalType('edit');
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest('/products', token, 'POST', productForm, onUnauthorized);
      if (data) {
        showToast('Product created successfully!');
        setModalType(null);
        fetchProducts();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleEditProduct = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest(`/products/${selectedItem.id}`, token, 'PUT', productForm, onUnauthorized);
      if (data) {
        showToast('Product updated successfully!');
        setModalType(null);
        fetchProducts();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Are you sure you want to delete/deactivate this product?')) {
      try {
        const ok = await apiRequest(`/products/${id}`, token, 'DELETE', null, onUnauthorized);
        if (ok) {
          showToast('Product deactivated successfully!');
          fetchProducts();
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
          <h1 className="header-title">Products</h1>
          <span className="header-subtitle">Search, filter, and modify inventory details</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {loading && <Loader2 className="spin" style={{ animation: 'spin 1s linear infinite' }} />}
          <button className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={18} /> Add Product
          </button>
        </div>
      </div>

      <div className="search-bar-row">
        <div className="search-input-wrapper">
          <input
            type="text"
            className="form-input"
            placeholder="Search by name or SKU..."
            value={productSearch}
            onChange={e => {
              setProductSearch(e.target.value);
              setProductPage(0);
            }}
          />
        </div>
        <button className="btn btn-secondary" onClick={fetchProducts}>
          Search
        </button>
      </div>

      <div className="card-table">
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Tax (%)</th>
                <th>Stock</th>
                <th>Category</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.content.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center' }}>
                    {loading ? 'Loading...' : 'No products found'}
                  </td>
                </tr>
              ) : (
                products.content.map(prod => (
                  <tr key={prod.id}>
                    <td style={{ fontWeight: 600 }}>{prod.name}</td>
                    <td><code>{prod.sku}</code></td>
                    <td>${prod.price.toFixed(2)}</td>
                    <td>{prod.taxPercent}%</td>
                    <td style={{ color: prod.stock === 0 ? 'var(--danger)' : 'inherit', fontWeight: prod.stock === 0 ? 'bold' : 'normal' }}>
                      {prod.stock}
                    </td>
                    <td>{prod.categoryName}</td>
                    <td>
                      <span className={`badge ${prod.active ? 'badge-success' : 'badge-danger'}`}>
                        {prod.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(prod)}>
                          <Edit size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteProduct(prod.id)}>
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
        <div className="pagination-container">
          <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            Page {products.number + 1} of {products.totalPages || 1}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-secondary btn-sm" disabled={productPage === 0} onClick={() => setProductPage(p => p - 1)}>
              <ChevronLeft size={16} />
            </button>
            <button className="btn btn-secondary btn-sm" disabled={productPage >= products.totalPages - 1} onClick={() => setProductPage(p => p + 1)}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {modalType && (
        <div className="modal-overlay" onClick={() => setModalType(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <form onSubmit={modalType === 'create' ? handleCreateProduct : handleEditProduct}>
              <div className="modal-header">
                <h3>{modalType === 'create' ? 'Create Product' : 'Edit Product'}</h3>
                <button type="button" className="theme-toggle-btn" onClick={() => setModalType(null)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Product Name</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. Wireless Mouse"
                    value={productForm.name}
                    onChange={e => setProductForm(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">SKU (Unique)</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="e.g. ELEC-MOU-001"
                    value={productForm.sku}
                    onChange={e => setProductForm(prev => ({ ...prev, sku: e.target.value }))}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      required
                      placeholder="29.99"
                      value={productForm.price}
                      onChange={e => setProductForm(prev => ({ ...prev, price: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Tax (GST) %</label>
                    <input
                      type="number"
                      step="0.01"
                      className="form-input"
                      value={productForm.taxPercent}
                      onChange={e => setProductForm(prev => ({ ...prev, taxPercent: parseFloat(e.target.value) || 0 }))}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Initial Stock</label>
                  <input
                    type="number"
                    className="form-input"
                    required
                    value={productForm.stock}
                    onChange={e => setProductForm(prev => ({ ...prev, stock: parseInt(e.target.value) || 0 }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-select"
                    required
                    value={productForm.categoryId}
                    onChange={e => setProductForm(prev => ({ ...prev, categoryId: e.target.value }))}
                  >
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="prodActive"
                    checked={productForm.active}
                    onChange={e => setProductForm(prev => ({ ...prev, active: e.target.checked }))}
                  />
                  <label htmlFor="prodActive" className="form-label" style={{ margin: 0, cursor: 'pointer' }}>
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
