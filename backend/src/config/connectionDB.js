const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: parseInt(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    idleTimeout: 60000,
    maxIdle: 5,
    acquireTimeout: 60000,
    timeout: 60000,
    ssl: process.env.NODE_ENV === 'production' ? {
        rejectUnauthorized: false
    } : false
});

if (process.env.NODE_ENV !== 'production') {
    (async () => {
        try {
            const connection = await pool.getConnection();
            console.log('Koneksi Database Berhasil!');
            connection.release();
        } catch (error) {
            console.error('Koneksi Database Error!', error);
        }
    })();
}

module.exports = pool;