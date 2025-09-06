const authenticateSession = (req, res, next) => {
    if (req.session.user) {
        next(); 
    } else {
        res.status(401).send({ message: 'Akses ditolak, silakan login ulang.' });
    }
};

module.exports = authenticateSession;