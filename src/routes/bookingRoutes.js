const express = require('express');
const router = express.Router();
const bookingsController = require('../controllers/bookingsController');
const { verifyToken, isUser, isAdmin } = require('../middlewares/authJwt');
const { validate, schemas } = require('../middlewares/validation');

router.get('/', verifyToken, isUser, bookingsController.getBookings);
router.get('/available', verifyToken, isUser, bookingsController.getAvailableSlots);
router.post('/', verifyToken, isUser, validate(schemas.createBooking), bookingsController.createBooking);
router.patch('/:id/state', verifyToken, isAdmin, validate(schemas.updateBookingState), bookingsController.updateBookingState);
router.delete('/:id', verifyToken, isUser, bookingsController.cancelBooking);

module.exports = router;
