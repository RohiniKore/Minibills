import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Edit, Trash2, X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function CustomersPage({ token, showToast, onUnauthorized }) {
  const [customers, setCustomers] = useState({ content: [], pageable: {}, totalPages: 0, number: 0 });
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerPage, setCustomerPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [modalType, setModalType] = useState(null); // 'create', 'edit'
  const [selectedItem, setSelectedItem] = useState(null);
  const [customerForm, setCustomerForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    active: true
  });

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest(
        `/customers?search=${customerSearch}&page=${customerPage}&size=10`,
        token,
        'GET',
        null,
        onUnauthorized
      );
      if (data) setCustomers(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, customerSearch, customerPage, showToast, onUnauthorized]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const openCreateModal = () => {
    setCustomerForm({ name: '', phone: '', email: '', address: '', active: true });
    setModalType('create');
  };

  const openEditModal = (cust) => {
    setSelectedItem(cust);
    setCustomerForm({
      name: cust.name,
      phone: cust.phone,
      email: cust.email || '',
      address: cust.address || '',
      active: cust.active
    });
    setModalType('edit');
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest('/customers', token, 'POST', customerForm, onUnauthorized);
      if (data) {
        showToast('Customer created successfully!');
        setModalType(null);
        fetchCustomers();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleEditCustomer = async (e) => {
    e.preventDefault();
    try {
      const data = await apiRequest(`/customers/${selectedItem.id}`, token, 'PUT', customerForm, onUnauthorized);
      if (data) {
        showToast('Customer updated successfully!');
        setModalType(null);
        fetchCustomers();
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteCustomer = async (id) => {
    if (window.confirm('Are you sure you want to delete/deactivate this customer?')) {
      try {
        const ok = await apiRequest(`/customers/${id}`, token, 'DELETE', null, onUnauthorized);
        if (ok) {
          showToast('Customer deactivated successfully!');
          fetchCustomers();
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
          <h1 className="header-title">Customers</h1>
          <span className="header-subtitle">Record and locate customer contacts</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {loading && <Loader2 className="spin" style={{ animation: 'spin 1s linear infinite' }} />}
          <button className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={18} /> Add Customer
          </button>
        </div>
      </div>

      <div className="search-bar-row">
        <div className="search-input-wrapper">
          <input
            type="text"
            className="form-input"
            placeholder="Search by name or phone..."
            value={customerSearch}
            onChange={e => {
              setCustomerSearch(e.target.value);
              setCustomerPage(0);
            }}
          />
        </div>
        <button className="btn btn-secondary" onClick={fetchCustomers}>
          Search
        </button>
      </div>

      <div className="card-table">
        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Address</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.content.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center' }}>
                    {loading ? 'Loading...' : 'No customers found'}
                  </td>
                </tr>
              ) : (
                customers.content.map(cust => (
                  <tr key={cust.id}>
                    <td style={{ fontWeight: 600 }}>{cust.name}</td>
                    <td>{cust.phone}</td>
                    <td>{cust.email || '—'}</td>
                    <td>{cust.address || '—'}</td>
                    <td>
                      <span className={`badge ${cust.active ? 'badge-success' : 'badge-danger'}`}>
                        {cust.active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(cust)}>
                          <Edit size={14} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDeleteCustomer(cust.id)}>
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
            Page {customers.number + 1} of {customers.totalPages || 1}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-secondary btn-sm" disabled={customerPage === 0} onClick={() => setCustomerPage(p => p - 1)}>
              <ChevronLeft size={16} />
            </button>
            <button className="btn btn-secondary btn-sm" disabled={customerPage >= customers.totalPages - 1} onClick={() => setCustomerPage(p => p + 1)}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {modalType && (
        <div className="modal-overlay" onClick={() => setModalType(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <form onSubmit={modalType === 'create' ? handleCreateCustomer : handleEditCustomer}>
              <div className="modal-header">
                <h3>{modalType === 'create' ? 'Create Customer' : 'Edit Customer'}</h3>
                <button type="button" className="theme-toggle-btn" onClick={() => setModalType(null)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Customer Name</label>
                  <input
                    type="text"
                    className="form-input"
                    required
                    placeholder="Alice Smith"
                    value={customerForm.name}
                    onChange={e => setCustomerForm(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number (10 digits)</label>
                  <input
                    type="tel"
                    className="form-input"
                    required
                    pattern="\d{10}"
                    placeholder="9876543210"
                    value={customerForm.phone}
                    onChange={e => setCustomerForm(prev => ({ ...prev, phone: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email Address (Optional)</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="alice@example.com"
                    value={customerForm.email}
                    onChange={e => setCustomerForm(prev => ({ ...prev, email: e.target.value }))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Billing Address (Optional)</label>
                  <textarea
                    className="form-textarea"
                    placeholder="123 Street Address..."
                    value={customerForm.address}
                    onChange={e => setCustomerForm(prev => ({ ...prev, address: e.target.value }))}
                  />
                </div>
                <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="custActive"
                    checked={customerForm.active}
                    onChange={e => setCustomerForm(prev => ({ ...prev, active: e.target.checked }))}
                  />
                  <label htmlFor="custActive" className="form-label" style={{ margin: 0, cursor: 'pointer' }}>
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
