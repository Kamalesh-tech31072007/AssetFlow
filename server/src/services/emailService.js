/**
 * AssetFlow — Email Service (Brevo SMTP)
 * ─────────────────────────────────────────────────────────────────
 * Reusable email sender using nodemailer with Brevo SMTP relay.
 * All configuration is loaded from environment variables.
 *
 * Required env vars:
 *   BREVO_SMTP_HOST    — e.g. smtp-relay.brevo.com
 *   BREVO_SMTP_PORT    — e.g. 587
 *   BREVO_SMTP_USER    — your Brevo login email
 *   BREVO_SMTP_PASS    — your Brevo SMTP API key / password
 *   BREVO_FROM_EMAIL   — sender address shown to recipients
 * ─────────────────────────────────────────────────────────────────
 */

const nodemailer = require('nodemailer');

// Build transporter from environment variables — no hardcoded credentials
const createTransporter = () =>
  nodemailer.createTransport({
    host:   process.env.BREVO_SMTP_HOST || 'smtp-relay.brevo.com',
    port:   parseInt(process.env.BREVO_SMTP_PORT || '587'),
    secure: false, // STARTTLS on port 587
    auth: {
      user: process.env.BREVO_SMTP_USER,
      pass: process.env.BREVO_SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: true,
    },
  });

/**
 * Send an OTP verification email to a newly registered user.
 *
 * @param {string} toEmail   — recipient email address
 * @param {string} firstName — recipient's first name (for personalization)
 * @param {string} otpCode   — the 6-digit OTP code to include
 * @returns {Promise<void>}
 */
async function sendOtpEmail(toEmail, firstName, otpCode) {
  const fromAddress = process.env.BREVO_FROM_EMAIL || 'noreply@assetflow.io';
  const transporter = createTransporter();

  const htmlBody = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>AssetFlow — Verify Your Email</title>
</head>
<body style="margin:0;padding:0;background-color:#050816;font-family:'Inter',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#050816;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="480" cellpadding="0" cellspacing="0"
               style="background:linear-gradient(135deg,rgba(15,23,42,0.95),rgba(5,8,22,0.98));
                      border:1px solid rgba(124,58,237,0.25);
                      border-radius:16px;padding:40px;max-width:480px;width:100%;">

          <!-- Logo -->
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <div style="display:inline-flex;align-items:center;gap:10px;">
                <div style="width:36px;height:36px;border-radius:8px;
                            background:linear-gradient(135deg,#a78bfa,#7c3aed);
                            text-align:center;line-height:36px;
                            font-weight:800;font-size:1.1rem;color:white;">A</div>
                <span style="font-size:1.2rem;font-weight:800;color:#ffffff;letter-spacing:-0.02em;">AssetFlow</span>
              </div>
            </td>
          </tr>

          <!-- Heading -->
          <tr>
            <td align="center" style="padding-bottom:8px;">
              <h1 style="margin:0;font-size:1.5rem;font-weight:800;color:#ffffff;">
                Verify Your Email Address
              </h1>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <p style="margin:0;color:#94a3b8;font-size:0.9rem;">
                Hi ${firstName}, use the code below to complete your registration.
              </p>
            </td>
          </tr>

          <!-- OTP Box -->
          <tr>
            <td align="center" style="padding-bottom:32px;">
              <div style="background:rgba(124,58,237,0.12);
                          border:2px solid rgba(124,58,237,0.35);
                          border-radius:12px;padding:24px 40px;display:inline-block;">
                <span style="font-size:2.5rem;font-weight:900;
                             letter-spacing:0.3em;color:#a78bfa;
                             font-family:'Courier New',monospace;">${otpCode}</span>
              </div>
            </td>
          </tr>

          <!-- Expiry -->
          <tr>
            <td align="center" style="padding-bottom:24px;">
              <p style="margin:0;color:#64748b;font-size:0.8rem;">
                This code expires in <strong style="color:#94a3b8;">10 minutes</strong>.
                Do not share it with anyone.
              </p>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="border-top:1px solid rgba(255,255,255,0.06);padding-top:24px;">
              <p style="margin:0;color:#475569;font-size:0.75rem;text-align:center;">
                If you did not create an AssetFlow account, you can safely ignore this email.<br/>
                © ${new Date().getFullYear()} AssetFlow Enterprise. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const mailOptions = {
    from:    `"AssetFlow" <${fromAddress}>`,
    to:      toEmail,
    subject: `${otpCode} — Your AssetFlow Verification Code`,
    html:    htmlBody,
    text:    `Hi ${firstName},\n\nYour AssetFlow verification code is: ${otpCode}\n\nThis code expires in 10 minutes. Do not share it with anyone.\n\nIf you did not create an account, ignore this email.\n\n— AssetFlow Team`,
  };

  try {
    if (process.env.BREVO_SMTP_USER && process.env.BREVO_SMTP_PASS) {
      const info = await transporter.sendMail(mailOptions);
      console.log(`[Email] OTP sent to ${toEmail} | MessageId: ${info.messageId}`);
    } else {
      console.log(`\n==================================================`);
      console.log(`[DEVELOPMENT MODE] Mock email delivery to: ${toEmail}`);
      console.log(`Verification OTP Code: ${otpCode}`);
      console.log(`==================================================\n`);
    }
  } catch (err) {
    console.error(`[Email] Failed to send OTP to ${toEmail}:`, err.message);
    console.log(`\n==================================================`);
    console.log(`[FALLBACK] Verification OTP Code for ${toEmail}: ${otpCode}`);
    console.log(`==================================================\n`);
  }
}

/**
 * Send a generic notification email.
 *
 * @param {string} toEmail
 * @param {string} subject
 * @param {string} html
 * @param {string} text
 */
async function sendEmail(toEmail, subject, html, text) {
  const fromAddress = process.env.BREVO_FROM_EMAIL || 'noreply@assetflow.io';
  const transporter = createTransporter();

  try {
    if (process.env.BREVO_SMTP_USER && process.env.BREVO_SMTP_PASS) {
      const info = await transporter.sendMail({
        from:    `"AssetFlow" <${fromAddress}>`,
        to:      toEmail,
        subject,
        html,
        text,
      });
      console.log(`[Email] Sent to ${toEmail} | MessageId: ${info.messageId}`);
    } else {
      console.log(`[DEVELOPMENT MODE] Email to ${toEmail} skipped. Subject: ${subject}`);
    }
  } catch (err) {
    console.error(`[Email] Failed to send email to ${toEmail}:`, err.message);
  }
}

module.exports = { sendOtpEmail, sendEmail };
