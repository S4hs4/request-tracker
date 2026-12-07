const { pool } = require('../db');
const { validateRequestPayload, ALLOWED_STATUSES } = require('../utils/validation');

async function getRequests(req, res) {
  try {
    const status = req.query.status && req.query.status !== 'All' ? String(req.query.status).trim() : null;
    const search = req.query.search ? String(req.query.search).trim() : '';
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(req.query.limit, 10) || 10));
    const offset = (page - 1) * limit;

    const conditions = [];
    const params = [];

    if (status) {
      params.push(status);
      conditions.push(`status = $${params.length}`);
    }

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      conditions.push(`(client_name ILIKE $${idx} OR email ILIKE $${idx} OR phone ILIKE $${idx} OR description ILIKE $${idx})`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countResult = await pool.query(`SELECT COUNT(*)::int AS total FROM requests ${whereClause}`, params);
    const totalItems = countResult.rows[0].total;
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));

    const dataParams = [...params, limit, offset];
    const dataQuery = `
      SELECT id, client_name, email, phone, description, status, created_at, updated_at
      FROM requests
      ${whereClause}
      ORDER BY created_at DESC, id DESC
      LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}
    `;

    const result = await pool.query(dataQuery, dataParams);

    return res.json({
      data: result.rows,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
      },
    });
  } catch (err) {
    console.error('GET /api/requests error:', err);
    return res.status(500).json({ error: 'Помилка отримання списку заявок' });
  }
}

async function createRequest(req, res) {
  const validation = validateRequestPayload(req.body);
  if (!validation.isValid) {
    return res.status(400).json({ errors: validation.errors });
  }

  const { client_name, email, phone, description } = validation.sanitized;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const insertReq = await client.query(
      `INSERT INTO requests (client_name, email, phone, description, status)
       VALUES ($1, $2, $3, $4, 'New')
       RETURNING id, client_name, email, phone, description, status, created_at, updated_at`,
      [client_name, email, phone, description]
    );

    const created = insertReq.rows[0];

    await client.query(
      `INSERT INTO status_history (request_id, old_status, new_status, changed_by)
       VALUES ($1, NULL, 'New', 'Operator')`,
      [created.id]
    );

    await client.query('COMMIT');
    return res.status(201).json(created);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('POST /api/requests error:', err);
    return res.status(500).json({ error: 'Помилка створення заявки' });
  } finally {
    client.release();
  }
}

async function updateRequestStatus(req, res) {
  const id = parseInt(req.params.id, 10);
  const { status, changed_by = 'Operator' } = req.body || {};

  if (Number.isNaN(id)) {
    return res.status(400).json({ error: 'Некоректний ID заявки' });
  }

  if (!ALLOWED_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Недопустимий статус заявки' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const currentRes = await client.query('SELECT id, status FROM requests WHERE id = $1', [id]);
    if (currentRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Заявку не знайдено' });
    }

    const oldStatus = currentRes.rows[0].status;

    const updatedRes = await client.query(
      `UPDATE requests
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, client_name, email, phone, description, status, created_at, updated_at`,
      [status, id]
    );

    await client.query(
      `INSERT INTO status_history (request_id, old_status, new_status, changed_by)
       VALUES ($1, $2, $3, $4)`,
      [id, oldStatus, status, String(changed_by || 'Operator')]
    );

    await client.query('COMMIT');
    return res.json(updatedRes.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('PATCH /api/requests/:id/status error:', err);
    return res.status(500).json({ error: 'Помилка оновлення статусу' });
  } finally {
    client.release();
  }
}

async function getRequestHistory(req, res) {
  const id = parseInt(req.params.id, 10);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: 'Некоректний ID заявки' });
  }

  try {
    const reqCheck = await pool.query('SELECT id FROM requests WHERE id = $1', [id]);
    if (reqCheck.rowCount === 0) {
      return res.status(404).json({ error: 'Заявку не знайдено' });
    }

    const historyRes = await pool.query(
      `SELECT id, request_id, old_status, new_status, changed_by, changed_at
       FROM status_history
       WHERE request_id = $1
       ORDER BY changed_at DESC, id DESC`,
      [id]
    );

    return res.json(historyRes.rows);
  } catch (err) {
    console.error('GET /api/requests/:id/history error:', err);
    return res.status(500).json({ error: 'Помилка отримання історії статусів' });
  }
}

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  const cleaned = str.replace(/"/g, '""');
  return `"${cleaned}"`;
}

async function exportRequestsCsv(req, res) {
  try {
    const status = req.query.status && req.query.status !== 'All' ? String(req.query.status).trim() : null;
    const params = [];
    let whereClause = '';

    if (status) {
      params.push(status);
      whereClause = 'WHERE status = $1';
    }

    const result = await pool.query(
      `SELECT id, client_name, email, phone, description, status, created_at
       FROM requests
       ${whereClause}
       ORDER BY created_at DESC, id DESC`,
      params
    );

    const headers = ['ID', 'Клієнт', 'Email', 'Телефон', 'Опис', 'Статус', 'Дата створення'];
    const lines = [headers.map(escapeCsvCell).join(';')];

    for (const row of result.rows) {
      const formattedDate = new Date(row.created_at).toLocaleString('uk-UA');
      lines.push(
        [row.id, row.client_name, row.email, row.phone, row.description, row.status, formattedDate]
          .map(escapeCsvCell)
          .join(';')
      );
    }

    const csvContent = '\uFEFF' + lines.join('\r\n');

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="requests_report.csv"');
    return res.send(csvContent);
  } catch (err) {
    console.error('GET /api/requests/export error:', err);
    return res.status(500).json({ error: 'Помилка експорту CSV' });
  }
}

module.exports = {
  getRequests,
  createRequest,
  updateRequestStatus,
  getRequestHistory,
  exportRequestsCsv,
};