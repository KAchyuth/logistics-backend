const Event = require('../models/Event');

// @desc    Create new event
// @route   POST /api/admin/events
// @access  Private (Admin)
const createEvent = async (req, res) => {
  try {
    const { eventName, startDate, endDate, location, description, status } = req.body;

    // Validation
    if (!eventName || !startDate || !endDate || !location) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields (eventName, startDate, endDate, location)'
      });
    }

    // Create event
    const event = await Event.create({
      eventName,
      startDate,
      endDate,
      location,
      description,
      status,
      createdBy: req.user._id
    });

    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating event',
      error: error.message
    });
  }
};

// @desc    Get all events (Admin view)
// @route   GET /api/admin/events
// @access  Private (Admin)
const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find({})
      .populate('createdBy', 'username email')
      .sort({ startDate: -1 });

    res.json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching events',
      error: error.message
    });
  }
};

// @desc    Get single event
// @route   GET /api/admin/events/:id
// @access  Private (Admin)
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'username email');

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    res.json({
      success: true,
      data: event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching event',
      error: error.message
    });
  }
};

// @desc    Update event
// @route   PUT /api/admin/events/:id
// @access  Private (Admin)
const updateEvent = async (req, res) => {
  try {
    const { eventName, startDate, endDate, location, description, status } = req.body;

    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    // Update fields
    if (eventName) event.eventName = eventName;
    if (startDate) event.startDate = startDate;
    if (endDate) event.endDate = endDate;
    if (location) event.location = location;
    if (description !== undefined) event.description = description;
    if (status) event.status = status;

    await event.save();

    res.json({
      success: true,
      message: 'Event updated successfully',
      data: event
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating event',
      error: error.message
    });
  }
};

// @desc    Delete event
// @route   DELETE /api/admin/events/:id
// @access  Private (Admin)
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    await event.deleteOne();

    res.json({
      success: true,
      message: 'Event deleted successfully',
      data: {
        eventName: event.eventName,
        startDate: event.startDate
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting event',
      error: error.message
    });
  }
};

// @desc    Get public events (for public website)
// @route   GET /api/events
// @access  Public
const getPublicEvents = async (req, res) => {
  try {
    // Get only upcoming and ongoing events
    const events = await Event.find({
      status: { $in: ['Upcoming', 'Ongoing'] }
    })
      .select('eventName startDate endDate location description status')
      .sort({ startDate: 1 });

    res.json({
      success: true,
      count: events.length,
      data: events
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching events',
      error: error.message
    });
  }
};

module.exports = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  getPublicEvents
};