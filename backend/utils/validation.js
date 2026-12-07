const ALLOWED_STATUSES = ['New', 'In Progress', 'Resolved', 'Rejected'];

function validateRequestPayload(payload = {}) {
  const errors = [];

  const clientName = typeof payload.client_name === 'string' ? payload.client_name.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim() : '';
  const phone = typeof payload.phone === 'string' ? payload.phone.trim() : '';
  const description = typeof payload.description === 'string' ? payload.description.trim() : '';

  if (clientName.length < 2) {
    errors.push('Ім’я має містити щонайменше 2 символи');
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    errors.push('Некоректний формат email');
  }

  const phoneDigits = phone.replace(/[^\d+]/g, '');
  if (phoneDigits.replace(/\D/g, '').length < 7) {
    errors.push('Телефон має містити щонайменше 7 цифр');
  }

  if (description.length < 5) {
    errors.push('Опис має містити щонайменше 5 символів');
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: {
      client_name: clientName,
      email,
      phone,
      description,
    },
  };
}

module.exports = {
  ALLOWED_STATUSES,
  validateRequestPayload,
};