const { validateRequestPayload } = require('../utils/validation');

describe('validateRequestPayload', () => {
  test('повертає isValid: true для коректних даних заявки', () => {
    const result = validateRequestPayload({
      client_name: 'Іван Петренко',
      email: 'ivan.petrenko@example.com',
      phone: '+380671234567',
      description: 'Потрібна допомога з налаштуванням облікового запису',
    });

    expect(result.isValid).toBe(true);
    expect(result.errors).toHaveLength(0);
  });

  test('повертає isValid: false та перелік помилок для невалідних даних', () => {
    const result = validateRequestPayload({
      client_name: 'А',
      email: 'wrong-email',
      phone: '123',
      description: 'ок',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(3);
  });
});