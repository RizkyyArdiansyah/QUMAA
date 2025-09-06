const Auth = require('../models/user');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const logger = require('../logs/logger');

// controller register
const register = async (req, res) => {
    const { full_name, email, password } = req.body;
    logger.info(`[AUTH] Register attempt for email: ${email}`);

    try {
        // Check if email already exists
        const existingUsers = await Auth.findByEmail(email);

        if (existingUsers.length > 0) {
            logger.warn(`[AUTH] Registration failed: Email already registered: ${email}`);
            return res.status(409).send({ message: 'Email sudah terdaftar.' });
        }

        // Hash password and create user
        const hashedPassword = await bcrypt.hash(password, 10);
        const userId = uuidv4();

        await Auth.create(userId, full_name, email, hashedPassword);
        logger.info(`[AUTH] Registration success for user: ${email}`, { userId });
        res.status(201).send({ message: 'Registrasi berhasil.' });

    } catch (error) {
        logger.error(`[AUTH] Registration error for email ${email}: ${error.message}`);
        res.status(500).send({ message: 'Server error.' });
    }
};

// controller login
const login = async (req, res) => {
    const { email, password } = req.body;
    logger.info(`[AUTH] Login attempt for email: ${email}`);

    try {
        const users = await Auth.findByEmail(email);

        if (users.length === 0) {
            logger.warn(`[AUTH] Login failed: Email not found: ${email}`);
            return res.status(401).send({ message: 'Email atau password salah.' });
        }

        const user = users[0];
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            logger.warn(`[AUTH] Login failed: Invalid password for email ${email}`);
            return res.status(401).send({ message: 'Email atau password salah.' });
        }

        req.session.user = {
            user_id: user.user_id,
            email: user.email,
            full_name: user.full_name,
            role: user.role
        };

        logger.info(`[AUTH] Login success for user: ${email}`);
        res.status(200).send({
            message: 'Login berhasil!',
            user: {
                full_name: user.full_name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        logger.error(`[AUTH] Login error for email ${email}: ${error.message}`);
        res.status(500).send({ message: 'Server error.' });
    }
};

// controller logout
const logout = (req, res) => {
    const email = req.session.user ? req.session.user.email : 'unknown user';
    req.session.destroy(err => {
        if (err) {
            logger.error(`[AUTH] Session destruction error for user ${email}: ${err.message}`);
            return res.status(500).send({ message: 'Gagal logout.' });
        }
        res.clearCookie('connect.sid');
        logger.info(`[AUTH] User logged out successfully: ${email}`);
        res.status(200).send({ message: 'Logout berhasil.' });
    });
};

const getUser = (req, res) => {
    if (!req.session.user) {
        logger.info(`[AUTH] Unauthenticated user data requested.`);
        return res.status(200).json({
            authenticated: false,
            user: null,
            message: 'User not authenticated'
        });
    }

    const { full_name, email, role } = req.session.user;
    logger.info(`[AUTH] User data requested for: ${email}`);

    res.status(200).json({
        authenticated: true,
        full_name,
        email,
        role
    });
};

module.exports = {
    register,
    login,
    logout,
    getUser
};