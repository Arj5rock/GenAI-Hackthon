# 🛡️ CyberGuard - Interactive Security Learning Platform

<div align="center">

![CyberGuard Banner](https://img.shields.io/badge/CyberGuard-Security%20Learning%20Platform-blue?style=for-the-badge&logo=shield)

[![React](https://img.shields.io/badge/React-19.1.0-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express%205-339933?style=flat-square&logo=nodedotjs)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%208-47A248?style=flat-square&logo=mongodb)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.3-06B6D4?style=flat-square&logo=tailwindcss)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**A comprehensive web security training platform with hands-on vulnerability labs and security tools**

[🚀 Quick Start](#-quick-start) • [📚 Features](#-features) • [🔬 Labs](#-vulnerability-labs) • [🛠️ Tools](#️-security-tools) • [📖 Documentation](#-documentation)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Vulnerability Labs](#-vulnerability-labs)
- [Security Tools](#️-security-tools)
- [Admin Dashboard](#-admin-dashboard)
- [API Documentation](#-api-documentation)
- [Environment Variables](#-environment-variables)
- [Contributing](#-contributing)
- [Disclaimer](#-disclaimer)
- [License](#-license)

---

## 🎯 Overview

**CyberGuard** is an interactive security learning platform inspired by DVWA (Damn Vulnerable Web Application). It provides a safe, controlled environment for security enthusiasts, students, and professionals to learn about web vulnerabilities through hands-on practice.

The platform features **OWASP Top 10** vulnerability labs that can be dynamically toggled between secure and vulnerable states, allowing users to understand both the attack vectors and defensive measures.

### 🌟 Key Highlights

- 🔐 **11 Interactive Security Labs** based on OWASP Top 10
- 🛠️ **10 Professional Security Tools** for penetration testing
- 📊 **Admin Dashboard** with real-time vulnerability control
- 🏆 **Leaderboard System** for gamified learning
- 🌙 **Dark/Light Mode** with beautiful responsive UI
- 📱 **Fully Mobile Responsive** design

---

## ✨ Features

### For Learners
- **Hands-on Labs**: Practice exploiting and defending against real vulnerabilities
- **Progressive Learning**: Toggle vulnerability states to understand secure vs insecure code
- **Gamification**: Earn points and compete on the leaderboard
- **Security Tools**: Access professional-grade security utilities

### For Administrators
- **Vulnerability Control Panel**: Enable/disable vulnerabilities in real-time
- **User Management**: Monitor and manage user accounts
- **Login Monitoring**: Track failed login attempts and suspicious activity
- **IP Blocking**: Automatic protection against brute force attacks

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 19 | UI Framework |
| React Router 7 | Navigation |
| Tailwind CSS 3 | Styling |
| Framer Motion | Animations |
| Lucide React | Icons |
| Axios | HTTP Client |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | Runtime |
| Express 5 | Web Framework |
| MongoDB | Database |
| Mongoose 8 | ODM |
| JWT | Authentication |
| bcryptjs | Password Hashing |

### Additional Tools
| Technology | Purpose |
|------------|---------|
| Python Flask | Mobile Tracker Tool |
| Nodemailer | Email Services |
| WHOIS | Domain Lookup |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.x
- **npm** >= 9.x
- **MongoDB** (local or MongoDB Atlas)
- **Python 3.x** (optional, for mobile tracker tool)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Arj5rock/GenAI-Hackthon.git
   cd GenAI-Hackthon
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   npm install

   # Install backend dependencies
   cd backend && npm install

   # Install frontend dependencies
   cd ../frontend && npm install
   ```

3. **Configure environment variables**
   ```bash
   # Create .env file in backend directory
   cp backend/.env.example backend/.env
   ```
   
   Edit the `.env` file with your configurations (see [Environment Variables](#-environment-variables))

4. **Seed the database (optional)**
   ```bash
   cd backend
   npm run seed
   ```

5. **Start the application**
   ```bash
   # From root directory - runs both frontend and backend
   npm run dev
   ```

6. **Access the application**
   - Frontend: [http://localhost:3000](http://localhost:3000)
   - Backend API: [http://localhost:5000](http://localhost:5000)

---

## 📁 Project Structure

```
GenAI-Hackthon/
├── 📂 backend/                 # Express.js Backend
│   ├── 📂 config/              # Database & email configuration
│   │   ├── db.js               # MongoDB connection
│   │   └── email.js            # Nodemailer setup
│   ├── 📂 middleware/          # Express middlewares
│   │   ├── auth.js             # JWT authentication
│   │   └── ipBlocker.js        # Brute force protection
│   ├── 📂 models/              # Mongoose schemas
│   │   ├── Product.js          # Product model (for SQLi lab)
│   │   ├── SystemConfig.js     # System configuration
│   │   └── User.js             # User model
│   ├── 📂 routes/              # API routes
│   │   ├── admin.js            # Admin endpoints
│   │   ├── auth.js             # Authentication endpoints
│   │   ├── tools.js            # Security tools endpoints
│   │   └── vulnerabilities.js  # Vulnerability lab endpoints
│   ├── 📂 scripts/             # Utility scripts
│   │   ├── reset_admin.js      # Reset admin account
│   │   ├── seed_products.js    # Seed product data
│   │   └── diagnose.js         # System diagnostics
│   └── server.js               # Express server entry point
│
├── 📂 frontend/                # React Frontend
│   ├── 📂 public/              # Static assets
│   ├── 📂 src/
│   │   ├── 📂 assets/          # Images & media
│   │   ├── 📂 components/      # Reusable components
│   │   │   ├── Header.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── 📂 dashboard/   # Admin dashboard components
│   │   ├── 📂 context/         # React contexts
│   │   │   ├── AuthContext.jsx
│   │   │   ├── ThemeContext.jsx
│   │   │   └── NotificationsContext.jsx
│   │   ├── 📂 pages/           # Page components
│   │   │   ├── 📂 tools/       # Security tool pages
│   │   │   ├── Home.jsx
│   │   │   ├── Vulnerabilities.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   └── [Vulnerability]Page.jsx
│   │   ├── 📂 utils/           # Utility functions
│   │   │   └── api.js          # Axios instance
│   │   └── App.js              # Main app component
│   └── tailwind.config.js      # Tailwind configuration
│
├── 📂 tools/                   # Standalone tools
│   └── mobile_tracker_flask.py # Flask-based mobile tracker
│
└── package.json                # Root package.json
```

---

## 🔬 Vulnerability Labs

CyberGuard includes **11 interactive security labs** covering the OWASP Top 10:

| # | Vulnerability | Description | Path |
|---|--------------|-------------|------|
| 1 | **Cross-Site Scripting (XSS)** | Learn about reflected, stored, and DOM-based XSS | `/website/vulnerabilities/xss` |
| 2 | **SQL Injection** | Practice NoSQL injection attacks on MongoDB | `/website/vulnerabilities/sqli` |
| 3 | **Broken Authentication** | Explore weak authentication mechanisms | `/website/vulnerabilities/broken-auth` |
| 4 | **Sensitive Data Exposure** | Understand data protection failures | `/website/vulnerabilities/sensitive-data-exposure` |
| 5 | **XML External Entities (XXE)** | Learn XXE injection attacks | `/website/vulnerabilities/xxe` |
| 6 | **Broken Access Control** | Practice privilege escalation | `/website/vulnerabilities/broken-access-control` |
| 7 | **Security Misconfiguration** | Explore common misconfigurations | `/website/vulnerabilities/security-misconfiguration` |
| 8 | **Insecure Deserialization** | Understand deserialization attacks | `/website/vulnerabilities/insecure-deserialization` |
| 9 | **Known Vulnerabilities** | Using components with known CVEs | `/website/vulnerabilities/known-vulnerabilities` |
| 10 | **Insufficient Logging** | Learn about logging & monitoring gaps | `/website/vulnerabilities/logging-monitoring` |
| 11 | **Client-Side Scripting** | Browser-based security issues | `/website/vulnerabilities/client-side-scripting` |

### How Labs Work

Each lab has two modes controlled by the admin:
- **🔴 Vulnerable Mode**: The application contains the security flaw
- **🟢 Secure Mode**: The vulnerability is patched with proper security controls

---

## 🛠️ Security Tools

CyberGuard provides **10 professional security tools**:

| Tool | Description |
|------|-------------|
| 🔍 **Domain Enumeration** | WHOIS lookup and DNS enumeration |
| 🌐 **OSINT Tool** | Open-source intelligence gathering |
| 📱 **Mobile Tracker** | Device tracking simulation |
| 📞 **Phone Lookup** | Phone number OSINT |
| 🔌 **Port Scanner** | Network port scanning |
| 📧 **Email Tracker** | Email tracking and analysis |
| 🔐 **File Crypto** | Secure file encryption/decryption |
| 🌍 **Web Interceptor** | HTTP request/response analysis |

---

## 👤 Admin Dashboard

The admin dashboard provides complete control over the platform:

### Features
- **Vulnerability Control Panel**: Toggle each vulnerability on/off
- **User Management**: View, edit, and manage users
- **Login Attempts Monitor**: Track authentication attempts
- **Dashboard Settings**: Configure system behavior

### Default Admin Credentials
```
Email: admin@cyberguard.com
Password: admin123
```
> ⚠️ **Important**: Change these credentials immediately after first login!

---

## 📡 API Documentation

### Authentication Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | User login |
| GET | `/api/auth/profile` | Get user profile |

### Vulnerability Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/vulnerabilities/states` | Get all vulnerability states |
| POST | `/api/vulnerabilities/xss` | XSS vulnerability endpoint |
| POST | `/api/vulnerabilities/sqli` | SQL injection endpoint |
| POST | `/api/vulnerabilities/xxe` | XXE vulnerability endpoint |

### Admin Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/users` | List all users |
| PUT | `/api/admin/vulnerability-states` | Update vulnerability states |
| GET | `/api/admin/login-attempts` | Get login attempt logs |

### Tools Endpoints
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tools/whois` | WHOIS domain lookup |
| GET | `/api/tools/osint-proxy` | OSINT proxy endpoint |

---

## 🔐 Environment Variables

Create a `.env` file in the `backend` directory:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection
MONGO_URI=mongodb://localhost:27017/cyberguard
# Or for MongoDB Atlas:
# MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/cyberguard

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRE=7d

# Email Configuration (for password reset, etc.)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
```

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** your changes (`git commit -m 'Add AmazingFeature'`)
4. **Push** to the branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

### Contribution Guidelines
- Follow the existing code style
- Write meaningful commit messages
- Update documentation as needed
- Add tests for new features

---

## ⚠️ Disclaimer

> **IMPORTANT**: This application is designed for **educational purposes only**.

- 🚫 **DO NOT** use this application in production environments
- 🚫 **DO NOT** use these techniques against systems without explicit permission
- ✅ **DO** use this for learning in isolated, controlled environments
- ✅ **DO** practice responsible disclosure if you find real vulnerabilities

**The authors are not responsible for any misuse of this software.**

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [OWASP Foundation](https://owasp.org/) for the Top 10 vulnerability list
- [DVWA](https://dvwa.co.uk/) for inspiration
- All contributors and supporters of this project

---

<div align="center">

**Made with ❤️ for the Security Community**

[![GitHub Stars](https://img.shields.io/github/stars/Arj5rock/GenAI-Hackthon?style=social)](https://github.com/Arj5rock/GenAI-Hackthon)
[![GitHub Forks](https://img.shields.io/github/forks/Arj5rock/GenAI-Hackthon?style=social)](https://github.com/Arj5rock/GenAI-Hackthon/fork)

</div>
