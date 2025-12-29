// backend/routes/admin.js
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Import the User model
const SystemConfig = require('../models/SystemConfig'); // Import SystemConfig model

const router = express.Router();

// Middleware to verify JWT and check for admin role
const auth = (req, res, next) => {
  // Get token from header
  const token = req.header('x-auth-token');

  // Check if not token
  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  // Verify token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const authorizeAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Not an admin.' });
  }
};

// @route   GET api/admin/vulnerabilities
// @desc    Get current vulnerability states
// @access  Private (Admin)
router.get('/vulnerabilities', auth, authorizeAdmin, (req, res) => {
  res.json(global.vulnerabilityStates);
});

// @route   POST api/admin/toggle-vulnerability
// @desc    Toggle a specific vulnerability state
// @access  Private (Admin)
router.post('/toggle-vulnerability', auth, authorizeAdmin, async (req, res) => {
  const { vulnerability, enable } = req.body;

  // Use the vulnerability name directly (should be backend key)
  // Also normalize by removing spaces, dashes, parentheses for backward compatibility
  const normalizedVulnName = vulnerability.replace(/\s/g, '').replace(/-/g, '').replace(/[()]/g, '');

  // Mapping for common variations
  const nameMapping = {
    'CrossSiteScriptingXSS': 'CrossSiteScriptingXSS',
    'CrossSiteScripting(XSS)': 'CrossSiteScriptingXSS',
    'Cross-SiteScripting(XSS)': 'CrossSiteScriptingXSS',
    'SQLInjection': 'Injection',
    'Injection': 'Injection',
    'BrokenAuthentication': 'BrokenAuthentication',
    'BrokenAuthentication': 'BrokenAuthentication',
    'SensitiveDataExposure': 'SensitiveDataExposure',
    'XMLExternalEntitiesXXE': 'XMLExternalEntitiesXXE',
    'XMLExternalEntities(XXE)': 'XMLExternalEntitiesXXE',
    'BrokenAccessControl': 'BrokenAccessControl',
    'SecurityMisconfiguration': 'SecurityMisconfiguration',
    'InsecureDeserialization': 'InsecureDeserialization',
    'UsingComponentswithKnownVulnerabilities': 'UsingComponentswithKnownVulnerabilities',
    'InsufficientLoggingMonitoring': 'InsufficientLoggingMonitoring',
    'InsufficientLogging&Monitoring': 'InsufficientLoggingMonitoring',
    'ClientSideScripting': 'ClientSideScripting',
    'Client-SideScripting': 'ClientSideScripting',
  };

  const backendKey = nameMapping[normalizedVulnName] || normalizedVulnName;

  if (typeof global.vulnerabilityStates[backendKey] !== 'undefined') {
    global.vulnerabilityStates[backendKey] = enable;

    // Persist to DB
    try {
      const config = await SystemConfig.findOne();
      if (config) {
        config.vulnerabilityStates.set(backendKey, enable);
        config.lastUpdated = Date.now();
        await config.save();
        console.log(`[ADMIN ROUTE] Persisted ${backendKey} to DB.`);
      }
    } catch (dbErr) {
      console.error(`[ADMIN ROUTE] Failed to save config to DB:`, dbErr);
      // We continue even if DB save fails, reverting to memory-only for this session
    }

    console.log(`[ADMIN ROUTE] Successfully toggled ${backendKey} to ${enable}. New state: ${global.vulnerabilityStates[backendKey]}`);
    res.json({ message: `${vulnerability} ${enable ? 'enabled' : 'disabled'}`, state: global.vulnerabilityStates[backendKey] });
  } else {
    console.warn(`[ADMIN ROUTE] Vulnerability "${backendKey}" (from "${vulnerability}") not found in global.vulnerabilityStates.`);
    console.warn(`[ADMIN ROUTE] Available keys:`, Object.keys(global.vulnerabilityStates));
    res.status(404).json({ message: 'Vulnerability not found', available: Object.keys(global.vulnerabilityStates) });
  }
});

// @route   GET api/admin/login-attempts
// @desc    Get recent failed login attempts
// @access  Private (Admin)
router.get('/login-attempts', auth, authorizeAdmin, (req, res) => {
  // Access the failedAttempts map from global scope
  // Convert Map to a plain object for JSON response
  const attempts = {};
  for (let [ip, data] of global.failedAttempts.entries()) {
    attempts[ip] = data;
  }
  res.json(attempts);
});

// --- User Management Routes ---

// @route   GET api/admin/users
// @desc    Get all users
// @access  Private (Admin)
router.get('/users', auth, authorizeAdmin, async (req, res) => {
  try {
    // Fetch all users, but exclude their passwords for security
    const users = await User.find().select('-password');
    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error fetching users');
  }
});

// @route   POST api/admin/users
// @desc    Add a new user
// @access  Private (Admin)
router.post('/users', auth, authorizeAdmin, async (req, res) => {
  const { username, password, role } = req.body;

  try {
    // Check if user already exists
    let user = await User.findOne({ username });
    if (user) {
      return res.status(400).json({ message: 'User with that username already exists' });
    }

    // Create new user
    user = new User({
      username,
      password, // Password will be hashed by the pre-save hook in User model
      role: role || 'user', // Default to 'user' if role is not provided
      toolsEnabled: req.body.toolsEnabled === true || req.body.toolsEnabled === 'true' || false,
    });

    await user.save();

    // Return the new user (without password)
    const { password: _, ...newUser } = user.toObject(); // Exclude password from response
    res.status(201).json({ message: 'User created successfully', user: newUser });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error adding user');
  }
});

// @route   PUT api/admin/users/:id
// @desc    Update a user's role or username
// @access  Private (Admin)
router.put('/users/:id', auth, authorizeAdmin, async (req, res) => {
  const { username, role, password } = req.body; // Include password for potential update
  const { id } = req.params;

  try {
    let user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update username if provided and changed
    if (username && user.username !== username) {
      // Check if new username already exists
      const existingUser = await User.findOne({ username });
      if (existingUser && existingUser._id.toString() !== id) {
        return res.status(400).json({ message: 'Username already taken' });
      }
      user.username = username;
    }

    // Update role if provided
    if (role) {
      user.role = role;
    }

    // Update toolsEnabled if provided
    if (typeof req.body.toolsEnabled !== 'undefined') {
      user.toolsEnabled = req.body.toolsEnabled === true || req.body.toolsEnabled === 'true';
      console.log(`[ADMIN] Setting toolsEnabled for user ${user.username} to ${user.toolsEnabled}`);
    }

    // Update password if provided (requires hashing)
    if (password) {
      user.password = password; // The pre-save hook will re-hash this
    }

    await user.save(); // Save the updated user

    // Return the updated user (without password)
    const { password: _, ...updatedUser } = user.toObject();
    res.json({ message: 'User updated successfully', user: updatedUser });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error updating user');
  }
});

// @route   DELETE api/admin/users/:id
// @desc    Delete a user
// @access  Private (Admin)
router.delete('/users/:id', auth, authorizeAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Prevent admin from deleting themselves (optional but good practice)
    if (req.user.id === id) {
      return res.status(403).json({ message: 'Cannot delete your own admin account.' });
    }

    await user.deleteOne(); // Use deleteOne() on the document instance

    res.json({ message: 'User deleted successfully' });

  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error deleting user');
  }
});


module.exports = router;
