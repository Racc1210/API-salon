const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, isAdmin } = require('../middlewares/authJwt');

router.get('/dashboard', verifyToken, isAdmin, adminController.getDashboard);
router.get('/bookings/pending', verifyToken, isAdmin, adminController.getPendingBookings);
router.get('/reports/sales', verifyToken, isAdmin, adminController.getSalesReport);

module.exports = router;
