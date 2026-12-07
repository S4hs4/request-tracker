import type { HistoryEntry, PaginationMeta, RequestItem, RequestStatus } from '../types/request';

const API_BASE = 'http://localhost:5000/api/requests';

export interface GetRequestsParams {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface GetRequestsResponse {
  data: RequestItem[];
  pagination: PaginationMeta;
}

export async function fetchRequests(params: GetRequestsParams = {}): Promise<GetRequestsResponse> {
  const query = new URLSearchParams();
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.search) query.set('search', params.search);
  query.set('page', String(params.page || 1));
  query.set('limit', String(params.limit || 10));

  const res = await fetch(`${API_BASE}?${query.toString()}`);
  if (!res.ok) throw new Error('Не вдалося завантажити заявки');
  return res.json();
}

export async function createRequest(payload: {
  client_name: string;
  email: string;
  phone: string;
  description: string;
}): Promise<RequestItem> {
  const res = await fetch(API_BASE, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!res.ok) {
    const message = Array.isArray(data.errors) ? data.errors.join(', ') : data.error || 'Помилка створення заявки';
    throw new Error(message);
  }
  return data;
}

export async function updateRequestStatus(id: number, status: RequestStatus): Promise<RequestItem> {
  const res = await fetch(`${API_BASE}/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Помилка зміни статусу');
  }
  return data;
}

export async function fetchRequestHistory(id: number): Promise<HistoryEntry[]> {
  const res = await fetch(`${API_BASE}/${id}/history`);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Помилка завантаження історії');
  }
  return data;
}

export function getExportCsvUrl(status?: string): string {
  const query = new URLSearchParams();
  if (status && status !== 'All') {
    query.set('status', status);
  }
  const qs = query.toString();
  return qs ? `${API_BASE}/export?${qs}` : `${API_BASE}/export`;
}