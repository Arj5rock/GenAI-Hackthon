// backend/config/email.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail', // You can use other services like Outlook, SendGrid, etc.
  auth: {
    user: process.env.EMAIL_USER, // Your email address
    pass: process.env.EMAIL_PASS, // Your email password or app-specific password
  },
});

const sendEmail = async (to, subject, text) => {
  // Check if email credentials are properly configured
  if (!process.env.EMAIL_USER || process.env.EMAIL_USER.includes('example.com') ||
      !process.env.EMAIL_PASS || process.env.EMAIL_PASS.includes('app_password')) {
    console.warn('Email not configured. Skipping email alert for:', subject);
    return; // Skip email sending if not properly configured
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
    });
    console.log('Email sent successfully!');
  } catch (error) {
    console.error('Error sending email:', error.message);
  }
};

module.exports = sendEmail;