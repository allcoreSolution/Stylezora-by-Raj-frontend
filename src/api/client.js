export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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
