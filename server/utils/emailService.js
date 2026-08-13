const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendOrderReceipt = async (toEmail, order) => {
  if (!process.env.EMAIL_USER) return;
  const mailOptions = {
    from: `"CandleGlow Store" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Order Receipt - #${order._id}`,
    html: `
      <h2>Thank you for your order, ${order.userName}!</h2>
      <p>We have received your order and are getting it ready to ship.</p>
      <h3>Order Details:</h3>
      <ul>
        ${order.products.map(p => `<li>${p.name} (x${p.quantity}) - $${p.price.toFixed(2)}</li>`).join('')}
      </ul>
      <p><strong>Total Paid:</strong> $${order.totalPrice.toFixed(2)}</p>
      <p>Shipping to: ${order.address}</p>
    `,
  };
  return transporter.sendMail(mailOptions);
};

const sendOrderStatusUpdate = async (toEmail, order) => {
  if (!process.env.EMAIL_USER) return;
  const mailOptions = {
    from: `"CandleGlow Store" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Order Status Update - #${order._id}`,
    html: `
      <h2>Good news! Your order status has been updated.</h2>
      <p>Your order #${order._id} is now: <strong>${order.status.toUpperCase()}</strong>.</p>
      ${order.status === 'shipped' ? '<p>Your beautiful candles are on their way!</p>' : ''}
    `,
  };
  return transporter.sendMail(mailOptions);
};

const sendAbandonedCartEmail = async (toEmail, userName) => {
  if (!process.env.EMAIL_USER) return;
  const mailOptions = {
    from: `"CandleGlow Store" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Did you forget something? 🕯️`,
    html: `
      <h2>Hi ${userName || 'there'},</h2>
      <p>We noticed you left some wonderful candles in your cart!</p>
      <p>Use code <strong>COMEBACK10</strong> for 10% off your order if you complete it today.</p>
      <a href="http://localhost:5173/cart">Click here to return to your cart</a>
    `,
  };
  return transporter.sendMail(mailOptions);
};

module.exports = {
  sendOrderReceipt,
  sendOrderStatusUpdate,
  sendAbandonedCartEmail,
};
