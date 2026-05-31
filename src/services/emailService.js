const resend = require('../config/resend');

const sendAdminNotification = async (inquiryData) => {
  try {
    const { name, phone, email, city, investment, message } = inquiryData;
    
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #2c3e50; border-bottom: 2px solid #eaeaea; padding-bottom: 10px;">New Franchise Inquiry</h2>
        <p style="margin-bottom: 10px;"><strong>Name:</strong> ${name}</p>
        <p style="margin-bottom: 10px;"><strong>Phone:</strong> ${phone}</p>
        <p style="margin-bottom: 10px;"><strong>Email:</strong> ${email}</p>
        <p style="margin-bottom: 10px;"><strong>City:</strong> ${city}</p>
        <p style="margin-bottom: 10px;"><strong>Investment Amount:</strong> ${investment}</p>
        <div style="margin-top: 20px;">
          <strong style="display: block; margin-bottom: 5px;">Message:</strong>
          <p style="background: #f9f9f9; padding: 15px; border-left: 4px solid #3498db; margin: 0;">
            ${message || 'No message provided.'}
          </p>
        </div>
        <br>
        <small style="color: #888; display: block; margin-top: 20px; font-size: 12px;">This is an automated notification from your Franchise Inquiry System.</small>
      </div>
    `;

    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: process.env.ADMIN_EMAIL,
      subject: 'New Franchise Inquiry',
      html: htmlContent
    });

    console.log('Email sent successfully');
  } catch (error) {
    console.error('Error sending email notification:', error.message);
    // Do not throw error so backend does not crash and API returns success
  }
};

module.exports = {
  sendAdminNotification
};
