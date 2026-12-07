import React, { useEffect, useState } from 'react';
import { fetchRequestHistory } from '../api/requestsApi';
import type { HistoryEntry, RequestItem } from '../types/request';

interface HistoryDrawerProps {
  requestItem: RequestItem | null;
  onClose: () => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({ requestItem, onClose }) => {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!requestItem) return;
    let active = true;
    setLoading(true);
    setError(null);

    fetchRequestHistory(requestItem.id)
      .then((data) => {
        if (active) setEntries(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Помилка завантаження історії');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [requestItem]);

  if (!requestItem) return null;

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2>Історія заявки #{requestItem.id}</h2>
            <p className="muted">{requestItem.client_name}</p>
          </div>
          <button type="button" className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>

        <div className="drawer-body">
          {loading && <div className="empty-state">Завантаження історії...</div>}
          {error && <div className="error-banner">{error}</div>}
          {!loading && !error && entries.length === 0 && (
            <div className="empty-state">Записів про зміну статусу ще немає</div>
          )}

          <ul className="history-list">
            {entries.map((entry) => (
              <li key={entry.id} className="history-item">
                <div className="history-transition">
                  <strong>{entry.old_status ?? 'Створено'}</strong> → <strong>{entry.new_status}</strong>
                </div>
                <div className="history-meta">
                  <span>Хто: {entry.changed_by}</span>
                  <span>{new Date(entry.changed_at).toLocaleString('uk-UA')}</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
};