const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    idleTimeout: 60000,
    maxIdle: 10
});

// Test connection
(async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Koneksi Database Berhasil!');
        connection.release();
    } catch (error) {
        console.error('Koneksi Database Error!', error);
    }
})();

module.exports = pool;