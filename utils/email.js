import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

// Debug: show if env variables are loaded
console.log("✅ EMAIL_USER:", process.env.EMAIL_USER);
console.log("✅ EMAIL_PASS:", process.env.EMAIL_PASS ? "Loaded" : "Missing");

// Create Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // App Password from Google
  },
  secure: true, // Use TLS
  tls: {
    rejectUnauthorized: false, // Accept self-signed certs
  },
});

/**
 * Generic email sender
 */
const sendEmail = async ({ to, subject, text }) => {
  try {
    const mailOptions = {
      from:`"Task Manager" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("📧 Email sent:", info.response);
    return info;
  } catch (err) {
    console.error("sendEmail Error:", err);
    throw new Error("Failed to send email. Check credentials and App Password.");
  }
};

/**
 * Task-specific email sender
 */
const sendTaskEmail = async (userEmail, subject, message) => {
  try {
    const mailOptions = {
      from: `"Task Manager" <${process.env.EMAIL_USER}>`,
      to: userEmail,
      subject,
      text: message,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("📧 Task email sent:", info.response);
    return info;
  } catch (err) {
    console.error("sendTaskEmail Error:", err);
    throw new Error("Failed to send task email. Check credentials and App Password.");
  }
};

export default {
  sendEmail,
  sendTaskEmail,
};
