export const envConfig = {
  mongodbUri: process.env.MONGODB_URI || "mongodb://localhost:27017/korvex",
  jwtSecret: process.env.JWT_SECRET || "your_jwt_secret_key_here",
  jwtExpire: process.env.JWT_EXPIRE || "7d",
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  maxFileSize: parseInt(process.env.MAX_FILE_SIZE || "10485760"),
  openaiApiKey: process.env.OPENAI_API_KEY,
};
