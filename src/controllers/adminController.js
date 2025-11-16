const bookingService = require('../services/bookingService');
const userService = require('../services/userService');
const productService = require('../services/productService');
const paymentService = require('../services/paymentService');

const getDashboard = async (req, res, next) => {
  try {
    const stats = {
      totalUsers: await userService.count(),
      totalProducts: await productService.count(),
      pendingBookings: await bookingService.countByState('PENDING'),
      totalSales: await paymentService.getTotalSales()
    };
    
    res.json(stats);
  } catch (err) {
    next(err);
  }
};

const getPendingBookings = async (req, res, next) => {
  try {
    const { page = 1, per = 20 } = req.query;
    const result = await bookingService.getAll(null, 'PENDING', parseInt(page), parseInt(per));
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const getSalesReport = async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const report = await paymentService.getSalesReport(from, to);
    res.json(report);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboard,
  getPendingBookings,
  getSalesReport
};
