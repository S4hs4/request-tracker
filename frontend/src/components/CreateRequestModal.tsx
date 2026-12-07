import React, { useState } from 'react';
import { createRequest } from '../api/requestsApi';

interface CreateRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

interface FieldErrors {
  client_name?: string;
  email?: string;
  phone?: string;
  description?: string;
  general?: string;
}

export const CreateRequestModal: React.FC<CreateRequestModalProps> = ({ isOpen, onClose, onCreated }) => {
  const [clientName, setClientName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const validateForm = (): boolean => {
    const nextErrors: FieldErrors = {};

    if (clientName.trim().length < 2) {
      nextErrors.client_name = 'Введіть ім’я (мінімум 2 символи)';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = 'Введіть коректний email';
    }
    if (phone.replace(/\D/g, '').length < 7) {
      nextErrors.phone = 'Введіть коректний телефон (мінімум 7 цифр)';
    }
    if (description.trim().length < 5) {
      nextErrors.description = 'Опишіть запит (мінімум 5 символів)';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setErrors({});
    try {
      await createRequest({
        client_name: clientName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        description: description.trim(),
      });
      setClientName('');
      setEmail('');
      setPhone('');
      setDescription('');
      onCreated();
      onClose();
    } catch (err) {
      setErrors({
        general: err instanceof Error ? err.message : 'Помилка створення заявки',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Нова заявка</h2>
          <button type="button" className="close-btn" onClick={onClose} disabled={submitting}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {errors.general && <div className="error-banner">{errors.general}</div>}

          <div className="form-group">
            <label htmlFor="client_name">Ім’я</label>
            <input
              id="client_name"
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              disabled={submitting}
            />
            {errors.client_name && <span className="field-error">{errors.client_name}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="phone">Телефон</label>
            <input
              id="phone"
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={submitting}
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="description">Опис</label>
            <textarea
              id="description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Скасувати
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Створення...' : 'Створити'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};