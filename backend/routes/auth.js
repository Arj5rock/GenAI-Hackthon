// backend/routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { recordFailedAttempt, resetAttempts } = require('../middleware/ipBlocker'); // Import IP blocker functions

const router = express.Router();
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '..', 'uploads', 'avatars');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const filename = `${req.user ? req.user.id : 'anon'}-${Date.now()}${ext}`;
    cb(null, filename);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed'));
    }
  },
});

// @route   POST api/auth/register
// @desc    Register a new user
// @access  Public
router.post('/register', async (req, res) => {
  const { username, password } = req.body;

  try {
    let user = await User.findOne({ username });

    if (user) {
      return res.status(400).json({ message: 'User already exists' });
    }

    user = new User({
      username,
      password,
      role: 'user', // Default role
    });

    await user.save();

    const payload = {
      user: {
        id: user.id,
        role: user.role,
      },
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1h' },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    // Check if the admin user exists, if not, create it
    let user = await User.findOne({ username });

    if (!user) {
      // If no users exist and this is the first login attempt for 'admin', create default admin
      if (username === process.env.ADMIN_USERNAME && password === process.env.ADMIN_PASSWORD) {
        user = new User({
          username: process.env.ADMIN_USERNAME,
          password: process.env.ADMIN_PASSWORD,
          role: 'admin',
        });
        await user.save();
        console.log('Default admin user created.');
      } else {
        try {
          await recordFailedAttempt(req);
        } catch (err) {
          console.error('Error recording failed attempt:', err.message);
        }
        return res.status(400).json({ message: 'Invalid Credentials' });
      }
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      try {
        await recordFailedAttempt(req);
      } catch (err) {
        console.error('Error recording failed attempt:', err.message);
      }
      return res.status(400).json({ message: 'Invalid Credentials' });
    }

    // Reset failed attempts on successful login
    resetAttempts(req);

    const payload = {
      user: {
        id: user.id,
        role: user.role,
      },
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: '1h' }, // Token expires in 1 hour
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// ===== Profile routes =====

// @route   GET api/auth/profile
// @desc    Get current user's profile
// @access  Private
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password -__v');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/auth/profile
// @desc    Update profile (displayName and avatar)
// @access  Private
router.put('/profile', auth, upload.single('avatar'), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (req.body.displayName !== undefined) {
      user.displayName = req.body.displayName;
    }

    if (req.file) {
      // Save avatarUrl as a path the frontend can request
      user.avatarUrl = `/uploads/avatars/${req.file.filename}`;
    }

    await user.save();
    const updated = await User.findById(req.user.id).select('-password -__v');
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/auth/leaderboard
// @desc    Get leaderboard data sorted by score
// @access  Public
router.get('/leaderboard', async (req, res) => {
  try {
    const users = await User.find().select('username solvedLabs labsSolved avatarUrl'); // Select minimal fields

    const leaderboard = users.map(user => {
      const solvedCount = user.solvedLabs ? user.solvedLabs.length : 0;
      const score = solvedCount * 500; // 500 points per lab

      // Calculate Tier
      let tier = 'beginner';
      if (score >= 5000) tier = 'elite';
      else if (score >= 4000) tier = 'master';
      else if (score >= 3000) tier = 'expert';
      else if (score >= 2000) tier = 'advanced';
      else if (score >= 1000) tier = 'intermediate';

      // Mock random stats for now since we don't track them yet
      const winRate = solvedCount > 0 ? Math.floor(Math.random() * (98 - 70) + 70) : 0;
      const streak = solvedCount > 0 ? Math.floor(Math.random() * 10) : 0;

      return {
        id: user._id,
        username: user.username,
        solvedLabs: solvedCount,
        score: score,
        tier: tier,
        avatar: user.avatarUrl || '👤', // Use uploaded avatar or default emoji
        streak: streak,
        winRate: winRate,
        totalAttempts: solvedCount * Math.floor(Math.random() * 3 + 1), // Mock attempts
      };
    });

    // Sort by score descending
    leaderboard.sort((a, b) => b.score - a.score);

    res.json(leaderboard);
  } catch (err) {
    console.error('Error fetching leaderboard:', err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/auth/profile/solve
// @desc    Mark a lab as solved for the user
// @access  Private
router.post('/profile/solve', auth, async (req, res) => {
  try {
    const { labId, labName } = req.body;
    if (!labId && !labName) return res.status(400).json({ message: 'labId or labName required' });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const identifier = labId || labName;
    if (!user.solvedLabs.includes(identifier)) {
      user.solvedLabs.push(identifier);
      user.labsSolved = user.solvedLabs.length;
      await user.save();
    }

    res.json({ labsSolved: user.labsSolved, solvedLabs: user.solvedLabs });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
