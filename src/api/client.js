function resolveApiUrl() {
  const raw = String(import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
  if (raw) return raw.endsWith('/api') ? raw : `${raw}/api`;
  if (typeof window !== 'undefined' && window.location.hostname.endsWith('.onrender.com')) {
    return 'https://stylezora-by-raj-backend.onrender.com/api';
  }
  return 'http://localhost:5000/api';
}

export const API_URL = resolveApiUrl();

export async function apiRequest(path, { method = 'GET', body, token, onUnauthorized } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    const isHtml = /^\s*<!doctype|^\s*<html/i.test(text);
    data = {
      message: isHtml
        ? `Endpoint ${path} returned HTTP ${res.status}. Restart backend server to load latest APIs.`
        : text || `Request failed (${res.status})`,
    };
  }

  if (res.status === 401 && onUnauthorized) onUnauthorized();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}
