export default function errorMiddleware(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errorsList || undefined;

  // Invalid MongoDB ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = `Invalid task ID format: ${err.value}`;
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    message = errors.map((e) => e.message).join('. ');
  }

  // Malformed JSON request body
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload in request body';
  }

  // Mongoose duplicate key error (e.g., unique email)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field';
    message = `An account with that ${duplicateField} already exists.`;
  }

  // Request body exceeds configured size limit
  if (err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request payload exceeds the 500KB limit';
  }

  // Never expose raw internal details for unexpected 500 errors
  if (statusCode >= 500) {
    if (process.env.NODE_ENV !== 'test') {
      console.error(`[Error] ${req.method} ${req.originalUrl}:`, err);
    }
    message = 'An unexpected server error occurred. Please try again later.';
    errors = undefined;
  }

  const payload = {
    success: false,
    message,
  };

  if (errors && errors.length > 0) {
    payload.errors = errors;
  }

  res.status(statusCode).json(payload);
}
