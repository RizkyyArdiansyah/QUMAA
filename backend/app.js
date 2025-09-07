require('dotenv').config();
const cors = require('cors');
const express = require('express');
const path = require('path');
const app = express();
const db = require('./src/config/connectionDB');
const authRoutes = require('./src/routes/auth');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const logger = require('./src/logs/logger');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors({
    origin: process.env.NODE_ENV === 'production'
        ? ['http://localhost:5173', 'http://127.0.0.1:5173']
        : 'http://localhost:5173',
    credentials: true
}));
app.use(morgan('tiny', {
    stream: {
        write: (message) => logger.info(message.trim())
    }
}));
app.use(cookieParser());

// Konfigurasi session store
const sessionStore = new MySQLStore({}, db);

// Konfigurasi session
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production', 
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 6 * 60 * 60 * 1000
    }
}));

// Routes
app.use('/api/auth', authRoutes);

app.get('/', (req, res) => {
    res.send('Server Online!');
});

app.use((err, req, res, next) => {
    logger.error(`Server Error: ${err.message}`, { stack: err.stack, path: req.path });
    res.status(500).send('Server Error!');
});

app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});