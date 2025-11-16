const jwt = require('jsonwebtoken');
const config = require('../config');
const { AppError } = require('./errorHandler');

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('No token provided', 401));
  }
  
  const token = authHeader.substring(7);
  
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = decoded;
    next();
  } catch (err) {
    return next(new AppError('Invalid or expired token', 401));
  }
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    return next(new AppError('Require Admin Role', 403));
  }
};

const isUser = (req, res, next) => {
  if (req.user && (req.user.role === 'USER' || req.user.role === 'ADMIN')) {
    next();
  } else {
    return next(new AppError('Require User Role', 403));
  }
};

module.exports = {
  verifyToken,
  isAdmin,
  isUser
};
