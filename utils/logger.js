const winston = require('winston');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp({format: 'YYYY-MM-DD HH:mm:ss'}),
        winston.format.json()
    ),
    transports: [
        // cosole output
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )    
        }),
        // file output for all logs
        new winston.transports.File({
                filename: 'app.log', level: 'info'
        }),

        new winston.transports.File({
                filename: 'error.log', level: 'error'
        })
    ]
})

// middleware

const requestLogger = (req, res, next) => {
  logger.info(`${req.method} ${req.url} - IP: ${req.ip}`);
  next();
};

module.exports = { logger, requestLogger };