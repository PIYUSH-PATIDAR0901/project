
const jwt = require('jsonwebtoken');

const authenticate = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'UNAUTHORIZED', message: 'No token' });
    }

    try {
        const decoded = jwt.verify(token, 'SECRET');
        req.user = decoded;
        next();
    } catch {
        return res.status(401).json({ error: 'INVALID_TOKEN', message: 'Invalid token' });
    }
};

const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ error: 'FORBIDDEN', message: 'Access denied' });
        }
        next();
    };
};

module.exports = {authenticate, authorize } 