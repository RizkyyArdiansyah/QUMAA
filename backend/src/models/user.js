const db = require('../config/connectionDB');

const Auth = {
    /**
     * Menemukan pengguna berdasarkan alamat email.
     * @param {string} email - Alamat email pengguna.
     * @returns {Promise<Array>} - Mengembalikan promise dengan hasil query.
     */
    findByEmail: async (email) => {
        const query = 'SELECT * FROM users WHERE email = ?';
        try {
            const [rows] = await db.execute(query, [email]);
            return rows;
        } catch (error) {
            throw error;
        }
    },

    /**
     * Membuat pengguna baru di database.
     * @param {string} userId - UUID pengguna
     * @param {string} fullName - Nama lengkap pengguna
     * @param {string} email - Email pengguna
     * @param {string} hashedPassword - Password yang sudah di-hash
     * @returns {Promise<Object>} - Mengembalikan promise dengan hasil insert.
     */
    create: async (userId, fullName, email, hashedPassword) => {
        const query = 'INSERT INTO users (user_id, full_name, email, password) VALUES (?, ?, ?, ?)';
        try {
            const result = await db.execute(query, [userId, fullName, email, hashedPassword]);
            return result;
        } catch (error) {
            throw error;
        }
    }
};

module.exports = Auth;