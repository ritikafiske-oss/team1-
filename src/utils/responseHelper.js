
exports.successResponse = (res, statusCode, message, data = null) => {
    const response = { success: true, message };

    if (data) response.data = data;

    return res.status(statusCode).json(response);
};

exports.errorResponse = (res, statusCode, error, details = null) => {
    const response = { success: false, error };

    if (details) response.details = details;

    return res.status(statusCode).json(response);
};
