const winston = require('winston');
const path = require('path');

const logger = winston.createLogger({
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.errors({ stack: true }),
        winston.format.simple()
    ),
    transports: [
        new winston.transports.Console(),
        new winston.transports.File({
            filename: path.join(__dirname, 'combined.log'),
            level: 'info'
        }),
        new winston.transports.File({
            filename: path.join(__dirname, 'errors.log'),
            level: 'error'
        })
    ]
});

module.exports = logger;