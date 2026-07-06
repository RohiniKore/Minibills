import React from 'react';
import { X } from 'lucide-react';

export default function InvoiceDetailModal({ invoice, onClose }) {
  if (!invoice) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div>
          <div className="modal-header">
            <h3>Invoice #{invoice.invoiceNumber}</h3>
            <button type="button" className="theme-toggle-btn" onClick={onClose}>
              <X size={20} />
            </button>
          </div>
          <div className="modal-body">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem', fontSize: '0.95rem' }}>
              <div>
                <p style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Customer Details</p>
                <p style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>{invoice.customerName}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontWeight: 600, color: 'var(--text-muted)' }}>Date Issued</p>
                <p>{new Date(invoice.createdAt).toLocaleString()}</p>
              </div>
            </div>

            <p style={{ fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Items Breakdown</p>
            <div className="card-table" style={{ margin: 0 }}>
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th style={{ textAlign: 'center' }}>Qty</th>
                    <th>Unit Price</th>
                    <th>Tax</th>
                    <th style={{ textAlign: 'right' }}>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map(item => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.productName}</td>
                      <td><code>{item.productSku}</code></td>
                      <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                      <td>${item.unitPrice.toFixed(2)}</td>
                      <td>${item.taxAmount.toFixed(2)}</td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>${item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="invoice-summary-box" style={{ marginTop: '1.5rem' }}>
              <div className="summary-line">
                <span>Subtotal:</span>
                <span>${invoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-line">
                <span>GST (Tax):</span>
                <span>${invoice.tax.toFixed(2)}</span>
              </div>
              <div className="summary-line total">
                <span>Grand Total:</span>
                <span>${invoice.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
