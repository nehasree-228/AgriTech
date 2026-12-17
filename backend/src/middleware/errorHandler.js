export function notFound(req, res, next) {
  const err = new Error(`Route not found: ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
}

export function errorHandler(err, req, res, _next) {
  let status = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);
  let message = err.message || 'Internal server error';

  if (err.name === 'CastError') {
    status = 400;
    message = `Invalid ${err.path || 'identifier'} format`;
  } else if (err.code === 11000) {
    status = 409;
    const dupField = Object.keys(err.keyPattern || {})[0] || 'value';
    message = `A record with this ${dupField} already exists`;
  }

  res.status(status).json({
    message,
    ...(process.env.NODE_ENV !== 'production' && status === 500 ? { stack: err.stack } : {}),
  });
}
