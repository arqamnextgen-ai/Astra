const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';

let cachedToken: string | null = null;

export function setApiToken(token: string | null) {
  cachedToken = token;
  if (typeof window !== 'undefined' && token) {
    try {
      localStorage.setItem('astra_token', token);
    } catch (_) {}
  }
}

export function getApiToken(): string | null {
  if (cachedToken) return cachedToken;
  if (typeof window !== 'undefined') {
    try {
      return localStorage.getItem('astra_token');
    } catch (_) {}
  }
  return null;
}

export async function fetchWithAuth<T = any>(endpoint: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {}),
  };

  const authToken = token || getApiToken();
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  // Normalize endpoint to prevent accidental /api/v1/api/v1 doubling
  let cleanEndpoint = endpoint;
  if (cleanEndpoint.startsWith('/api/v1')) {
    cleanEndpoint = cleanEndpoint.substring(7);
  }
  if (!cleanEndpoint.startsWith('/')) {
    cleanEndpoint = `/${cleanEndpoint}`;
  }

  const response = await fetch(`${API_BASE}${cleanEndpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ detail: 'An unexpected error occurred' }));
    throw new Error(errorData.detail || `Request failed with status ${response.status}`);
  }

  return response.json();
}

