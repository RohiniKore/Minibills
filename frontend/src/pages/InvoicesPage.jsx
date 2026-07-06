import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Eye, X, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { apiRequest } from '../utils/api';
import InvoiceDetailModal from '../components/InvoiceDetailModal';

export default function InvoicesPage({ token, showToast, onUnauthorized }) {
  const [invoices, setInvoices] = useState({ content: [], pageable: {}, totalPages: 0, number: 0 });
  const [invoicePage, setInvoicePage] = useState(0);
  const [loading, setLoading] = useState(false);

  // Invoice builder state
  const [invoiceForm, setInvoiceForm] = useState({ customerId: '', items: [{ productId: '', quantity: 1 }] });
  const [availableProducts, setAvailableProducts] = useState([]);
  const [availableCustomers, setAvailableCustomers] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest(`/invoices?page=${invoicePage}&size=10`, token, 'GET', null, onUnauthorized);
      if (data) setInvoices(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [token, invoicePage, showToast, onUnauthorized]);

  const fetchInvoiceBuilderOptions = useCallback(async () => {
    try {
      const prods = await apiRequest('/products?size=1000', token, 'GET', null, onUnauthorized);
      const custs = await apiRequest('/customers?size=1000', token, 'GET', null, onUnauthorized);
      if (prods) setAvailableProducts(prods.content);
      if (custs) setAvailableCustomers(custs.content);
    } catch (err) {
      showToast(err.message, 'error');
    }
  }, [token, showToast, onUnauthorized]);

  useEffect(() => {
    fetchInvoices();
    fetchInvoiceBuilderOptions();
  }, [fetchInvoices, fetchInvoiceBuilderOptions]);

  const addInvoiceItem = () => {
    setInvoiceForm(prev => ({
      ...prev,
      items: [...prev.items, { productId: '', quantity: 1 }]
    }));
  };

  const removeInvoiceItem = (index) => {
    setInvoiceForm(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const updateInvoiceItem = (index, field, value) => {
    const updated = [...invoiceForm.items];
    updated[index][field] = value;
    setInvoiceForm(prev => ({ ...prev, items: updated }));
  };

  const calculateInvoicePreview = () => {
    let subtotal = 0;
    let tax = 0;

    invoiceForm.items.forEach(item => {
      if (!item.productId) return;
      const prod = availableProducts.find(p => p.id === item.productId);
      if (prod) {
        const itemSubtotal = prod.price * item.quantity;
        const itemTax = itemSubtotal * (prod.taxPercent / 100);
        subtotal += itemSubtotal;
        tax += itemTax;
      }
    });

    return {
      subtotal: subtotal.toFixed(2),
      tax: tax.toFixed(2),
      total: (subtotal + tax).toFixed(2)
    };
  };

  const handleCreateInvoice = async (e) => {
    e.preventDefault();
    if (!invoiceForm.customerId) {
      showToast('Please select a customer', 'error');
      return;
    }

    const invalidItem = invoiceForm.items.some(item => !item.productId || item.quantity <= 0);
    if (invalidItem) {
      showToast('Please fill out all product lines with valid quantities', 'error');
      return;
    }

    try {
      const data = await apiRequest('/invoices', token, 'POST', invoiceForm, onUnauthorized);
      if (data) {
        showToast('Invoice created successfully!');
        setInvoiceForm({ customerId: '', items: [{ productId: '', quantity: 1 }] });
        fetchInvoices();
        fetchInvoiceBuilderOptions(); // Refresh stock details
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const openInvoiceDetail = async (invoiceId) => {
    try {
      const data = await apiRequest(`/invoices/${invoiceId}`, token, 'GET', null, onUnauthorized);
      if (data) {
        setSelectedInvoice(data);
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
          <h2 style={{ margin: 0 }}>Invoice History</h2>
          {loading && <Loader2 className="spin" style={{ animation: 'spin 1s linear infinite' }} />}
        </div>
        <div className="card-table">
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {invoices.content.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: 'center' }}>
                      {loading ? 'Loading...' : 'No invoices issued yet'}
                    </td>
                  </tr>
                ) : (
                  invoices.content.map(inv => (
                    <tr key={inv.id}>
                      <td style={{ fontWeight: 600 }}>{inv.invoiceNumber}</td>
                      <td>{inv.customerName}</td>
                      <td style={{ color: 'var(--primary)', fontWeight: 'bold' }}>${inv.total.toFixed(2)}</td>
                      <td>{new Date(inv.createdAt).toLocaleDateString()}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => openInvoiceDetail(inv.id)}>
                          <Eye size={14} /> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="pagination-container">
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Page {invoices.number + 1} of {invoices.totalPages || 1}
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button className="btn btn-secondary btn-sm" disabled={invoicePage === 0} onClick={() => setInvoicePage(p => p - 1)}>
                <ChevronLeft size={16} />
              </button>
              <button className="btn btn-secondary btn-sm" disabled={invoicePage >= invoices.totalPages - 1} onClick={() => setInvoicePage(p => p + 1)}>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Invoice Builder Box */}
      <div style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '1.5rem', alignSelf: 'start' }}>
        <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Plus size={22} style={{ color: 'var(--primary)' }} /> Create Invoice
        </h2>
        <form onSubmit={handleCreateInvoice}>
          <div className="form-group">
            <label className="form-label">Customer</label>
            <select
              className="form-select"
              required
              value={invoiceForm.customerId}
              onChange={e => setInvoiceForm(prev => ({ ...prev, customerId: e.target.value }))}
            >
              <option value="">Select customer...</option>
              {availableCustomers.filter(c => c.active).map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
              ))}
            </select>
          </div>

          <div style={{ margin: '1.5rem 0 1rem 0' }}>
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Items</span>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addInvoiceItem} style={{ padding: '0.2rem 0.5rem' }}>
                + Add Row
              </button>
            </label>

            {invoiceForm.items.map((item, idx) => (
              <div key={idx} className="invoice-item-row">
                <select
                  className="form-select"
                  required
                  value={item.productId}
                  onChange={e => updateInvoiceItem(idx, 'productId', e.target.value)}
                >
                  <option value="">Select product...</option>
                  {availableProducts.filter(p => p.active).map(p => (
                    <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
                  ))}
                </select>

                <input
                  type="number"
                  className="form-input"
                  placeholder="Qty"
                  required
                  min="1"
                  value={item.quantity}
                  onChange={e => updateInvoiceItem(idx, 'quantity', parseInt(e.target.value) || 0)}
                />

                <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', textAlign: 'center' }}>
                  {(() => {
                    const p = availableProducts.find(prod => prod.id === item.productId);
                    return p ? `$${p.price.toFixed(2)}` : '—';
                  })()}
                </span>

                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  disabled={invoiceForm.items.length === 1}
                  onClick={() => removeInvoiceItem(idx)}
                  style={{ padding: '0.4rem' }}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="invoice-summary-box">
            <div className="summary-line">
              <span>Subtotal:</span>
              <span>${calculateInvoicePreview().subtotal}</span>
            </div>
            <div className="summary-line">
              <span>GST (Tax):</span>
              <span>${calculateInvoicePreview().tax}</span>
            </div>
            <div className="summary-line total">
              <span>Grand Total:</span>
              <span>${calculateInvoicePreview().total}</span>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1.5rem' }}>
            Submit Invoice
          </button>
        </form>
      </div>

      {selectedInvoice && (
        <InvoiceDetailModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      )}
    </div>
  );
}
