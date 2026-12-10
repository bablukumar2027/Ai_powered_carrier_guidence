import nodemailer from 'nodemailer';

/**
 * Email configuration and utility functions
 */

// Create a transporter object using Gmail SMTP
const createTransporter = () => {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      // Prioritize HEAD env vars, fallback to generic ones
      user: process.env.GMAIL_EMAIL || process.env.EMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASS
    }
  });
};

/**
 * Send a single email
 * @param {string} to - Recipient email address
 * @param {string} subject - Email subject
 * @param {string} html - Email body (HTML)
 * @param {string} text - Email body (plain text fallback)
 * @returns {Promise<object>} Result object with success status
 */
export const sendEmail = async (to, subject, html, text = '') => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.GMAIL_EMAIL || process.env.EMAIL_USER,
      to: Array.isArray(to) ? to.join(', ') : to,
      subject: subject,
      html: html,
      text: text || html.replace(/<[^>]*>?/gm, '') // Auto-generate text if not provided
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent to ${to}:`, info.messageId);
    
    return { 
      success: true, 
      messageId: info.messageId,
      to,
      subject
    };
  } catch (error) {
    console.error(`Failed to send email to ${to}:`, error);
    return { 
      success: false, 
      error: error.message,
      to 
    };
  }
};

/**
 * Send bulk emails efficiently (using batching)
 * @param {Array<string>} emailList - Array of recipient email addresses
 * @param {string} subject - Email subject
 * @param {string} message - Email body (HTML)
 * @param {number} batchSize - Number of emails to send concurrently (default: 10)
 */
export const sendBulkEmails = async (emailList, subject, message, batchSize = 10) => {
  try {
    const results = [];
    
    // Process emails in batches to avoid overwhelming the email service
    for (let i = 0; i < emailList.length; i += batchSize) {
      const batch = emailList.slice(i, i + batchSize);
      
      const batchPromises = batch.map(email => 
        sendEmail(email, subject, message)
      );
      
      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      console.log(`Processed batch ${i / batchSize + 1} of ${Math.ceil(emailList.length / batchSize)}`);
      
      // Add a small delay between batches to be respectful to the email service
      if (i + batchSize < emailList.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    return results;
  } catch (error) {
    console.error('Error in bulk email sending:', error);
    throw new Error(`Failed to send bulk emails: ${error.message}`);
  }
};

/**
 * Send email with attachments
 */
export const sendEmailWithAttachments = async (to, subject, text, attachments) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.GMAIL_EMAIL || process.env.EMAIL_USER,
      to,
      subject,
      text,
      attachments
    };
    
    const result = await transporter.sendMail(mailOptions);
    
    return {
      success: true,
      messageId: result.messageId,
      to,
      subject,
      attachmentsCount: attachments.length
    };
  } catch (error) {
    console.error(`Failed to send email with attachments to ${to}:`, error);
    return {
      success: false,
      error: error.message,
      to
    };
  }
};

/**
 * Verify transporter configuration
 */
export const verifyEmailConfig = async () => {
  try {
    const transporter = createTransporter();
    await transporter.verify();
    console.log('✅ Email transporter is ready to send emails');
    return { success: true };
  } catch (error) {
    console.error('❌ Email transporter verification failed:', error);
    return { success: false, error: error.message };
  }
};