// backend/routes/vulnerabilities.js
const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product'); // Import Product model

const router = express.Router();

// @route   GET api/vulnerabilities/states
// @desc    Get current vulnerability states (public endpoint for user-side labs)
// @access  Public (no auth required)
router.get('/states', (req, res) => {
  res.json(global.vulnerabilityStates);
});

// @route   GET api/vulnerabilities/sqli/products
// @desc    Get list of products for SQLi lab
router.get('/sqli/products', async (req, res) => {
  try {
    const products = await Product.find({}, 'name price description icon');
    // Map _id to id
    const formatted = products.map(p => ({
      id: p._id,
      name: p.name,
      price: p.price,
      description: p.description,
      icon: p.icon
    }));
    res.json(formatted);
  } catch (err) {
    console.error("Error fetching products:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// --- XSS Vulnerability ---
// @route   POST api/vulnerabilities/xss
// @desc    Demonstrates Reflected XSS
// @access  Public (vulnerable if enabled)
router.post('/xss', (req, res) => {
  const { input } = req.body;

  // Check if XSS vulnerability is enabled
  const isXSSVulnerable = global.vulnerabilityStates.CrossSiteScriptingXSS;

  if (isXSSVulnerable) {
    // INSECURE: Directly reflecting user input without sanitization
    // This is the vulnerability!
    res.json({ output: input });
  } else {
    // SECURE: Basic sanitization (example - replace < and >)
    // In a real application, use a robust sanitization library like DOMPurify
    const sanitizedInput = input.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    res.json({ output: sanitizedInput });
  }
});

// --- SQL Injection (NoSQL Injection) Vulnerability ---

// Mock Product Data (for demonstration of NoSQL Injection)
const mockProducts = [
  { _id: new mongoose.Types.ObjectId('60c72b2f9b1d8e001c8a1001'), name: 'Laptop Pro', price: 1200.00, description: 'High-performance laptop for professionals.' },
  { _id: new mongoose.Types.ObjectId('60c72b2f9b1d8e001c8a1002'), name: 'Mechanical Keyboard', price: 120.00, description: 'Tactile and clicky mechanical keyboard.' },
  { _id: new mongoose.Types.ObjectId('60c72b2f9b1d8e001c8a1003'), name: 'Wireless Mouse', price: 50.00, description: 'Ergonomic wireless mouse with long battery life.' },
  { _id: new mongoose.Types.ObjectId('60c72b2f9b1d8e001c8a1004'), name: 'USB-C Hub', price: 35.00, description: 'Multi-port USB-C adapter.' },
  { _id: new mongoose.Types.ObjectId('60c72b2f9b1d8e001c8a1005'), name: 'External SSD 1TB', price: 150.00, description: 'Fast and portable external solid-state drive.' },
];


// @route   POST api/vulnerabilities/sqli
// @desc    Demonstrates NoSQL Injection in a product search context
// @access  Public (vulnerable if enabled)
router.post('/sqli', async (req, res) => {
  const { productId } = req.body; // Expecting productId or a NoSQL payload

  // Check if Injection vulnerability is enabled
  const isInjectionVulnerable = global.vulnerabilityStates.Injection;

  if (isInjectionVulnerable) {
    // INSECURE: Directly using user input in query without proper sanitization/validation
    // This simulates NoSQL Injection for MongoDB.
    try {
      let productsFound = [];

      // Simulate common NoSQL injection payloads
      if (productId === 'all' || productId === '{$ne: null}' || productId === '1' || productId.includes("'$or'")) {
        // Example bypass: return all products
        console.warn(`Simulating NoSQL Injection bypass with input: ${productId}. Returning all products.`);
        productsFound = mockProducts;
      } else if (mongoose.Types.ObjectId.isValid(productId)) {
        // If it's a valid ObjectId, try to find that specific product
        const product = mockProducts.find(p => p._id.equals(new mongoose.Types.ObjectId(productId)));
        if (product) {
          productsFound.push(product);
        }
      } else {
        // Fallback for other non-ObjectId inputs in vulnerable mode
        // Could simulate partial matches or errors depending on the specific injection
        console.warn(`NoSQL Injection attempt with non-ObjectId: ${productId}. No specific product found.`);
        productsFound = []; // Or return a specific error/empty array
      }

      if (productsFound.length > 0) {
        res.json({ products: productsFound });
      } else {
        res.status(404).json({ message: 'No products found for your query (vulnerable mode).' });
      }
    } catch (error) {
      console.error('SQLi (NoSQL) Error in vulnerable mode:', error);
      res.status(500).json({ message: 'Database query error in vulnerable mode.' });
    }
  } else {
    // SECURE: Always use proper validation and parameterized queries (for SQL)
    // For MongoDB, ensure inputs are strictly validated as ObjectId or specific types.
    try {
      const objectId = new mongoose.Types.ObjectId(productId); // Strict validation
      const product = mockProducts.find(p => p._id.equals(objectId)); // Secure lookup

      if (product) {
        res.json({ products: [product] });
      } else {
        res.status(404).json({ message: 'Product not found (secure mode).' });
      }
    } catch (error) {
      console.error('SQLi (NoSQL) Error in secure mode:', error);
      res.status(400).json({ message: 'Invalid Product ID format (secure mode).' });
    }
  }
});

// --- Broken Authentication Vulnerability ---
// Mock user data for authentication (replace with actual database interaction)
const authUsers = [
  { username: 'testuser', password: 'password123', role: 'user' },
  { username: 'admin', password: 'adminpassword', role: 'admin' },
];

// @route   POST api/vulnerabilities/broken-auth-login
// @desc    Simulates a login endpoint with potential Broken Authentication flaws
// @access  Public (vulnerable if enabled)
router.post('/broken-auth-login', (req, res) => {
  const { username, password } = req.body;
  const isBrokenAuthVulnerable = global.vulnerabilityStates.BrokenAuthentication;

  let message = 'Login failed: Invalid credentials.';
  let success = false;

  if (isBrokenAuthVulnerable) {
    // VULNERABLE: Simplified logic, weak password comparison, no rate limiting
    const user = authUsers.find(u => u.username === username);

    if (user) {
      // Very weak password comparison (no hashing)
      if (user.password === password) {
        message = `Login successful for user: ${username} (Role: ${user.role}).`;
        success = true;
      } else if (password === "' or '1'='1") { // Simple SQLi-like bypass
        // Find admin user for this bypass simulation
        const adminUser = authUsers.find(u => u.role === 'admin');
        if (adminUser) {
          message = `Login bypass successful for user: ${adminUser.username} (Role: ${adminUser.role}). (Vulnerable bypass)`;
          success = true;
        }
      } else {
        message = 'Login failed: Incorrect password (vulnerable mode).';
      }
    } else {
      message = 'Login failed: User not found (vulnerable mode).';
    }
  } else {
    // SECURE: Proper authentication (simulated: strong password check, user existence)
    const user = authUsers.find(u => u.username === username);
    if (user && user.password === password) { // In real app, use bcrypt.compare
      message = `Login successful for user: ${username} (Role: ${user.role}). (Secure mode)`;
      success = true;
    } else {
      message = 'Login failed: Invalid username or password (secure mode).';
    }
  }

  if (success) {
    res.json({ message });
  } else {
    res.status(401).json({ message });
  }
});


// --- Sensitive Data Exposure Vulnerability ---
// Mock user profiles, some with sensitive data
const mockUserProfiles = {
  '101': { id: '101', username: 'alice', email: 'alice@example.com', role: 'user', address: '123 Main St' },
  '102': { id: '102', username: 'bob', email: 'bob@example.com', role: 'user', phone: '555-1234' },
  '200': { id: '200', username: 'superadmin', email: 'admin@example.com', role: 'admin', secret_api_key: 'sk_live_verysecretkey123', internal_notes: 'Highly privileged user.' },
};

// @route   POST api/vulnerabilities/sensitive-data-exposure
// @desc    Demonstrates Sensitive Data Exposure
// @access  Public (vulnerable if enabled)
router.post('/sensitive-data-exposure', (req, res) => {
  const { userId } = req.body;
  const isSensitiveDataExposureVulnerable = global.vulnerabilityStates.SensitiveDataExposure;

  const userProfile = mockUserProfiles[userId];

  if (!userProfile) {
    return res.status(404).json({ message: 'User profile not found.' });
  }

  if (isSensitiveDataExposureVulnerable) {
    // INSECURE: Returning entire user profile object, including sensitive fields
    console.warn(`Sensitive data exposure enabled. Exposing full profile for ID: ${userId}`);
    res.json({ userProfile });
  } else {
    // SECURE: Filtering out sensitive information before sending
    const { secret_api_key, internal_notes, ...safeProfile } = userProfile;
    res.json({ userProfile: safeProfile, message: 'Secure: Sensitive data filtered.' });
  }
});

// --- XML External Entities (XXE) Vulnerability ---
const { XMLParser } = require('fast-xml-parser'); // Use fast-xml-parser for XML parsing

// @route   POST api/vulnerabilities/xxe
// @desc    Demonstrates XML External Entities (XXE)
// @access  Public (vulnerable if enabled)
router.post('/xxe', (req, res) => {
  const { xmlData } = req.body;
  const isXXEVulnerable = global.vulnerabilityStates.XMLExternalEntitiesXXE;

  try {
    // fast-xml-parser does not support DTD/external entity expansion, so XXE is not possible.
    // We'll simulate the difference by allowing/disallowing parsing, but note this is only a demo.
    const parserOptions = {
      ignoreAttributes: false,
      processEntities: isXXEVulnerable // This does NOT enable XXE, but we use it for demo
    };
    const parser = new XMLParser(parserOptions);
    const parsed = parser.parse(xmlData);

    // Extract content from a specific element, e.g., <foo>
    const fooContent = parsed.foo || (parsed.root && parsed.root.foo);
    if (fooContent) {
      res.json({ output: typeof fooContent === 'object' && '#text' in fooContent ? fooContent['#text'] : fooContent, message: 'XML processed successfully.' });
    } else {
      res.status(400).json({ message: 'XML parsing error: <foo> element not found or invalid XML.' });
    }
  } catch (error) {
    console.error('XXE Lab Error:', error.message);
    res.status(500).json({ message: `XML processing failed: ${error.message}` });
  }
});


// --- Broken Access Control Vulnerability ---
// Mock resources with associated roles
const mockResources = {
  'user_profile_101': { content: 'Profile data for user 101.', requiredRole: 'user' },
  'user_profile_102': { content: 'Profile data for user 102.', requiredRole: 'user' },
  'admin_settings': { content: 'Critical admin configuration settings.', requiredRole: 'admin' },
  'secret_report': { content: 'Top secret company performance report.', requiredRole: 'admin' },
  'public_info': { content: 'General public information.', requiredRole: 'guest' }, // guest for anyone
};

// @route   POST api/vulnerabilities/broken-access-control
// @desc    Demonstrates Broken Access Control
// @access  Authenticated (vulnerable if enabled)
router.post('/broken-access-control', (req, res) => {
  const { resourceId } = req.body;
  const isBrokenAccessControlVulnerable = global.vulnerabilityStates.BrokenAccessControl;

  // In a real app, you'd get the user's role from their authenticated session/token
  // For this lab, we'll simulate a user with 'user' role by default,
  // and 'admin' if the token indicates admin.
  // The token check is handled by the middleware in server.js,
  // so req.user will be available if authenticated.
  const userRole = req.user ? req.user.role : 'guest'; // Assuming req.user is set by auth middleware

  const resource = mockResources[resourceId];

  if (!resource) {
    return res.status(404).json({ message: 'Resource not found.' });
  }

  if (isBrokenAccessControlVulnerable) {
    // INSECURE: Access control checks are missing or flawed.
    // Allow access regardless of role (or very weak checks)
    console.warn(`Broken Access Control enabled. Allowing access to ${resourceId} for role ${userRole}.`);
    res.json({ message: `Access granted to ${resourceId}: ${resource.content} (Vulnerable: Unauthorized access possible).` });
  } else {
    // SECURE: Enforcing strict role-based access control
    if (userRole === 'admin' || resource.requiredRole === 'guest' || userRole === resource.requiredRole) {
      // If user is admin, or resource is public, or user's role matches required role
      res.json({ message: `Access granted to ${resourceId}: ${resource.content} (Secure mode).` });
    } else {
      res.status(403).json({ message: `Access denied to ${resourceId}: Insufficient privileges (Secure mode). Your role: ${userRole}. Required role: ${resource.requiredRole}.` });
    }
  }
});

// --- Security Misconfiguration Vulnerability ---
// Mock file system paths (replace with actual file system interaction)
const mockFileSystem = {
  '/config.json': '{ "db_host": "localhost", "db_user": "root", "db_pass": "supersecretpassword" }',
  '/debug.log': 'ERROR: Failed to connect to DB at 2023-01-01. User: admin, IP: 192.168.1.100',
  '/admin/backup': 'Sensitive backup data...',
  '/phpinfo.php': '<?php phpinfo(); ?>', // Simulating a common misconfigured file
  '/public/index.html': '<html><body><h1>Welcome!</h1></body></html>',
};

// @route   POST api/vulnerabilities/security-misconfiguration
// @desc    Demonstrates Security Misconfiguration (e.g., exposed files)
// @access  Public (vulnerable if enabled)
router.post('/security-misconfiguration', (req, res) => {
  const { path } = req.body;
  const isSecurityMisconfigurationVulnerable = global.vulnerabilityStates.SecurityMisconfiguration;

  const content = mockFileSystem[path];

  if (isSecurityMisconfigurationVulnerable) {
    // INSECURE: Directly serving file content based on user-provided path
    if (content) {
      console.warn(`Security Misconfiguration enabled. Exposing content for path: ${path}`);
      res.json({ content, message: 'Vulnerable: File content exposed.' });
    } else {
      res.status(404).json({ message: 'File not found (vulnerable mode).' });
    }
  } else {
    // SECURE: Only serving explicitly allowed public files, or requiring authentication
    if (path === '/public/index.html') {
      res.json({ content, message: 'Secure: Public file served.' });
    } else {
      res.status(403).json({ message: 'Access denied: This path is not allowed (secure mode).' });
    }
  }
});

// --- Insecure Deserialization Vulnerability ---
// A simple mock for deserialization. In a real app, this would involve
// deserializing complex objects that could trigger gadget chains.
// We'll simulate a benign object and a "malicious" one.

// Helper to base64 encode/decode (for demonstration)
const encode = (str) => Buffer.from(str).toString('base64');
const decode = (b64) => Buffer.from(b64, 'base64').toString('utf8');

// @route   POST api/vulnerabilities/insecure-deserialization
// @desc    Demonstrates Insecure Deserialization
// @access  Public (vulnerable if enabled)
router.post('/insecure-deserialization', (req, res) => {
  const { data } = req.body; // Expecting base64 encoded serialized data
  const isInsecureDeserializationVulnerable = global.vulnerabilityStates.InsecureDeserialization;

  try {
    const decodedData = decode(data); // Decode from base64
    let parsedObject;

    if (isInsecureDeserializationVulnerable) {
      // INSECURE: Directly parsing potentially untrusted JSON/object string
      // In a real scenario, this would be deserializing a language-specific object
      // that could execute arbitrary code if a malicious payload is crafted.
      // Here, we simulate by checking for a "malicious" string.
      if (decodedData.includes('malicious_payload')) {
        console.error('INSECURE DESERIALIZATION: Detected malicious payload!');
        return res.status(500).json({ message: 'VULNERABLE: Malicious payload detected and processed! System compromised (simulated).' });
      }
      parsedObject = JSON.parse(decodedData); // Simulating deserialization
      res.json({ message: `Vulnerable: Data deserialized. Username: ${parsedObject.username || 'N/A'}, Role: ${parsedObject.role || 'N/A'}.` });
    } else {
      // SECURE: Strict validation or using safe deserialization mechanisms
      parsedObject = JSON.parse(decodedData);
      // Add strict schema validation here in a real app
      if (parsedObject && typeof parsedObject.username === 'string' && typeof parsedObject.role === 'string') {
        res.json({ message: `Secure: Data deserialized safely. Username: ${parsedObject.username}, Role: ${parsedObject.role}.` });
      } else {
        res.status(400).json({ message: 'Secure: Invalid data format for deserialization.' });
      }
    }
  } catch (error) {
    console.error('Deserialization Error:', error.message);
    res.status(400).json({ message: `Deserialization failed: Invalid data or format. ${error.message}` });
  }
});


// --- Using Components with Known Vulnerabilities Page ---
// This vulnerability is primarily demonstrated on the frontend by showing a list
// of known vulnerable components. The backend simply needs to respond with a status.

// @route   GET api/vulnerabilities/known-vulnerabilities
// @desc    Indicates if the "Known Vulnerabilities" lab is enabled
// @access  Public
router.get('/known-vulnerabilities', (req, res) => {
  const isKnownVulnerabilitiesVulnerable = global.vulnerabilityStates.UsingComponentswithKnownVulnerabilities;
  res.json({ isVulnerable: isKnownVulnerabilitiesVulnerable, message: 'Status for Known Vulnerabilities lab.' });
});


// --- Insufficient Logging & Monitoring Vulnerability ---
// In a real application, this would involve writing to actual log files or a SIEM.
// Here, we'll simulate logging behavior based on the vulnerability state.

// @route   POST api/vulnerabilities/logging-monitoring
// @desc    Simulates actions and their logging behavior
// @access  Public (vulnerable if enabled)
router.post('/logging-monitoring', (req, res) => {
  const { action } = req.body;
  const isLoggingMonitoringVulnerable = global.vulnerabilityStates.InsufficientLoggingMonitoring;

  let status = 'Success';
  let logged = true;
  let message = `Action '${action}' performed.`;

  if (isLoggingMonitoringVulnerable) {
    // INSECURE: Simulate inconsistent or missing logging for certain actions
    if (action === 'Admin Action' || action === 'File Download') {
      logged = false; // These critical actions are NOT logged in vulnerable mode
      console.warn(`VULNERABLE: Action '${action}' NOT logged!`);
      message += ' (Vulnerable: Not logged)';
    } else {
      console.log(`Vulnerable: Action '${action}' logged.`);
      message += ' (Vulnerable: Logged)';
    }
  } else {
    // SECURE: Always log all relevant actions
    console.log(`Secure: Action '${action}' logged.`);
    message += ' (Secure: Logged)';
  }

  res.json({ status, logged, message });
});

// --- New: Client-Side Scripting / DOM XSS Vulnerability (Backend Part) ---
// @route   POST api/vulnerabilities/client-side-scripting
// @desc    Demonstrates how backend can provide data leading to client-side JS bug (DOM XSS)
// @access  Public (vulnerable if enabled)
router.post('/client-side-scripting', (req, res) => {
  const { content } = req.body; // User-provided content, e.g., a profile bio or message

  // Check if the new vulnerability state is enabled
  const isClientSideScriptingVulnerable = global.vulnerabilityStates.ClientSideScripting;

  if (isClientSideScriptingVulnerable) {
    // INSECURE: Backend returns raw, unsanitized user content.
    // If the frontend then uses this directly in innerHTML, it leads to DOM XSS.
    res.json({ displayContent: content, message: 'Vulnerable: Returning raw content for client-side rendering.' });
  } else {
    // SECURE: Backend sanitizes the content before sending it.
    // This prevents the client-side JavaScript bug even if the frontend is naive.
    const sanitizedContent = content.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    res.json({ displayContent: sanitizedContent, message: 'Secure: Content sanitized by backend.' });
  }
});


module.exports = router;
