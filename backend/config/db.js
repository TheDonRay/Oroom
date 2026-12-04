import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from './logger.js';

export async function connectDB() {
    mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
    mongoose.connection.on('reconnected', () => logger.info('MongoDB reconnected'));
    mongoose.connection.on('error', (err) => logger.error({ err }, 'MongoDB error'));

    await mongoose.connect(env.MONGO_URI, {
        dbName: env.MONGO_DB_NAME,
        serverSelectionTimeoutMS: 10000, // fail fast instead of hanging if Atlas is unreachable
    });

    const { host, name } = mongoose.connection;
    logger.info(`MongoDB connected: ${host}/${name}`);
}

export async function disconnectDB() {
    await mongoose.connection.close();
}
