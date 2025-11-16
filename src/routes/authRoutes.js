const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validate, schemas } = require('../middlewares/validation');
const { loginLimiter, otpLimiter } = require('../middlewares/rateLimiter');

router.post('/register', validate(schemas.register), authController.register);
router.post('/login', loginLimiter, validate(schemas.login), authController.login);
router.post('/otp/send', otpLimiter, validate(schemas.sendOtp), authController.sendOtp);
router.post('/otp/verify', validate(schemas.verifyOtp), authController.verifyOtp);

module.exports = router;
