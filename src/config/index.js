module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 3000,
  apiVersion: process.env.API_VERSION || 'v1',
  
  database: {
    server: process.env.DB_SERVER || 'localhost',
    port: parseInt(process.env.DB_PORT || '1433'),
    database: process.env.DB_NAME || 'salon_db',
    user: process.env.DB_USER || 'sa',
    password: process.env.DB_PASSWORD,
    options: {
      encrypt: process.env.DB_ENCRYPT === 'true',
      trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE === 'true',
      enableArithAbort: true,
      connectionTimeout: 30000,
      requestTimeout: 30000
    },
    pool: {
      max: 10,
      min: 0,
      idleTimeoutMillis: 30000
    }
  },
  
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  },
  
  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12')
  },
  
  otp: {
    provider: process.env.OTP_PROVIDER || 'twilio',
    accountSid: process.env.OTP_PROVIDER_ACCOUNT_SID,
    authToken: process.env.OTP_PROVIDER_AUTH_TOKEN,
    phoneNumber: process.env.OTP_PROVIDER_PHONE_NUMBER,
    expiresInMinutes: parseInt(process.env.OTP_EXPIRES_IN_MINUTES || '5'),
    codeLength: parseInt(process.env.OTP_CODE_LENGTH || '6')
  },
  
  googlePay: {
    merchantId: process.env.GOOGLE_PAY_MERCHANT_ID,
    environment: process.env.GOOGLE_PAY_ENVIRONMENT || 'TEST',
    apiKey: process.env.GOOGLE_PAY_API_KEY
  },
  
  cors: {
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(',') : '*'
  },
  
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
    loginMax: parseInt(process.env.RATE_LIMIT_LOGIN_MAX || '5')
  },
  
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    filePath: process.env.LOG_FILE_PATH || './logs/app.log'
  },
  
  currency: {
    default: process.env.DEFAULT_CURRENCY || 'CRC'
  }
};
