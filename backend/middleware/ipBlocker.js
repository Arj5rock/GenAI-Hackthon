// backend/middleware/ipBlocker.js
const rateLimit = require('express-rate-limit');
const sendEmail = require('../config/email'); // Import the email sender

// In-memory store for failed login attempts
const failedAttempts = new Map(); // Map<IP, { count: number, lastAttempt: Date }>
const blockedIPs = new Map(); // Map<IP, Date (until when blocked)>

const MAX_ATTEMPTS = 5; // Max failed attempts before blocking
const BLOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes
const EMAIL_ALERT_THRESHOLD = 3; // Send email after 3 failed attempts

/**
 * Middleware to track and block IP addresses based on failed login attempts.
 * This middleware should be applied to authentication routes (e.g., /api/auth/login).
 */
const ipBlockerMiddleware = async (req, res, next) => {
  try {
    const clientIp = req.ip || req.connection?.remoteAddress || req.socket?.remoteAddress || '::1';

    // Check if IP is currently blocked
    if (blockedIPs.has(clientIp)) {
      const blockUntil = blockedIPs.get(clientIp);
      if (blockUntil > new Date()) {
        return res.status(429).json({ message: `Too many login attempts from this IP. Please try again after ${Math.ceil((blockUntil - new Date()) / 1000 / 60)} minutes.` });
      } else {
        // Block duration expired, unblock IP
        blockedIPs.delete(clientIp);
        failedAttempts.delete(clientIp); // Reset attempts
      }
    }

    // Proceed with the request (e.g., to auth/login)
    next();
  } catch (err) {
    console.error('Error in IP blocker middleware:', err);
    next(); // Continue anyway to avoid blocking legitimate requests
  }
};

// Function to call after a failed login attempt
const recordFailedAttempt = async (req) => {
  try {
    const clientIp = req.ip || req.connection?.remoteAddress || req.socket?.remoteAddress || '::1';
    let attempts = failedAttempts.get(clientIp) || { count: 0, lastAttempt: new Date() };

    attempts.count++;
    attempts.lastAttempt = new Date();
    failedAttempts.set(clientIp, attempts);

    console.log(`Failed login attempt from ${clientIp}. Count: ${attempts.count}`);

    if (attempts.count >= MAX_ATTEMPTS) {
      const blockUntil = new Date(Date.now() + BLOCK_DURATION_MS);
      blockedIPs.set(clientIp, blockUntil);
      console.warn(`IP ${clientIp} blocked for ${BLOCK_DURATION_MS / 1000 / 60} minutes due to too many failed attempts.`);

      // Send email alert (with error handling)
      try {
        await sendEmail(
          process.env.EMAIL_USER, // Send alert to your own email
          'Security Alert: Brute-Force Attempt Detected!',
          `Multiple failed login attempts detected from IP: ${clientIp}. This IP has been temporarily blocked.`
        );
      } catch (emailError) {
        console.error('Email notification failed (continuing anyway):', emailError.message);
      }
    } else if (attempts.count === EMAIL_ALERT_THRESHOLD) {
      // Send email alert at threshold
      try {
        await sendEmail(
          process.env.EMAIL_USER, // Send alert to your own email
          'Security Alert: Multiple Failed Login Attempts',
          `IP ${clientIp} has made ${attempts.count} failed login attempts.`
        );
      } catch (emailError) {
        console.error('Email notification failed (continuing anyway):', emailError.message);
      }
    }
  } catch (err) {
    console.error('Error in recordFailedAttempt:', err.message);
  }
};

// Function to call after a successful login attempt
const resetAttempts = (req) => {
  try {
    const clientIp = req.ip || req.connection?.remoteAddress || req.socket?.remoteAddress || '::1';
    if (failedAttempts.has(clientIp)) {
      failedAttempts.delete(clientIp);
      console.log(`Login successful for ${clientIp}. Failed attempts reset.`);
    }
  } catch (err) {
    console.error('Error in resetAttempts:', err.message);
  }
};

module.exports = {
  ipBlockerMiddleware,
  recordFailedAttempt,
  resetAttempts,
  failedAttempts, // Export the failedAttempts Map
};
