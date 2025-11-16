const express = require('express');
const router = express.Router();
const paymentsController = require('../controllers/paymentsController');
const { verifyToken, isUser } = require('../middlewares/authJwt');
const { validate, schemas } = require('../middlewares/validation');

router.post('/googlepay', verifyToken, isUser, validate(schemas.googlePayPayment), paymentsController.processGooglePayPayment);
router.post('/local', verifyToken, isUser, paymentsController.processLocalPayment);
router.get('/invoices', verifyToken, isUser, paymentsController.getInvoices);
router.get('/invoices/:id', verifyToken, isUser, paymentsController.getInvoiceById);

module.exports = router;
