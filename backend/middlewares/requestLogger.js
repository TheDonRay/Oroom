import { randomUUID } from 'node:crypto';
import { pinoHttp } from 'pino-http';
import { logger } from '../config/logger.js';

// Logs one line per finished request and gives every handler req.log,
// a child logger tagged with that request's ID.
export const requestLogger = pinoHttp({
    logger,

    // reuse an incoming x-request-id if it looks sane, otherwise make a new one,
    // and send it back so the frontend and the logs can be matched up
    genReqId: (req, res) => {
        const incoming = req.headers['x-request-id'];
        const id = typeof incoming === 'string' && incoming.length <= 128 ? incoming : randomUUID();
        res.setHeader('x-request-id', id);
        return id;
    },

    // pick the log level from the response status
    customLogLevel: (req, res, err) => {
        if (err || res.statusCode >= 500) return 'error';
        if (res.statusCode >= 400) return 'warn';
        return 'info';
    },

    // keep request logs short: just what's needed to find and follow a request
    serializers: {
        req: (req) => ({ id: req.id, method: req.method, url: req.url }),
        res: (res) => ({ statusCode: res.statusCode }),
    },

    // don't log health checks (hosting platforms send these constantly)
    autoLogging: { ignore: (req) => req.url === '/health' },
});
