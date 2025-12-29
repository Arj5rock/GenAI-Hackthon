require('dotenv').config();
console.log('1. dotenv');

const express = require('express');
console.log('2. express');

const cors = require('cors');
console.log('3. cors');

const connectDB = require('./config/db');
console.log('4. connectDB');

const authRoutes = require('./routes/auth');
console.log('5. auth');

const adminRoutes = require('./routes/admin');
console.log('6. admin');

const vulnerabilityRoutes = require('./routes/vulnerabilities');
console.log('7. vuln');

const { ipBlockerMiddleware, failedAttempts } = require('./middleware/ipBlocker');
console.log('8. ipBlocker');

const path = require('path');
const fs = require('fs');
console.log('9. path/fs');

const app = express();
console.log('10. app created');

const uploadsPath = path.join(__dirname, 'uploads');
fs.mkdirSync(uploadsPath, { recursive: true });
app.use('/uploads', express.static(uploadsPath));
console.log('11. uploads configured');

connectDB();
console.log('12. connectDB called');

app.use(cors());
app.use(express.json());
console.log('13. middleware added');

global.vulnerabilityStates = { test: true };
global.failedAttempts = failedAttempts;
console.log('14. globals set');

console.log('15. mounting routes...');
app.use('/api/auth', ipBlockerMiddleware, authRoutes);
console.log('15a. auth route mounted');

app.use('/api/admin', adminRoutes);
console.log('15b. admin route mounted');

app.use('/api/vulnerabilities', vulnerabilityRoutes);
console.log('15c. vuln route mounted');

app.get('/', (req, res) => {
  res.send('OK');
});
console.log('16. root route added');

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send('Error');
});
console.log('17. error handler added');

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Rejection:', reason);
});
console.log('18. rejection handler added');

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});
console.log('19. exception handler added');

const PORT = 5000;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
console.log('20. server listening');

if (process.stdin) {
  process.stdin.resume();
  console.log('21. stdin resumed');
}

console.log('DONE');
