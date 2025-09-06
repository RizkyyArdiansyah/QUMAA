const { check, validationResult } = require('express-validator');

// Validasi untuk register
const registerValidation = [
    check('full_name', 'Nama lengkap wajib diisi').not().isEmpty(),
    check('email', 'Email tidak valid').isEmail(),
    check('password', 'Password harus minimal 6 karakter').isLength({ min: 6 }),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    },
];

// Validasi untuk login
const loginValidation = [
    check('email', 'Email tidak valid').isEmail(),
    check('password', 'Password tidak boleh kosong').not().isEmpty(),
    (req, res, next) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }
        next();
    },
];

module.exports = {
    registerValidation,
    loginValidation
};