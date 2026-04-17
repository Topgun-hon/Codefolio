declare global {
  namespace NodeJS {
    interface ProcessEnv {
      MONGODB_URI?: string;
      JWT_SECRET?: string;
      JWT_EXPIRE?: string;
      PORT?: string;
      NODE_ENV?: string;
      CORS_ORIGIN?: string;
      MAX_FILE_SIZE?: string;
      OPENAI_API_KEY?: string;
    }
  }
}

export {};
