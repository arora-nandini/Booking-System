
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent
} from '../services/eventService.js';

const handleError = (res, error) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Event code already exists'
    });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }

  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.statusCode ? error.message : 'Internal server error'
  });
};

const create = async (req, res) => {
  try {
    const event = await createEvent(req.body);

    return res.status(201).json({
      success: true,
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const getAll = async (req, res) => {
  try {
    const events = await getUpcomingEvents();

    return res.status(200).json({
      success: true,
      events
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const search = async (req, res) => {
  try {
    const events = await searchEvents(req.query);

    return res.status(200).json({
      success: true,
      events
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const update = async (req, res) => {
  try {
    const event = await updateEvent(req.params.id, req.body);

    return res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    return handleError(res, error);
  }
};

const remove = async (req, res) => {
  try {
    await deleteEvent(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully'
    });
  } catch (error) {
    return handleError(res, error);
  }
};

export { create, getAll, search, update, remove };
