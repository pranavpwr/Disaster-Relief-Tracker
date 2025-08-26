const Resource = require('../models/Resource');

// Helper function to emit real-time updates
const emitUpdate = (req, event, data) => {
  const io = req.app.get('io');
  if (io) {
    io.emit(event, data);
  }
};

// @desc    Create a new resource
// @route   POST /api/resources
// @access  Private (NGO only)
const createResource = async (req, res) => {
  try {
    const { type, name, description, quantity, unit, location, contactInfo, expiryDate, notes } = req.body;

    const DEFAULT_COORDS = [73.8567, 18.5204];
    const safeLocation = {
      type: 'Point',
      coordinates: Array.isArray(location?.coordinates) && location.coordinates.length === 2
        ? location.coordinates
        : DEFAULT_COORDS,
      address: location?.address || ''
    };

    const resource = await Resource.create({
      user: req.user._id,
      type,
      name,
      description,
      quantity,
      unit,
      location: safeLocation,
      contactInfo,
      expiryDate,
      notes
    });

    await resource.populate('user', 'name organization');
    
    // Emit real-time update
    emitUpdate(req, 'resourceCreated', resource);
    
    res.status(201).json(resource);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all resources
// @route   GET /api/resources
// @access  Private
const getResources = async (req, res) => {
  try {
    const { status, type } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (type) filter.type = type;

    const resources = await Resource.find(filter)
      .populate('user', 'name organization')
      .sort({ createdAt: -1 });

    res.json(resources);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get resource by ID
// @route   GET /api/resources/:id
// @access  Private
const getResourceById = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id)
      .populate('user', 'name organization');

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    res.json(resource);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update resource
// @route   PUT /api/resources/:id
// @access  Private
const updateResource = async (req, res) => {
  try {
    const { type, name, description, quantity, unit, status, location, contactInfo, expiryDate, notes } = req.body;

    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Check if user owns the resource
    if (resource.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    resource.type = type || resource.type;
    resource.name = name || resource.name;
    resource.description = description || resource.description;
    resource.quantity = quantity || resource.quantity;
    resource.unit = unit || resource.unit;
    resource.status = status || resource.status;

    if (location) {
      resource.location = {
        type: 'Point',
        coordinates: Array.isArray(location.coordinates) && location.coordinates.length === 2
          ? location.coordinates
          : (resource.location?.coordinates || [73.8567, 18.5204]),
        address: location.address || resource.location?.address || ''
      };
    }

    resource.contactInfo = contactInfo || resource.contactInfo;
    resource.expiryDate = expiryDate || resource.expiryDate;
    resource.notes = notes || resource.notes;

    await resource.save();
    await resource.populate('user', 'name organization');

    // Emit real-time update
    emitUpdate(req, 'resourceUpdated', resource);

    res.json(resource);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get resources by user
// @route   GET /api/resources/user/me
// @access  Private
const getMyResources = async (req, res) => {
  try {
    const resources = await Resource.find({ user: req.user._id })
      .sort({ createdAt: -1 });

    res.json(resources);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete resource
// @route   DELETE /api/resources/:id
// @access  Private
const deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Check if user owns the resource
    if (resource.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const resourceId = resource._id;
    await resource.deleteOne();
    
    // Emit real-time update
    emitUpdate(req, 'resourceDeleted', { id: resourceId });

    res.json({ message: 'Resource removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createResource,
  getResources,
  getResourceById,
  updateResource,
  getMyResources,
  deleteResource
}; 