import React from 'react';
import type { PaginationMeta, RequestItem, RequestStatus } from '../types/request';

interface RequestTableProps {
  requests: RequestItem[];
  pagination: PaginationMeta;
  loading: boolean;
  onStatusChange: (id: number, newStatus: RequestStatus) => Promise<void>;
  onOpenHistory: (item: RequestItem) => void;
  onPageChange: (page: number) => void;
}

const STATUS_LIST: RequestStatus[] = ['New', 'In Progress', 'Resolved', 'Rejected'];

function getBadgeClass(status: RequestStatus): string {
  switch (status) {
    case 'New':
      return 'badge badge-new';
    case 'In Progress':
      return 'badge badge-progress';
    case 'Resolved':
      return 'badge badge-resolved';
    case 'Rejected':
      return 'badge badge-rejected';
    default:
      return 'badge';
  }
}

export const RequestTable: React.FC<RequestTableProps> = ({
  requests,
  pagination,
  loading,
  onStatusChange,
  onOpenHistory,
  onPageChange,
}) => {
  const pages = Array.from({ length: pagination.totalPages }, (_, i) => i + 1);

  return (
    <div className="table-wrapper">
      {loading ? (
        <div className="empty-state">Завантаження заявок...</div>
      ) : requests.length === 0 ? (
        <div className="empty-state">Заявок не знайдено</div>
      ) : (
        <table className="requests-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Клієнт</th>
              <th>Контакти</th>
              <th>Статус</th>
              <th>Дата</th>
              <th>Дії</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((item) => (
              <tr key={item.id}>
                <td data-label="ID">#{item.id}</td>
                <td data-label="Клієнт">
                  <div className="client-name">{item.client_name}</div>
                  <div className="client-desc">{item.description}</div>
                </td>
                <td data-label="Контакти">
                  <div>{item.email}</div>
                  <div className="muted">{item.phone}</div>
                </td>
                <td data-label="Статус">
                  <span className={getBadgeClass(item.status)}>{item.status}</span>
                </td>
                <td data-label="Дата">{new Date(item.created_at).toLocaleDateString('uk-UA')}</td>
                <td data-label="Дії">
                  <div className="row-actions">
                    <select
                      className="inline-status-select"
                      value={item.status}
                      onChange={(e) => onStatusChange(item.id, e.target.value as RequestStatus)}
                      aria-label={`Статус заявки ${item.id}`}
                    >
                      {STATUS_LIST.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button type="button" className="btn btn-outline" onClick={() => onOpenHistory(item)}>
                      Історія
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="pagination">
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={`page-btn ${p === pagination.page ? 'active' : ''}`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
};