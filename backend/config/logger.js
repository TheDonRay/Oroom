import { pino } from 'pino';
import { env } from './env.js';

// One shared logger for the whole backend. Inside a request, prefer req.log
// (added by middlewares/requestLogger.js) so logs carry the request ID.
export const logger = pino({
    // debug and up in dev, info and up in prod; tests stay quiet
    level: env.NODE_ENV === 'test' ? 'silent' : env.isProduction ? 'info' : 'debug',

    // never write these values to logs (Clerk sends the session token in authorization)
    redact: {
        paths: ['req.headers.authorization', 'req.headers.cookie', 'res.headers["set-cookie"]'],
        censor: '[Redacted]',
    },

    // readable colored output locally; production keeps raw JSON.
    // pino-pretty is a devDependency, so it must only load outside production.
    transport: env.isProduction
        ? undefined
        : {
              target: 'pino-pretty',
              options: { colorize: true, translateTime: 'HH:MM:ss', ignore: 'pid,hostname' },
          },
});
