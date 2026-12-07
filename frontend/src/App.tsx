import { useCallback, useEffect, useState } from 'react';
import { fetchRequests, updateRequestStatus } from './api/requestsApi';
import { CreateRequestModal } from './components/CreateRequestModal';
import { FilterBar } from './components/FilterBar';
import { HistoryDrawer } from './components/HistoryDrawer';
import { RequestTable } from './components/RequestTable';
import type { PaginationMeta, RequestItem, RequestStatus } from './types/request';
import './App.css';

export function App() {
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 10,
    totalItems: 0,
    totalPages: 1,
  });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<RequestItem | null>(null);

  const loadRequests = useCallback(
    async (targetPage = pagination.page) => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchRequests({
          search,
          status,
          page: targetPage,
          limit: 10,
        });
        setRequests(res.data);
        setPagination(res.pagination);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Помилка завантаження');
      } finally {
        setLoading(false);
      }
    },
    [search, status, pagination.page]
  );

  useEffect(() => {
    loadRequests(pagination.page);
  }, [loadRequests, pagination.page]);

  const handleSearchChange = useCallback((nextSearch: string) => {
    setSearch(nextSearch);
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, []);

  const handleStatusFilterChange = useCallback((nextStatus: string) => {
    setStatus(nextStatus);
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, []);

  const handleInlineStatusChange = async (id: number, newStatus: RequestStatus) => {
    try {
      await updateRequestStatus(id, newStatus);
      await loadRequests(pagination.page);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не вдалося оновити статус');
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Request Tracker</h1>
        <p className="muted">Облік заявок клієнтів та історія змін статусів</p>
      </header>

      <FilterBar
        search={search}
        onSearchChange={handleSearchChange}
        status={status}
        onStatusChange={handleStatusFilterChange}
        onOpenCreateModal={() => setIsCreateOpen(true)}
      />

      {error && <div className="error-banner">{error}</div>}

      <RequestTable
        requests={requests}
        pagination={pagination}
        loading={loading}
        onStatusChange={handleInlineStatusChange}
        onOpenHistory={(item) => setSelectedHistoryItem(item)}
        onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
      />

      <CreateRequestModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={() => loadRequests(1)}
      />

      <HistoryDrawer requestItem={selectedHistoryItem} onClose={() => setSelectedHistoryItem(null)} />
    </div>
  );
}

export default App;