const express = require('express');
const router = express.Router();
const {
  createResource,
  getResources,
  getResourceById,
  updateResource,
  getMyResources,
  deleteResource
} = require('../controllers/resourceController');
const { auth, authorizeRole } = require('../middleware/authMiddleware');

// @route   POST /api/resources
// @desc    Create a new resource (NGO only)
// @access  Private
router.post('/', auth, authorizeRole('ngo'), createResource);

// @route   GET /api/resources
// @desc    Get all resources
// @access  Private
router.get('/', auth, getResources);

// @route   GET /api/resources/user/me
// @desc    Get user's resources
// @access  Private
router.get('/user/me', auth, getMyResources);

// @route   GET /api/resources/:id
// @desc    Get resource by ID
// @access  Private
router.get('/:id', auth, getResourceById);

// @route   PUT /api/resources/:id
// @desc    Update resource
// @access  Private
router.put('/:id', auth, updateResource);

// @route   DELETE /api/resources/:id
// @desc    Delete resource
// @access  Private
router.delete('/:id', auth, deleteResource);

module.exports = router; 