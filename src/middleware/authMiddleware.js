
const { verifyToken } = require('../utils/jwt');
const { errorResponse } = require('../utils/responseHelper');

exports.authenticate = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];

        if (!token) {
            return errorResponse(res, 401, 'Unauthorized', 'No token provided');
        }

        const decoded = verifyToken(token);

        req.userId = decoded.id;
        req.userRole = decoded.role;

        next();

    } catch (error) {
        return errorResponse(
            res,
            401,
            'Unauthorized',
            'Invalid or expired token'
        );
    }
};
