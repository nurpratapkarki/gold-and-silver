import Constants from 'expo-constants';

function guessApiBase() {
  const envBase = process.env.EXPO_PUBLIC_API_BASE;
  if (envBase && envBase.startsWith('http')) return envBase.replace(/\/$/, '');
  
  const envHost = process.env.EXPO_PUBLIC_API_HOST;
  if (envHost) return `http://${envHost}:8000/api`;
  
  // DEFAULT TO PRODUCTION URL
  return 'https://demo.eimagineinfotech.com/backend/api';
  
  // All the localhost fallback code below is now unreachable (which is what we want for production)
  /*
  try {
    // @ts-ignore
    const host = typeof window !== 'undefined' ? window.location.hostname : '';
    if (host && host !== 'localhost' && host !== '127.0.0.1') return `http://${host}:8000/api`;
  } catch { }
  
  // Fallback to Expo debugger host
  // @ts-ignore
  const hostUri = (Constants?.expoConfig?.hostUri || Constants?.manifest?.debuggerHost || '') as string;
  const ip = hostUri.split(':')[0];
  if (ip) return `http://${ip}:8000/api`;
  
  return 'http://localhost:8000/api';
  */
}

export const API_BASE = guessApiBase();

async function handleJson(res: Response) {
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`;
    try { msg = await res.text(); } catch { }
    throw new Error(msg || 'Network error');
  }
  const ct = res.headers.get('content-type') || '';
  if (ct.includes('application/json')) return res.json();
  return null;
}

export async function apiGet(path: string, opts: RequestInit = {}, token?: string) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...opts,
    method: 'GET',
    headers: { 'Content-Type': 'application/json', ...(opts.headers || {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  });
  return handleJson(res);
}

export async function apiSend(method: 'POST' | 'PATCH' | 'DELETE', path: string, body?: any, token?: string) {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return handleJson(res);
}