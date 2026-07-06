import React, { useState, useEffect, useCallback } from 'react';
import ToastContainer from './components/ToastContainer';
import Sidebar from './components/Sidebar';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import CategoriesPage from './pages/CategoriesPage';
import ProductsPage from './pages/ProductsPage';
import CustomersPage from './pages/CustomersPage';
import InvoicesPage from './pages/InvoicesPage';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toasts, setToasts] = useState([]);

  // Toast notification helper
  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const handleUnauthorized = useCallback(() => {
    setToken('');
    localStorage.removeItem('token');
    showToast('Session expired. Please log in again.', 'error');
  }, [showToast]);

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('token');
    showToast('Logged out successfully.');
  };

  // Set page HTML data-theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('theme', 'light');
  }, []);

  // Unauthenticated view: Login/Register Page
  if (!token) {
    return (
      <>
        <ToastContainer toasts={toasts} />
        <AuthPage setToken={setToken} showToast={showToast} />
      </>
    );
  }

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <DashboardPage
            token={token}
            showToast={showToast}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'categories':
        return (
          <CategoriesPage
            token={token}
            showToast={showToast}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'products':
        return (
          <ProductsPage
            token={token}
            showToast={showToast}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'customers':
        return (
          <CustomersPage
            token={token}
            showToast={showToast}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'invoices':
        return (
          <InvoicesPage
            token={token}
            showToast={showToast}
            onUnauthorized={handleUnauthorized}
          />
        );
      default:
        return (
          <DashboardPage
            token={token}
            showToast={showToast}
            onUnauthorized={handleUnauthorized}
          />
        );
    }
  };

  // Authenticated layout
  return (
    <div className="app-container">
      <ToastContainer toasts={toasts} />
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
      />
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}
