const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  tls: {
    rejectUnauthorized: false
  },
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const sendEmail = async (to, password) => {
  await transporter.sendMail({
    from: `"SRTB Admin" <${process.env.EMAIL_USER}>`,
    to,
    subject: "Création de votre compte",
    html: `
      <h3>Bienvenue</h3>
      <p>Votre mot de passe est :</p>
      <h2>${password}</h2>
      <p>Veuillez contacter l'administrateur en cas de problème.</p>
    `
  });
};

module.exports = sendEmail;