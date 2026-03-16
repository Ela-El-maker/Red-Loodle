import nodemailer from 'nodemailer';

interface SendPasswordResetCodeEmailInput {
  toEmail: string;
  code: string;
  expiresInMinutes: number;
}

function parseSmtpPort(raw: string | undefined) {
  const parsed = Number(raw ?? '587');
  if (Number.isNaN(parsed) || parsed < 1 || parsed > 65535) {
    return 587;
  }
  return parsed;
}

function getMailConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const port = parseSmtpPort(process.env.SMTP_PORT);
  const secure = process.env.SMTP_SECURE === 'true' || port === 465;

  if (!host || !user || !pass) {
    throw new Error('SMTP is not configured.');
  }

  const fromEmail = process.env.SMTP_FROM_EMAIL?.trim() || user;
  const fromName = process.env.SMTP_FROM_NAME?.trim() || 'Redloodle Auth';
  const brandName = process.env.MAIL_BRAND_NAME?.trim() || 'Redloodle';

  return {
    host,
    user,
    pass,
    port,
    secure,
    fromEmail,
    fromName,
    brandName,
  };
}

export async function sendPasswordResetCodeEmail(input: SendPasswordResetCodeEmailInput) {
  const config = getMailConfig();

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  await transporter.sendMail({
    from: `"${config.fromName}" <${config.fromEmail}>`,
    to: input.toEmail,
    subject: `${config.brandName} verification code`,
    text: `Your ${config.brandName} verification code is ${input.code}. It expires in ${input.expiresInMinutes} minutes.`,
    html: `<div style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace; line-height: 1.6;">
      <p>Your <strong>${config.brandName}</strong> verification code is:</p>
      <p style="font-size: 28px; letter-spacing: 6px; margin: 8px 0;"><strong>${input.code}</strong></p>
      <p>This code expires in ${input.expiresInMinutes} minutes.</p>
      <p>If you did not request this, you can ignore this email.</p>
    </div>`,
  });
}
