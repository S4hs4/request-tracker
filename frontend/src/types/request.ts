export type RequestStatus = 'New' | 'In Progress' | 'Resolved' | 'Rejected';

export interface RequestItem {
  id: number;
  client_name: string;
  email: string;
  phone: string;
  description: string;
  status: RequestStatus;
  created_at: string;
  updated_at: string;
}

export interface HistoryEntry {
  id: number;
  request_id: number;
  old_status: string | null;
  new_status: string;
  changed_by: string;
  changed_at: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}