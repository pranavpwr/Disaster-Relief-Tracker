const express = require('express');
const router = express.Router();
const {
  createRequest,
  getRequests,
  getRequestById,
  updateRequestStatus,
  getMyRequests,
  deleteRequest
} = require('../controllers/requestController');
const { auth, authorizeRole } = require('../middleware/authMiddleware');

// @route   POST /api/requests
// @desc    Create a new request
// @access  Private
router.post('/', auth, createRequest);

// @route   GET /api/requests
// @desc    Get all requests
// @access  Private
router.get('/', auth, getRequests);

// @route   GET /api/requests/user/me
// @desc    Get user's requests
// @access  Private
router.get('/user/me', auth, getMyRequests);

// @route   GET /api/requests/:id
// @desc    Get request by ID
// @access  Private
router.get('/:id', auth, getRequestById);

// @route   PUT /api/requests/:id/status
// @desc    Update request status (NGO only)
// @access  Private
router.put('/:id/status', auth, authorizeRole('ngo'), updateRequestStatus);

// @route   DELETE /api/requests/:id
// @desc    Delete request
// @access  Private
router.delete('/:id', auth, deleteRequest);

module.exports = router; 