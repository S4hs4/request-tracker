const express = require('express');
const router = express.Router();
const {
  getRequests,
  createRequest,
  updateRequestStatus,
  getRequestHistory,
  exportRequestsCsv,
} = require('../controllers/requestController');

router.get('/export', exportRequestsCsv);
router.get('/:id/history', getRequestHistory);
router.patch('/:id/status', updateRequestStatus);
router.get('/', getRequests);
router.post('/', createRequest);

module.exports = router;