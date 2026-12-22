
const errorHandler = (err, req, res, next) => {
    console.error(err.stack);

    const statusCode = err.statusCode || 500;

    return res.status(statusCode).json({
        success: false,
        error: err.name || 'Internal Server Error',
        details: err.message || 'Something went wrong'
    });
};

module.exports = { errorHandler };
