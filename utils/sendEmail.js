const nodemailer = require("nodemailer");

const sendEmail = async (email, subject, url) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "kashifmarri44@gmail.com",
      pass: "ufihaszoyqmzhlnv"
    }
  });

  await transporter.sendMail({
    from: "kashifmarri44@gmail.com",
    to: email,
    subject: subject,
    html: `
      <h3>${subject}</h3>
      <p>Click the link below:</p>
      <a href="${url}">${url}</a>
    `
  });

  console.log("Email sent:", url);
};

module.exports = sendEmail;