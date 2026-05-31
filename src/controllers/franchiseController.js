const db = require('../config/db');
const { sendAdminNotification } = require('../services/emailService');

const submitInquiry = async (req, res, next) => {
  try {
    const { name, phone, email, city, investment, message } = req.body;

    // 1. Database insert query
    const insertQuery = `
      INSERT INTO franchise_inquiries (name, phone, email, city, investment, message)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, created_at;
    `;
    
    const values = [name, phone, email, city, investment, message || null];
    
    // 2. Execute database query
    const result = await db.query(insertQuery, values);
    const savedInquiry = result.rows[0];

    // 3. Send email notification to admin
    await sendAdminNotification({ name, phone, email, city, investment, message });

    // 4. Return success response
    res.status(201).json({
      success: true,
      message: 'Franchise inquiry submitted successfully.',
      data: {
        id: savedInquiry.id,
        created_at: savedInquiry.created_at
      }
    });

  } catch (error) {
    // Pass to global error handler
    next(error);
  }
};

module.exports = {
  submitInquiry
};
