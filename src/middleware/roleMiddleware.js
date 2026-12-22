
const { errorResponse } = require('../utils/responseHelper');

exports.authorizeSuperAdmin = (req, res, next) => {
    if (req.userRole !== 'superadmin') {
        return errorResponse(
            res,
            403,
            'Forbidden',
            'Only Super Admin can perform this action'
        );
    }

    next();
};
