const userService = require('../services/userService');
const otpService = require('../services/otpService');
const { hashPassword, comparePassword } = require('../utils/crypto');
const { signToken, signRefreshToken } = require('../utils/jwt');
const { AppError } = require('../middlewares/errorHandler');

const register = async (req, res, next) => {
  try {
    const { phone, name, lastName, password } = req.body;
    
    // Check if user exists
    const existingUser = await userService.findByPhone(phone);
    if (existingUser) {
      return next(new AppError('User already exists', 400));
    }
    
    // Hash password
    const passwordHash = await hashPassword(password);
    
    // Create user
    const user = await userService.create({
      phone,
      name,
      lastName,
      passwordHash,
      role: 'USER'
    });
    
    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        lastName: user.lastName,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { phone, password } = req.body;
    
    // Find user
    const user = await userService.findByPhone(phone);
    if (!user) {
      return next(new AppError('Invalid credentials', 401));
    }
    
    // Verify password
    const isValidPassword = await comparePassword(password, user.passwordHash);
    if (!isValidPassword) {
      return next(new AppError('Invalid credentials', 401));
    }
    
    // Generate tokens
    const payload = {
      id: user.id,
      phone: user.phone,
      role: user.role
    };
    
    const accessToken = signToken(payload);
    const refreshToken = signRefreshToken(payload);
    
    res.json({
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        phone: user.phone,
        name: user.name,
        lastName: user.lastName,
        role: user.role
      }
    });
  } catch (err) {
    next(err);
  }
};

const sendOtp = async (req, res, next) => {
  try {
    const { phone } = req.body;
    
    // Find user
    const user = await userService.findByPhone(phone);
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    
    // Generate and send OTP
    await otpService.sendOtp(user.id, phone);
    
    res.json({
      message: 'OTP sent successfully',
      expiresIn: `${otpService.getExpirationMinutes()} minutes`
    });
  } catch (err) {
    next(err);
  }
};

const verifyOtp = async (req, res, next) => {
  try {
    const { phone, code } = req.body;
    
    // Find user
    const user = await userService.findByPhone(phone);
    if (!user) {
      return next(new AppError('User not found', 404));
    }
    
    // Verify OTP
    const isValid = await otpService.verifyOtp(user.id, code);
    if (!isValid) {
      return next(new AppError('Invalid or expired OTP', 400));
    }
    
    res.json({
      message: 'OTP verified successfully'
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register,
  login,
  sendOtp,
  verifyOtp
};
