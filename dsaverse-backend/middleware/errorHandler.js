// middleware/errorHandler.js
// Catches any error thrown in a route and sends a clean JSON response
// Add this as the LAST middleware in server.js
//
// Without this, Express would return HTML error pages which React can't parse

const errorHandler = (err, req, res, next) => {
  console.error(`❌ Error: ${err.message}`)

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Something went wrong on the server',
    // Only show stack trace in development — not in production
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  })
}

module.exports = errorHandler
