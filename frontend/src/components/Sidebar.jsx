import React from 'react';
import {
  LayoutDashboard,
  Tag,
  Package,
  Users,
  FileText,
  LogOut
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onLogout }) {
  return (
    <aside className="sidebar">
      <div className="logo">
        <FileText className="logo-icon" />
        <span className="logo-text">MiniBill</span>
      </div>
      <nav style={{ flex: 1 }}>
        <ul className="nav-links">
          <li>
            <div
              className={`nav-item ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={20} />
              <span className="nav-label">Dashboard</span>
            </div>
          </li>
          <li>
            <div
              className={`nav-item ${activeTab === 'categories' ? 'active' : ''}`}
              onClick={() => setActiveTab('categories')}
            >
              <Tag size={20} />
              <span className="nav-label">Categories</span>
            </div>
          </li>
          <li>
            <div
              className={`nav-item ${activeTab === 'products' ? 'active' : ''}`}
              onClick={() => setActiveTab('products')}
            >
              <Package size={20} />
              <span className="nav-label">Products</span>
            </div>
          </li>
          <li>
            <div
              className={`nav-item ${activeTab === 'customers' ? 'active' : ''}`}
              onClick={() => setActiveTab('customers')}
            >
              <Users size={20} />
              <span className="nav-label">Customers</span>
            </div>
          </li>
          <li>
            <div
              className={`nav-item ${activeTab === 'invoices' ? 'active' : ''}`}
              onClick={() => setActiveTab('invoices')}
            >
              <FileText size={20} />
              <span className="nav-label">Invoices</span>
            </div>
          </li>
        </ul>
      </nav>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: 'auto' }}>
        <div
          className="nav-item"
          style={{ color: 'var(--danger)', marginTop: 0 }}
          onClick={onLogout}
        >
          <LogOut size={20} />
          <span className="nav-label">Sign Out</span>
        </div>
      </div>
    </aside>
  );
}
