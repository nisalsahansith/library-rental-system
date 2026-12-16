
const nodemailer = require("nodemailer");

const createTransporter = () => {
  if (
    !process.env.SMTP_HOST ||
    !process.env.SMTP_USER ||
    !process.env.SMTP_PASS
  ) {
    throw new Error("Email SMTP configuration is missing.");
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

const sendRentalConfirmationEmail = async (user, order) => {
  const transporter = createTransporter();

  const bookRows = order.books
    .map(
      (item) => `
        <tr>
          <td>${item.title}</td>
          <td>${item.format}</td>
          <td>${item.quantity}</td>
          <td>${Number(item.lineTotal).toFixed(2)}</td>
        </tr>
      `
    )
    .join("");

  const mailOptions = {
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to: user.email,
    subject: "Your Library Rental Confirmation",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 650px; margin: auto;">
        <h2>Rental Confirmed!</h2>

        <p>Hello ${user.name},</p>

        <p>Your book rental has been successfully confirmed.</p>

        <p><strong>Order ID:</strong> ${order._id}</p>
        <p><strong>Rental Date:</strong> ${new Date(order.rentalDate).toLocaleDateString()}</p>
        <p><strong>Due Date:</strong> ${new Date(order.dueDate).toLocaleDateString()}</p>

        <h3>Rented Books</h3>

        <table border="1" cellpadding="8" cellspacing="0"
          style="border-collapse: collapse; width: 100%;">
          <thead>
            <tr>
              <th>Book</th>
              <th>Format</th>
              <th>Quantity</th>
              <th>Fee</th>
            </tr>
          </thead>
          <tbody>
            ${bookRows}
          </tbody>
        </table>

        <h3>Total Rental Fee: ${Number(order.totalRentalFee).toFixed(2)}</h3>

        <p>Please return your books by the due date.</p>

        <p>Thank you for using our Library Rental System!</p>
      </div>
    `
  };

  return transporter.sendMail(mailOptions);
};

module.exports = sendRentalConfirmationEmail;
