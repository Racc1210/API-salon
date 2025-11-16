const paymentService = require('../services/paymentService');
const { AppError } = require('../middlewares/errorHandler');

const processGooglePayPayment = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { paymentToken, cartId, amount } = req.body;
    
    const result = await paymentService.processGooglePay({
      userId,
      paymentToken,
      cartId,
      amount
    });
    
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const processLocalPayment = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { cartId, amount, method } = req.body;
    
    const result = await paymentService.processLocalPayment({
      userId,
      cartId,
      amount,
      method
    });
    
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const getInvoices = async (req, res, next) => {
  try {
    const userId = req.user.role === 'ADMIN' ? null : req.user.id;
    const { page = 1, per = 20 } = req.query;
    
    const result = await paymentService.getInvoices(userId, parseInt(page), parseInt(per));
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const getInvoiceById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === 'ADMIN' ? null : req.user.id;
    
    const invoice = await paymentService.getInvoiceById(id, userId);
    if (!invoice) {
      return next(new AppError('Invoice not found', 404));
    }
    
    res.json(invoice);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  processGooglePayPayment,
  processLocalPayment,
  getInvoices,
  getInvoiceById
};
