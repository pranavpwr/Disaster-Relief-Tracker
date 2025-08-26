const Request = require('../models/Request');

// Helper function to emit real-time updates
const emitUpdate = (req, event, data) => {
  const io = req.app.get('io');
  if (io) {
    io.emit(event, data);
  }
};

// @desc    Create a new request
// @route   POST /api/requests
// @access  Private
const createRequest = async (req, res) => {
  try {
    const { type, description, urgency, location, contactInfo } = req.body;

    // Default coordinates to Pune, India if not provided
    const DEFAULT_COORDS = [73.8567, 18.5204];
    const safeLocation = {
      type: 'Point',
      coordinates: Array.isArray(location?.coordinates) && location.coordinates.length === 2
        ? location.coordinates
        : DEFAULT_COORDS,
      address: location?.address || ''
    };

    const request = await Request.create({
      user: req.user._id,
      type,
      description,
      urgency,
      location: safeLocation,
      contactInfo
    });

    await request.populate('user', 'name email');
    
    // Emit real-time update
    emitUpdate(req, 'requestCreated', request);
    
    res.status(201).json(request);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all requests
// @route   GET /api/requests
// @access  Private
const getRequests = async (req, res) => {
  try {
    const { status, type, urgency } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (urgency) filter.urgency = urgency;

    const requests = await Request.find(filter)
      .populate('user', 'name email')
      .populate('fulfilledBy', 'name organization')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get request by ID
// @route   GET /api/requests/:id
// @access  Private
const getRequestById = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate('user', 'name email')
      .populate('fulfilledBy', 'name organization');

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json(request);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update request status
// @route   PUT /api/requests/:id/status
// @access  Private (NGO only)
const updateRequestStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    request.status = status;
    if (status === 'fulfilled') {
      request.fulfilledBy = req.user._id;
      request.fulfilledAt = new Date();
    }
    if (notes) request.notes = notes;

    await request.save();
    await request.populate('user', 'name email');
    await request.populate('fulfilledBy', 'name organization');

    // Emit real-time update
    emitUpdate(req, 'requestUpdated', request);

    res.json(request);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get requests by user
// @route   GET /api/requests/user/me
// @access  Private
const getMyRequests = async (req, res) => {
  try {
    const requests = await Request.find({ user: req.user._id })
      .populate('fulfilledBy', 'name organization')
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Delete request
// @route   DELETE /api/requests/:id
// @access  Private
const deleteRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const requestId = request._id;
    await request.deleteOne();
    
    // Emit real-time update
    emitUpdate(req, 'requestDeleted', { id: requestId });

    res.json({ message: 'Request removed' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  createRequest,
  getRequests,
  getRequestById,
  updateRequestStatus,
  getMyRequests,
  deleteRequest
}; 