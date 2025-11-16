const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');
const config = require('../config');
const db = require('../db');
const { hashPassword } = require('../utils/crypto');
const logger = require('../config/logger');

// Simulated SMS provider - replace with actual provider (Twilio, etc.)
const sendSms = async (phone, message) => {
  // TODO: Integrate with actual SMS provider
  logger.info(`[OTP SMS] To: ${phone}, Message: ${message}`);
  
  // Example Twilio integration:
  // const twilio = require('twilio');
  // const client = twilio(config.otp.accountSid, config.otp.authToken);
  // await client.messages.create({
  //   body: message,
  //   from: config.otp.phoneNumber,
  //   to: phone
  // });
  
  return true;
};

const generateOtpCode = () => {
  const length = config.otp.codeLength;
  return crypto.randomInt(Math.pow(10, length - 1), Math.pow(10, length)).toString();
};

const sendOtp = async (userId, phone) => {
  const code = generateOtpCode();
  const codeHash = await hashPassword(code);
  const expiresAt = new Date(Date.now() + config.otp.expiresInMinutes * 60 * 1000);
  
  // Delete any existing unused OTPs for this user
  await db.query(
    'DELETE FROM otps WHERE user_id = @userId AND used = 0',
    { userId }
  );
  
  // Insert new OTP
  const id = uuidv4();
  await db.query(
    `INSERT INTO otps (id, user_id, code_hash, expires_at, used)
     VALUES (@id, @userId, @codeHash, @expiresAt, 0)`,
    { id, userId, codeHash, expiresAt }
  );
  
  // Send SMS
  const message = `Tu código de verificación es: ${code}. Válido por ${config.otp.expiresInMinutes} minutos.`;
  await sendSms(phone, message);
  
  return true;
};

const verifyOtp = async (userId, code) => {
  const result = await db.query(
    `SELECT * FROM otps 
     WHERE user_id = @userId 
       AND used = 0 
       AND expires_at > GETDATE()
     ORDER BY created_at DESC`,
    { userId }
  );
  
  const otpRecord = result.recordset[0];
  if (!otpRecord) {
    return false;
  }
  
  // Verify code
  const bcrypt = require('bcryptjs');
  const isValid = await bcrypt.compare(code, otpRecord.code_hash);
  
  if (isValid) {
    // Mark as used
    await db.query(
      'UPDATE otps SET used = 1 WHERE id = @id',
      { id: otpRecord.id }
    );
  }
  
  return isValid;
};

const getExpirationMinutes = () => {
  return config.otp.expiresInMinutes;
};

module.exports = {
  sendOtp,
  verifyOtp,
  getExpirationMinutes
};
