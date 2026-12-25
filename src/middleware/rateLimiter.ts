import rateLimit from 'express-rate-limit';

// Lightweight rate limiter for small clinic
// Per function instance protection (sufficient for 40 bookings/month)
export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // Reasonable limit per instance
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  // Use default key generator to avoid IPv6 issues
});

// Online booking protection: 10 attempts per IP per 30 minutes (per instance)
export const bookingRateLimiter = rateLimit({
  windowMs: 30 * 60 * 1000, // 30 minutes
  max: 10,
  message: {
    success: false,
    error:
      'Too many booking attempts. Please try again in 30 minutes or call +91 6033521499.',
    code: 'BOOKING_RATE_LIMITED',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Use default key generator to avoid IPv6 issues
});

// Payment route protection (most critical)
export const paymentRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Strict limit for payments (per instance)
  message: 'Too many payment requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
  // Use default key generator to avoid IPv6 issues
});
