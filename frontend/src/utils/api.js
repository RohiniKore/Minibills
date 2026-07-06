export const API_BASE = 'http://localhost:8080/api';

/**
 * Common API request helper.
 * @param {string} path API endpoint path
 * @param {string} token Bearer auth token
 * @param {string} method HTTP Method (GET, POST, etc.)
 * @param {object|null} body JSON body payload
 * @param {function} onUnauthorized Callback when API returns 401 status
 */
export async function apiRequest(path, token = '', method = 'GET', body = null, onUnauthorized = null) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  
  const config = { method, headers };
  if (body) {
    config.body = JSON.stringify(body);
  }
  
  const response = await fetch(`${API_BASE}${path}`, config);
  
  if (response.status === 401) {
    if (onUnauthorized) onUnauthorized();
    throw new Error('Session expired. Please log in again.');
  }
  
  if (response.status === 204) {
    return true;
  }
  
  const data = await response.json();
  
  if (!response.ok) {
    throw new Error(data.message || 'API request failed');
  }
  return data;
}
