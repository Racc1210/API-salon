const bookingService = require('../services/bookingService');
const { AppError } = require('../middlewares/errorHandler');

const getBookings = async (req, res, next) => {
  try {
    const userId = req.user.role === 'ADMIN' ? null : req.user.id;
    const { state, page = 1, per = 20 } = req.query;
    
    const result = await bookingService.getAll(userId, state, parseInt(page), parseInt(per));
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const getAvailableSlots = async (req, res, next) => {
  try {
    const { date } = req.query;
    if (!date) {
      return next(new AppError('Date parameter is required', 400));
    }
    
    const slots = await bookingService.getAvailableSlots(date);
    res.json(slots);
  } catch (err) {
    next(err);
  }
};

const createBooking = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { treatmentId, date, time, note } = req.body;
    
    const booking = await bookingService.create({
      userId,
      treatmentId,
      scheduledDate: date,
      scheduledTime: time,
      note
    });
    
    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
};

const updateBookingState = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { state } = req.body;
    
    const booking = await bookingService.updateState(id, state);
    if (!booking) {
      return next(new AppError('Booking not found', 404));
    }
    
    res.json(booking);
  } catch (err) {
    next(err);
  }
};

const cancelBooking = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    
    await bookingService.cancel(id, userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getBookings,
  getAvailableSlots,
  createBooking,
  updateBookingState,
  cancelBooking
};
