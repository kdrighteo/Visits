import nodemailer from 'nodemailer';
import config from '../config';
import logger from './logger';

interface EmailOptions {
  to: string;
  subject: string;
  text?: string;
  html: string;
}

// Create a test account if in development
let transporter: nodemailer.Transporter;

if (process.env.NODE_ENV === 'production') {
  // Production email configuration (e.g., using AWS SES, SendGrid, etc.)
  transporter = nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.port === 465, // true for 465, false for other ports
    auth: {
      user: config.email.user,
      pass: config.email.pass,
    },
  });
} else {
  // Development email configuration (ethereal.email for testing)
  transporter = nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: 'test@example.com', // generated ethereal user
      pass: 'test123', // generated ethereal password
    },
  });
}

// Verify connection configuration
transporter.verify((error) => {
  if (error) {
    logger.error('Error with email configuration:', error);
  } else {
    logger.info('Email server is ready to take our messages');
  }
});

/**
 * Send an email
 * @param options Email options
 * @returns Promise with the email info
 */
export const sendEmail = async (options: EmailOptions): Promise<nodemailer.SentMessageInfo> => {
  try {
    const mailOptions = {
      from: config.email.from,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    
    // In development, log the preview URL
    if (process.env.NODE_ENV !== 'production') {
      logger.info('Preview URL: ' + nodemailer.getTestMessageUrl(info));
    }

    return info;
  } catch (error) {
    logger.error('Error sending email:', error);
    throw new Error('Failed to send email');
  }
};

/**
 * Send a welcome email to a new user
 * @param email User's email
 * @param name User's name
 * @returns Promise with the email info
 */
export const sendWelcomeEmail = async (email: string, name: string) => {
  const subject = 'Welcome to the Attendance System';
  const html = `
    <h1>Welcome to the Attendance System, ${name}!</h1>
    <p>Your account has been successfully created.</p>
    <p>You can now log in to the system using your credentials.</p>
    <p>If you have any questions, please contact support.</p>
  `;

  return sendEmail({ to: email, subject, html });
};

/**
 * Send a password reset email
 * @param email User's email
 * @param resetUrl Password reset URL
 * @returns Promise with the email info
 */
export const sendPasswordResetEmail = async (email: string, resetUrl: string) => {
  const subject = 'Password Reset Request';
  const html = `
    <h1>Password Reset Request</h1>
    <p>You requested to reset your password. Click the link below to set a new password:</p>
    <p><a href="${resetUrl}">${resetUrl}</a></p>
    <p>This link will expire in 1 hour.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;

  return sendEmail({ to: email, subject, html });
};

/**
 * Send a notification email for guest check-in
 * @param email Host's email
 * @param guestName Guest's name
 * @param eventName Event name (if applicable)
 * @param checkInTime Check-in time
 * @returns Promise with the email info
 */
export const sendCheckInNotification = async (
  email: string,
  guestName: string,
  eventName: string | null,
  checkInTime: Date
) => {
  const subject = `Guest Check-in: ${guestName}`;
  const formattedTime = checkInTime.toLocaleString();
  
  let html = `
    <h1>Guest Check-in Notification</h1>
    <p>Your guest <strong>${guestName}</strong> has checked in at ${formattedTime}.</p>
  `;
  
  if (eventName) {
    html += `<p>Event: <strong>${eventName}</strong></p>`;
  }
  
  html += `
    <p>Thank you for using our service!</p>
  `;

  return sendEmail({ to: email, subject, html });
};
