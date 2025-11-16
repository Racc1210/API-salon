const { v4: uuidv4 } = require('uuid');
const axios = require('axios');
const db = require('../db');
const config = require('../config');
const cartService = require('./cartService');
const logger = require('../config/logger');
const { AppError } = require('../middlewares/errorHandler');

// Simulate Google Pay verification - replace with actual API call
const verifyGooglePayToken = async (paymentToken) => {
  // TODO: Implement actual Google Pay token verification
  logger.info('[Google Pay] Verifying payment token...');
  
  // Example structure:
  // const response = await axios.post('https://pay.google.com/verify', {
  //   token: paymentToken,
  //   merchantId: config.googlePay.merchantId,
  //   apiKey: config.googlePay.apiKey
  // });
  
  // For now, simulate successful verification
  return {
    success: true,
    transactionId: `GP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  };
};

const processGooglePay = async ({ userId, paymentToken, cartId, amount }) => {
  const pool = await db.getPool();
  const transaction = pool.transaction();
  
  try {
    await transaction.begin();
    
    // Verify Google Pay token
    const paymentVerification = await verifyGooglePayToken(paymentToken);
    
    if (!paymentVerification.success) {
      throw new AppError('Payment verification failed', 400);
    }
    
    // Get cart items
    const cart = await cartService.getByUserId(userId);
    if (!cart || cart.items.length === 0) {
      throw new AppError('Cart is empty', 400);
    }
    
    if (parseFloat(cart.subtotal) !== parseFloat(amount)) {
      throw new AppError('Amount mismatch', 400);
    }
    
    // Create invoice
    const invoiceId = uuidv4();
    await transaction.request()
      .input('id', db.sql.UniqueIdentifier, invoiceId)
      .input('userId', db.sql.UniqueIdentifier, userId)
      .input('amount', db.sql.Decimal(10, 2), amount)
      .input('currency', db.sql.VarChar, config.currency.default)
      .input('provider', db.sql.VarChar, 'GOOGLE_PAY')
      .input('providerTxId', db.sql.VarChar, paymentVerification.transactionId)
      .query(`INSERT INTO invoices (id, user_id, amount, currency, payment_provider, provider_tx_id, created_at)
              VALUES (@id, @userId, @amount, @currency, @provider, @providerTxId, GETDATE())`);
    
    // Create invoice items and update stock
    for (const item of cart.items) {
      const itemId = uuidv4();
      await transaction.request()
        .input('id', db.sql.UniqueIdentifier, itemId)
        .input('invoiceId', db.sql.UniqueIdentifier, invoiceId)
        .input('productId', db.sql.UniqueIdentifier, item.product_id)
        .input('quantity', db.sql.Int, item.quantity)
        .input('unitPrice', db.sql.Decimal(10, 2), item.price_at_addition)
        .query(`INSERT INTO invoice_items (id, invoice_id, product_id, quantity, unit_price)
                VALUES (@id, @invoiceId, @productId, @quantity, @unitPrice)`);
      
      // Update stock
      await transaction.request()
        .input('productId', db.sql.UniqueIdentifier, item.product_id)
        .input('quantity', db.sql.Int, item.quantity)
        .query('UPDATE products SET stock = stock - @quantity WHERE id = @productId');
    }
    
    // Clear cart
    await transaction.request()
      .input('cartId', db.sql.UniqueIdentifier, cart.id)
      .query('DELETE FROM cart_items WHERE cart_id = @cartId');
    
    await transaction.request()
      .input('cartId', db.sql.UniqueIdentifier, cart.id)
      .query('UPDATE carts SET subtotal = 0, updated_at = GETDATE() WHERE id = @cartId');
    
    await transaction.commit();
    
    return {
      invoiceId,
      status: 'PAID',
      providerTxId: paymentVerification.transactionId,
      amount,
      currency: config.currency.default
    };
    
  } catch (err) {
    await transaction.rollback();
    logger.error('Payment processing error:', err);
    throw err;
  }
};

const processLocalPayment = async ({ userId, cartId, amount, method }) => {
  // Similar to Google Pay but for local payment methods (cash, SINPE)
  const pool = await db.getPool();
  const transaction = pool.transaction();
  
  try {
    await transaction.begin();
    
    const cart = await cartService.getByUserId(userId);
    if (!cart || cart.items.length === 0) {
      throw new AppError('Cart is empty', 400);
    }
    
    const invoiceId = uuidv4();
    await transaction.request()
      .input('id', db.sql.UniqueIdentifier, invoiceId)
      .input('userId', db.sql.UniqueIdentifier, userId)
      .input('amount', db.sql.Decimal(10, 2), amount)
      .input('currency', db.sql.VarChar, config.currency.default)
      .input('provider', db.sql.VarChar, method || 'CASH')
      .query(`INSERT INTO invoices (id, user_id, amount, currency, payment_provider, created_at)
              VALUES (@id, @userId, @amount, @currency, @provider, GETDATE())`);
    
    for (const item of cart.items) {
      const itemId = uuidv4();
      await transaction.request()
        .input('id', db.sql.UniqueIdentifier, itemId)
        .input('invoiceId', db.sql.UniqueIdentifier, invoiceId)
        .input('productId', db.sql.UniqueIdentifier, item.product_id)
        .input('quantity', db.sql.Int, item.quantity)
        .input('unitPrice', db.sql.Decimal(10, 2), item.price_at_addition)
        .query(`INSERT INTO invoice_items (id, invoice_id, product_id, quantity, unit_price)
                VALUES (@id, @invoiceId, @productId, @quantity, @unitPrice)`);
    }
    
    await transaction.commit();
    
    return {
      invoiceId,
      status: 'PAID',
      amount,
      currency: config.currency.default
    };
    
  } catch (err) {
    await transaction.rollback();
    throw err;
  }
};

const getInvoices = async (userId, page = 1, per = 20) => {
  const offset = (page - 1) * per;
  
  let query = 'SELECT * FROM invoices';
  let countQuery = 'SELECT COUNT(*) as total FROM invoices';
  const params = { offset, per };
  
  if (userId) {
    query += ' WHERE user_id = @userId';
    countQuery += ' WHERE user_id = @userId';
    params.userId = userId;
  }
  
  query += ' ORDER BY created_at DESC OFFSET @offset ROWS FETCH NEXT @per ROWS ONLY';
  
  const [items, count] = await Promise.all([
    db.query(query, params),
    db.query(countQuery, params)
  ]);
  
  return {
    items: items.recordset,
    meta: {
      total: count.recordset[0].total,
      page,
      per,
      totalPages: Math.ceil(count.recordset[0].total / per)
    }
  };
};

const getInvoiceById = async (id, userId) => {
  let query = 'SELECT * FROM invoices WHERE id = @id';
  const params = { id };
  
  if (userId) {
    query += ' AND user_id = @userId';
    params.userId = userId;
  }
  
  const result = await db.query(query, params);
  const invoice = result.recordset[0];
  
  if (invoice) {
    const itemsResult = await db.query(
      `SELECT ii.*, p.name as product_name
       FROM invoice_items ii
       JOIN products p ON ii.product_id = p.id
       WHERE ii.invoice_id = @invoiceId`,
      { invoiceId: id }
    );
    
    invoice.items = itemsResult.recordset;
  }
  
  return invoice;
};

const getTotalSales = async () => {
  const result = await db.query('SELECT SUM(amount) as total FROM invoices');
  return result.recordset[0].total || 0;
};

const getSalesReport = async (from, to) => {
  const params = {};
  let query = 'SELECT DATE(created_at) as date, SUM(amount) as total, COUNT(*) as count FROM invoices';
  
  const conditions = [];
  if (from) {
    conditions.push('created_at >= @from');
    params.from = from;
  }
  if (to) {
    conditions.push('created_at <= @to');
    params.to = to;
  }
  
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  
  query += ' GROUP BY DATE(created_at) ORDER BY date DESC';
  
  const result = await db.query(query, params);
  return result.recordset;
};

module.exports = {
  processGooglePay,
  processLocalPayment,
  getInvoices,
  getInvoiceById,
  getTotalSales,
  getSalesReport
};
