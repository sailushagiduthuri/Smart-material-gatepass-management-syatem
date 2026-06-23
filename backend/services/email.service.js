const nodemailer = require('nodemailer');
const config = require('../config');
const emailModel = require('../models/email.model');

let transporter = null;

async function initTransporter() {
  if (transporter) return transporter;

  if (config.email.host && config.email.user) {
    console.log('[EMAIL] Using configured SMTP server:', config.email.host);
    transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.port === 465,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
  } else {
    console.log('[EMAIL] SMTP details not configured. Creating Ethereal Test Account...');
    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
      console.log('[EMAIL] Ethereal account created. User:', testAccount.user);
    } catch (err) {
      console.error('[EMAIL] Failed to create Ethereal account, falling back to mock mode.', err);
      transporter = {
        sendMail: async (mailOptions) => {
          console.log('[EMAIL_MOCK] sendMail called with options:', mailOptions);
          return { messageId: 'mock-id-' + Date.now() };
        }
      };
    }
  }
  return transporter;
}

async function sendMail({ to, subject, html, text }) {
  try {
    const client = await initTransporter();
    const mailOptions = {
      from: config.email.from || '"BHEL HPVP Gatepass" <no-reply@example.com>',
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ''),
    };

    const info = await client.sendMail(mailOptions);
    console.log(`[EMAIL] Mail sent successfully to ${to}. ID: ${info.messageId}`);
    
    if (nodemailer.getTestMessageUrl) {
      const previewUrl = nodemailer.getTestMessageUrl(info);
      if (previewUrl) {
        console.log(`[EMAIL_PREVIEW] Preview URL: ${previewUrl}`);
      }
    }

    // Log to database
    await emailModel.createEmailLog({
      to_address: to,
      subject,
      body: html,
      status: 'sent',
      error_message: null
    });

    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[EMAIL_ERROR] Failed to send email to ${to}:`, err);
    
    try {
      await emailModel.createEmailLog({
        to_address: to,
        subject,
        body: html,
        status: 'failed',
        error_message: err.message
      });
    } catch (dbErr) {
      console.error('[EMAIL_DB_ERROR] Failed to log email error in database:', dbErr);
    }

    return { success: false, error: err.message };
  }
}

module.exports = {
  sendMail
};
