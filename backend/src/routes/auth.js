const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { registerValidation, loginValidation } = require('../middleware/authValidation');
const authenticateSession = require('../middleware/authenticateSession');

// Router untuk otentikasi
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.post('/logout', authController.logout);

router.get('/user', authController.getUser);

module.exports = router;