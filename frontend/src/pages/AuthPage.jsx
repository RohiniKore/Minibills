import React, { useState } from 'react';
import { FileText, Loader2 } from 'lucide-react';
import { apiRequest } from '../utils/api';

export default function AuthPage({ setToken, showToast }) {
  const [authMode, setAuthMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (authMode === 'register') {
        const data = await apiRequest('/auth/register', '', 'POST', authForm);
        if (data) {
          showToast('Registration successful! Please log in.');
          setAuthMode('login');
          setAuthForm(prev => ({ ...prev, password: '' }));
        }
      } else {
        const data = await apiRequest('/auth/login', '', 'POST', {
          email: authForm.email,
          password: authForm.password
        });
        if (data && data.token) {
          setToken(data.token);
          localStorage.setItem('token', data.token);
          showToast('Logged in successfully!');
          setAuthForm({ name: '', email: '', password: '' });
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="logo" style={{ justifyContent: 'center' }}>
          <FileText className="logo-icon" />
          <span className="logo-text">MiniBill</span>
        </div>
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
        </h2>
        <form onSubmit={handleAuthSubmit}>
          {authMode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                required
                placeholder="John Doe"
                value={authForm.name}
                onChange={e => setAuthForm(prev => ({ ...prev, name: e.target.value }))}
              />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              className="form-input"
              required
              placeholder="you@example.com"
              value={authForm.email}
              onChange={e => setAuthForm(prev => ({ ...prev, email: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-input"
              required
              placeholder="••••••••"
              value={authForm.password}
              onChange={e => setAuthForm(prev => ({ ...prev, password: e.target.value }))}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="spin" style={{ animation: 'spin 1s linear infinite' }} />
            ) : (
              authMode === 'login' ? 'Log In' : 'Sign Up'
            )}
          </button>
        </form>
        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.9rem' }}>
          {authMode === 'login' ? (
            <span>
              Don't have an account?{' '}
              <a
                href="#"
                style={{ color: 'var(--primary)', fontWeight: 600 }}
                onClick={(e) => {
                  e.preventDefault();
                  setAuthMode('register');
                }}
              >
                Register
              </a>
            </span>
          ) : (
            <span>
              Already have an account?{' '}
              <a
                href="#"
                style={{ color: 'var(--primary)', fontWeight: 600 }}
                onClick={(e) => {
                  e.preventDefault();
                  setAuthMode('login');
                }}
              >
                Log In
              </a>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
