
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
const verifyMailer = async () => {
  try {
    await transporter.verify();
    console.log('Gmail SMTP connection successful!');
  } catch (error) {
    console.error('Gmail SMTP connection failed:', error.message);
  }
};

module.exports = { transporter, verifyMailer };