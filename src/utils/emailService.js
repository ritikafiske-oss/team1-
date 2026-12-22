
const fs = require('fs');
const path = require('path');
const { transporter } = require('../config/mailer');

const sendWelcomeEmail = async (user) => {
  const templatePath = path.join(
    __dirname,
    '../templates/welcomeEmail.html'
  );

  let html = fs.readFileSync(templatePath, 'utf8');

  html = html.replace(/{{username}}/g, user.username);

  await transporter.sendMail({
    from: `"Notes Management Team" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: 'Welcome to Notes Management API',
    html
  });
};

module.exports = { sendWelcomeEmail };
