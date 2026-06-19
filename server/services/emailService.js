import { sendEmail } from '../config/nodemailer.js';

export const sendVerificationEmail = async (email, token) => {
  const verificationUrl = `${process.env.CLIENT_URL}/verify-email/${token}`;

  await sendEmail({
    to: email,
    subject: 'Verify your DevFlow account',
    html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
        <h1 style="color:#6366f1;">Welcome to DevFlow!</h1>
        <p>Please verify your email address to get started.</p>
        <a href="${verificationUrl}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:white;text-decoration:none;border-radius:8px;margin:16px 0;">
          Verify Email
        </a>
        <p style="color:#666;font-size:14px;">This link expires in 24 hours.</p>
      </div>
    `,
  });
};

export const sendPasswordResetEmail = async (email, token) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${token}`;

  await sendEmail({
    to: email,
    subject: 'DevFlow Password Reset',
    html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
        <h1 style="color:#6366f1;">Reset Your Password</h1>
        <p>Click below to reset your password.</p>
        <a href="${resetUrl}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:white;text-decoration:none;border-radius:8px;margin:16px 0;">
          Reset Password
        </a>
        <p style="color:#666;font-size:14px;">This link expires in 1 hour.</p>
      </div>
    `,
  });
};

export const sendInvitationEmail = async (email, projectName, invitedByName, token) => {
  const inviteUrl = `${process.env.CLIENT_URL}/invitation/${token}`;

  await sendEmail({
    to: email,
    subject: `You're invited to join ${projectName} on DevFlow`,
    html: `
      <div style="max-width:600px;margin:0 auto;font-family:Arial,sans-serif;">
        <h1 style="color:#6366f1;">Project Invitation</h1>
        <p><strong>${invitedByName}</strong> invited you to join <strong>${projectName}</strong>.</p>
        <a href="${inviteUrl}" style="display:inline-block;padding:12px 24px;background:#6366f1;color:white;text-decoration:none;border-radius:8px;margin:16px 0;">
          Accept Invitation
        </a>
      </div>
    `,
  });
};
