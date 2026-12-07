import React, { useEffect, useState } from 'react';
import { getExportCsvUrl } from '../api/requestsApi';

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  onOpenCreateModal: () => void;
}

const STATUS_OPTIONS = ['All', 'New', 'In Progress', 'Resolved', 'Rejected'];

export const FilterBar: React.FC<FilterBarProps> = ({
  search,
  onSearchChange,
  status,
  onStatusChange,
  onOpenCreateModal,
}) => {
  const [inputValue, setInputValue] = useState(search);

  useEffect(() => {
    setInputValue(search);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearchChange(inputValue);
    }, 300);

    return () => clearTimeout(timer);
  }, [inputValue, onSearchChange]);

  const handleExport = () => {
    window.location.href = getExportCsvUrl(status);
  };

  return (
    <div className="filter-bar">
      <input
        type="text"
        className="search-input"
        placeholder="Пошук за клієнтом, email, телефоном або описом..."
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
      />

      <select
        className="status-filter"
        value={status}
        onChange={(e) => onStatusChange(e.target.value)}
        aria-label="Фільтр статусів"
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>

      <div className="filter-actions">
        <button type="button" className="btn btn-primary" onClick={onOpenCreateModal}>
          + Нова заявка
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleExport}>
          Експорт у CSV
        </button>
      </div>
    </div>
  );
};