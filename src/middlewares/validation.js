const Joi = require('joi');
const { AppError } = require('./errorHandler');

const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true
    });
    
    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));
      
      return next(new AppError(JSON.stringify(errors), 400));
    }
    
    req.body = value;
    next();
  };
};

// Common validation schemas
const schemas = {
  register: Joi.object({
    phone: Joi.string().pattern(/^\+\d{10,15}$/).required(),
    name: Joi.string().min(2).max(50).required(),
    lastName: Joi.string().min(2).max(50).required(),
    password: Joi.string().min(8).max(100).required()
  }),
  
  login: Joi.object({
    phone: Joi.string().pattern(/^\+\d{10,15}$/).required(),
    password: Joi.string().required()
  }),
  
  sendOtp: Joi.object({
    phone: Joi.string().pattern(/^\+\d{10,15}$/).required()
  }),
  
  verifyOtp: Joi.object({
    phone: Joi.string().pattern(/^\+\d{10,15}$/).required(),
    code: Joi.string().length(6).required()
  }),
  
  createProduct: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().max(500).optional(),
    price: Joi.number().positive().precision(2).required(),
    stock: Joi.number().integer().min(0).default(0),
    imageUrl: Joi.string().uri().optional()
  }),
  
  updateProduct: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    description: Joi.string().max(500).optional(),
    price: Joi.number().positive().precision(2).optional(),
    stock: Joi.number().integer().min(0).optional(),
    imageUrl: Joi.string().uri().optional()
  }),
  
  addToCart: Joi.object({
    productId: Joi.string().uuid().required(),
    quantity: Joi.number().integer().min(1).required()
  }),
  
  updateCartItem: Joi.object({
    quantity: Joi.number().integer().min(0).required()
  }),
  
  createBooking: Joi.object({
    treatmentId: Joi.string().uuid().required(),
    date: Joi.date().iso().min('now').required(),
    time: Joi.string().pattern(/^([01]\d|2[0-3]):([0-5]\d)$/).required(),
    note: Joi.string().max(500).optional()
  }),
  
  updateBookingState: Joi.object({
    state: Joi.string().valid('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED').required()
  }),
  
  googlePayPayment: Joi.object({
    paymentToken: Joi.string().required(),
    cartId: Joi.string().uuid().required(),
    amount: Joi.number().positive().precision(2).required()
  })
};

module.exports = {
  validate,
  schemas
};
