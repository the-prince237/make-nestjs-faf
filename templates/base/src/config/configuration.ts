function Configuratiion (){
  return {
    port: parseInt(process.env.PORT, 10) || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',
    
    database: {
      url: process.env.DATABASE_URL,
      host: process.env.POSTGRES_HOST || process.env.MONGO_HOST || 'localhost',
      port: parseInt(process.env.POSTGRES_PORT || process.env.MONGO_PORT, 10) || 5432,
      username: process.env.POSTGRES_USER || 'postgres',
      password: process.env.POSTGRES_PASSWORD || 'password',
      name: process.env.POSTGRES_DB || process.env.MONGO_DB || 'app',
    },
  
    jwt: {
      secret: process.env.JWT_SECRET || 'your-secret-key',
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key',
      refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
    },
  
    swagger: {
      title: process.env.SWAGGER_TITLE || 'API Documentation',
      description: process.env.SWAGGER_DESCRIPTION || 'API Description',
      version: process.env.SWAGGER_VERSION || '1.0.0',
    },
  
    cors: {
      origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    },
  
    throttle: {
      ttl: parseInt(process.env.THROTTLE_TTL, 10) || 60,
      limit: parseInt(process.env.THROTTLE_LIMIT, 10) || 100,
    },
  }
};

export default Configuratiion;