import emailUtils from "../utils/email.js";

export const contactForm = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ message: "All fields are required" });
    }

    // 📩 Email to Admin (you)
    await emailUtils.sendEmail({
      to: process.env.EMAIL_USER,
      subject: `New Contact Form Submission from ${name}`,
      text: `You received a new message from ${name} (${email}):\n\n${message}`,
    });

    // 📩 Confirmation Email to User
    await emailUtils.sendEmail({
      to: email,
      subject: "Thanks for contacting us!",
      text: `Hi ${name},\n\nWe received your message:\n"${message}"\n\nWe'll get back to you soon!\n\nBest Regards,\nTeam Nexcore`,
    });

    res.status(200).json({ message: "Message sent successfully" });
  } catch (err) {
    console.error("Contact Form Error:", err);
    res.status(500).json({ message: "Something went wrong", error: err.message });
  }
};
