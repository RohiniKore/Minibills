import React, { useState, useEffect } from 'react';
import { Package, Users, Tag, Loader2 } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function DashboardPage({ token, showToast, onUnauthorized }) {
  const [stats, setStats] = useState({
    categoriesCount: 0,
    productsCount: 0,
    customersCount: 0,
    invoicesCount: 0,
    revenue: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function fetchStats() {
      setLoading(true);
      try {
        const [catsData, prodsData, custsData, invsData] = await Promise.all([
          apiRequest('/categories?all=true', token, 'GET', null, onUnauthorized),
          apiRequest('/products?size=2000', token, 'GET', null, onUnauthorized),
          apiRequest('/customers?size=2000', token, 'GET', null, onUnauthorized),
          apiRequest('/invoices?size=2000', token, 'GET', null, onUnauthorized)
        ]);

        if (active) {
          const totalRevenue = invsData && invsData.content
            ? invsData.content.reduce((sum, inv) => sum + inv.total, 0)
            : 0;

          setStats({
            categoriesCount: catsData ? catsData.length : 0,
            productsCount: prodsData ? prodsData.totalElements : 0,
            customersCount: custsData ? custsData.totalElements : 0,
            invoicesCount: invsData ? invsData.totalElements : 0,
            revenue: totalRevenue
          });
        }
      } catch (err) {
        if (active) {
          showToast(err.message, 'error');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchStats();
    return () => { active = false; };
  }, [token, showToast, onUnauthorized]);

  return (
    <div>
      <div className="header-row">
        <div>
          <h1 className="header-title">Overview</h1>
          <span className="header-subtitle">Real-time statistics of your inventory and sales</span>
        </div>
        {loading && <Loader2 className="spin" style={{ animation: 'spin 1s linear infinite' }} />}
      </div>

      <div className="grid-stats">
        <div className="stat-card">
          <div className="stat-icon primary">
            <Package size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.productsCount}</span>
            <span className="stat-label">Products</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon accent">
            <Users size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.customersCount}</span>
            <span className="stat-label">Customers</span>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warning">
            <Tag size={24} />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats.categoriesCount}</span>
            <span className="stat-label">Categories</span>
          </div>
        </div>
      </div>

      <h2 style={{ marginBottom: '1rem', marginTop: '2rem' }}>Welcome to MiniBill</h2>
      <p style={{ color: 'var(--text-secondary)' }}>
        Use the sidebar to manage Categories, Products, Customers, and Invoices. Creating invoices deducts inventory stock atomically.
      </p>
    </div>
  );
}
