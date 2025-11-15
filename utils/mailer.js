import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config({path: '../config/config.env'});

// Use port 465 for SSL (more reliable on cloud platforms like Render)
const transporter1 = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,   // use 587 first
  secure: false,
  auth: {
    user: process.env.GMAIL_USER,  // your Brevo login email
    pass: process.env.GMAIL_PASS,   // your SMTP key
  },
  authMethod: "PLAIN", // ← IMPORTANT FIX
    // Add timeouts to prevent hanging
    connectionTimeout: 10000, // 10 seconds
    greetingTimeout: 5000,    // 5 seconds
    socketTimeout: 15000      // 15 seconds
})
//  console.log("process.env.GMAIL_USER: ", process.env.GMAIL_USER);
// console.log("process.env.GMAIL_PASS: ", process.env.GMAIL_PASS);
//  console.log("transporter1: ", transporter1);

// Generic sendMail helper that accepts subject and body. Returns a Promise that resolves with the send info.
export const sendMail = async (to, subject, text, html) => {
    // Skip email in development if credentials not set
    if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
        console.log('Email credentials not configured, skipping email to:', to);
        return { skipped: true };
    }

    const mailOptions = {
        from: `"i Love " <${process.env.EMAIL_ENABLED}>`,
        to,
        subject: subject || 'Notification from Job Portal',
        text: text || '',
        html: html || undefined
    };

    return new Promise((resolve, reject) => {
        transporter1.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.error('Error sending mail:', error);
                return reject(error);
            }
            console.log('Mail sent:', info.response || info);
            resolve(info);
        });
    });
}

// Backwards-compatible helper for sending default password OTP mails.
export const sendOtpMail = async (email, password) => {
    const subject = 'Default Password for Job Portal';
    const text = `Your Default Password is : ${password}`;
    return sendMail(email, subject, text);
}

