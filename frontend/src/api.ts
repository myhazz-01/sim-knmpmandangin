import { API_URL } from './config';

export type ApiResult<T = any> = { success: boolean; data?: T; message?: string; error?: { message: string; code?: string }; ms?: number };

export function getSessionToken() {
  return sessionStorage.getItem('knmp_session_token') || '';
}
export function setSessionToken(token: string) {
  if (token) sessionStorage.setItem('knmp_session_token', token);
  else sessionStorage.removeItem('knmp_session_token');
}

const WRITE_ACTIONS = new Set([
  'auth.requestAccess','users.approve','users.update','records.save','records.delete',
  'content.save','partners.submit','partners.update','media.upload',
  'catalog.save','catalog.delete','gallery.save','gallery.delete',
  'articles.save','articles.delete','categories.save','categories.delete',
  'invoices.save','invoices.setStatus','invoices.delete'
]);

export async function api<T = any>(
  action: string,
  data: Record<string, any> = {},
  token = getSessionToken()
): Promise<T> {
  if (!API_URL || API_URL.includes('GANTI_DENGAN')) {
    throw new Error('URL backend belum diatur di frontend/src/config.ts');
  }
  const isWrite = WRITE_ACTIONS.has(action);
  const reqId = crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const maxAttempts = isWrite ? 2 : 3;

  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const longRunning = action === 'media.upload';
    const timeout = window.setTimeout(() => controller.abort(), longRunning ? 120000 : isWrite ? 90000 : 25000);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, token, data, reqId }),
        signal: controller.signal
      });
      const result = await response.json() as ApiResult<T>;
      if (!result.success) {
        const error = new Error(result.error?.message || result.message || 'Permintaan gagal.');
        (error as any).code = result.error?.code || '';
        throw error;
      }
      return result.data as T;
    } catch (error: any) {
      lastError = error;
      const knownBusinessError = !!error?.code ||
        /Akses ditolak|tidak memiliki izin|Kuota penuh|tidak ditemukan|wajib diisi|tidak valid|sudah|belum aktif/i.test(String(error?.message || ''));
      if (knownBusinessError || attempt === maxAttempts) break;
      await new Promise(resolve => window.setTimeout(resolve, 350 * attempt));
    } finally {
      clearTimeout(timeout);
    }
  }
  if (lastError instanceof Error && lastError.name === 'AbortError') {
    throw new Error('Permintaan melewati batas waktu. Periksa jaringan, lalu coba kembali.');
  }
  throw lastError instanceof Error ? lastError : new Error('Terjadi kesalahan jaringan.');
}

export async function publicGet<T = any>(action = 'public.bootstrap'): Promise<T> {
  if (!API_URL || API_URL.includes('GANTI_DENGAN')) {
    throw new Error('URL backend belum diatur di frontend/src/config.ts');
  }
  const url = new URL(API_URL);
  url.searchParams.set('action', action);
  const response = await fetch(url.toString(), { redirect: 'follow', cache: 'no-store' });
  const result = await response.json() as ApiResult<T>;
  if (!result.success) throw new Error(result.error?.message || 'Gagal memuat data publik.');
  return result.data as T;
}
