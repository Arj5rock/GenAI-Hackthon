// backend/server.js
try {
  require('dotenv').config();
  const express = require('express');
  const mongoose = require('mongoose'); // Fixed: Added missing import
  const cors = require('cors');
  const connectDB = require('./config/db');
  const authRoutes = require('./routes/auth');
  const adminRoutes = require('./routes/admin');
  const vulnerabilityRoutes = require('./routes/vulnerabilities');
  const toolsRoutes = require('./routes/tools');
  const { ipBlockerMiddleware, failedAttempts } = require('./middleware/ipBlocker');
  const path = require('path');
  const fs = require('fs');

  const app = express();

  // Serve uploaded files
  const uploadsPath = path.join(__dirname, 'uploads');
  fs.mkdirSync(uploadsPath, { recursive: true });
  app.use('/uploads', express.static(uploadsPath));

  // Connect to MongoDB
  connectDB();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Debug Logging Middleware
  app.use((req, res, next) => {
    console.log(`[REQUEST] ${req.method} ${req.url}`);
    next();
  });

  // Global Vulnerability State
  // Global Vulnerability State - Initial Default
  const defaultVulnerabilityStates = {
    Injection: false,
    BrokenAuthentication: false,
    SensitiveDataExposure: false,
    XMLExternalEntitiesXXE: false,
    BrokenAccessControl: false,
    SecurityMisconfiguration: false,
    CrossSiteScriptingXSS: false,
    InsecureDeserialization: false,
    UsingComponentswithKnownVulnerabilities: false,
    InsufficientLoggingMonitoring: false,
    ClientSideScripting: true,
  };

  global.vulnerabilityStates = { ...defaultVulnerabilityStates };

  // Initialize Config from DB
  const SystemConfig = require('./models/SystemConfig');
  const initializeSystemConfig = async () => {
    try {
      // Check if config exists
      let config = await SystemConfig.findOne();

      if (!config) {
        // Create default config
        console.log('Creating default System Config...');
        config = new SystemConfig({
          vulnerabilityStates: defaultVulnerabilityStates
        });
        await config.save();
      } else {
        // Load existing config into global state
        console.log('Loading System Config from DB...');
        if (config.vulnerabilityStates) {
          // Convert Mongoose Map to Object if needed, or iterate
          // Mongoose Maps in schemas can be tricky, let's treat it as a standard object for the global variable
          // If defined as Map in schema, config.vulnerabilityStates is a Map. 
          // We want global.vulnerabilityStates to be a plain object for easier consumption by synchronous routes.
          if (config.vulnerabilityStates instanceof Map) {
            config.vulnerabilityStates.forEach((value, key) => {
              global.vulnerabilityStates[key] = value;
            });
          } else {
            // Fallback if it was saved as mixed/object
            global.vulnerabilityStates = { ...global.vulnerabilityStates, ...config.vulnerabilityStates };
          }
        }
      }
      console.log('Global Vulnerability States Loaded:', global.vulnerabilityStates);
    } catch (err) {
      console.error('Failed to initialize System Config:', err);
    }
  };

  // Run initialization after DB connection is likely established (waiting a bit or calling explicit in connectDB would be better, but this works for simple setup)
  // Ideally, valid DB connection is prerequisite.
  // We'll call this after connectDB() but connection is async. 
  // Let's rely on mongoose buffering or checks.
  mongoose.connection.once('open', initializeSystemConfig);

  global.failedAttempts = failedAttempts;

  // Routes
  app.use('/api/auth', ipBlockerMiddleware, authRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/vulnerabilities', vulnerabilityRoutes);
  app.use('/api/tools', toolsRoutes);

  app.get('/', (req, res) => {
    res.send('DVWA Clone Backend API is running!');
  });

  // Error handling middleware
  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection:', reason);
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
  });

  const PORT = process.env.PORT || 5000;

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  // Keep the process alive
  server.keepAliveTimeout = 65000;

  // Prevent process from exiting
  if (process.stdin) {
    process.stdin.resume();
  }
} catch (err) {
  console.error('FATAL ERROR:', err);
}

