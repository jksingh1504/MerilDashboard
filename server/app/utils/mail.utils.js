const nodemailer = require("nodemailer");

let transporterPromise = null;

function getEnv(key) {
  const value = process.env[key];
  return typeof value === "string" ? value.trim() : value;
}

function resolveSmtpHost(host, user) {
  if (!host) {
    return null;
  }

  if (host.includes("@")) {
    if (user?.toLowerCase().includes("@gmail.com")) {
      console.warn(
        "[mail] SMTP_HOST looks like an email address. Using smtp.gmail.com instead.",
      );
      return "smtp.gmail.com";
    }

    console.warn(
      "[mail] SMTP_HOST looks like an email address. Falling back to dev OTP logging.",
    );
    return null;
  }

  return host;
}

function getMailTransporter() {
  if (transporterPromise) {
    return transporterPromise;
  }

  const user = getEnv("SMTP_USER");
  const pass = getEnv("SMTP_PASS");
  const host = resolveSmtpHost(getEnv("SMTP_HOST"), user);
  const port = Number(getEnv("SMTP_PORT") || 587);

  if (!host || !user || !pass) {
    transporterPromise = Promise.resolve(null);
    return transporterPromise;
  }

  transporterPromise = Promise.resolve(
    nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    }),
  );

  return transporterPromise;
}

async function sendSignupOtpEmail({ email, otp, username }) {
  const from =
    getEnv("SMTP_FROM") || getEnv("SMTP_USER") || "noreply@meril.local";
  const subject = "Meril Dashboard - Email Verification Code";
  const text = [
    `Hello ${username},`,
    "",
    "Your Meril Dashboard verification code is:",
    otp,
    "",
    "This code expires in 2 minutes.",
    "",
    "If you did not request this, you can ignore this email.",
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
      <p>Hello ${username},</p>
      <p>Your Meril Dashboard verification code is:</p>
      <p style="font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #4f46e5;">${otp}</p>
      <p>This code expires in <strong>2 minutes</strong>.</p>
      <p style="color: #64748b; font-size: 13px;">If you did not request this, you can ignore this email.</p>
    </div>
  `;

  const transporter = await getMailTransporter();

  if (!transporter) {
    console.log(`[DEV] Signup OTP for ${email}: ${otp}`);
    return { delivered: false, devMode: true };
  }

  try {
    await transporter.sendMail({
      from,
      to: email,
      subject,
      text,
      html,
    });

    return { delivered: true, devMode: false };
  } catch (error) {
    console.error("[mail] Failed to send signup OTP email:", error.message);
    console.log(`[DEV] Signup OTP for ${email}: ${otp}`);
    return { delivered: false, devMode: true };
  }
}

async function sendMasterDataOtpEmail({ email, otp, username, categoryLabel }) {
  const from =
    getEnv("SMTP_FROM") || getEnv("SMTP_USER") || "noreply@meril.local";
  const subject = "Meril Dashboard - Master Data Change Verification";
  const text = [
    `Hello ${username},`,
    "",
    `You requested to update master data (${categoryLabel}).`,
    "Your verification code is:",
    otp,
    "",
    "This code expires in 2 minutes.",
    "",
    "If you did not request this change, contact an administrator immediately.",
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
      <p>Hello ${username},</p>
      <p>You requested to update master data (<strong>${categoryLabel}</strong>).</p>
      <p>Your verification code is:</p>
      <p style="font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #4f46e5;">${otp}</p>
      <p>This code expires in <strong>2 minutes</strong>.</p>
      <p style="color: #64748b; font-size: 13px;">If you did not request this change, contact an administrator immediately.</p>
    </div>
  `;

  const transporter = await getMailTransporter();

  if (!transporter) {
    console.log(`[DEV] Master data OTP for ${email}: ${otp}`);
    return { delivered: false, devMode: true };
  }

  try {
    await transporter.sendMail({
      from,
      to: email,
      subject,
      text,
      html,
    });

    return { delivered: true, devMode: false };
  } catch (error) {
    console.error("[mail] Failed to send master data OTP email:", error.message);
    console.log(`[DEV] Master data OTP for ${email}: ${otp}`);
    return { delivered: false, devMode: true };
  }
}

async function sendPasswordResetOtpEmail({ email, otp, username }) {
  const from =
    getEnv("SMTP_FROM") || getEnv("SMTP_USER") || "noreply@meril.local";
  const subject = "Meril Dashboard - Password Reset Code";
  const greeting = username ? `Hello ${username},` : "Hello,";
  const text = [
    greeting,
    "",
    "Use this code to reset your Meril Dashboard password:",
    otp,
    "",
    "This code expires in 2 minutes.",
    "",
    "If you did not request a password reset, you can ignore this email.",
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a;">
      <p>${greeting}</p>
      <p>Use this code to reset your Meril Dashboard password:</p>
      <p style="font-size: 28px; font-weight: 700; letter-spacing: 6px; color: #4f46e5;">${otp}</p>
      <p>This code expires in <strong>2 minutes</strong>.</p>
      <p style="color: #64748b; font-size: 13px;">If you did not request a password reset, you can ignore this email.</p>
    </div>
  `;

  const transporter = await getMailTransporter();

  if (!transporter) {
    console.log(`[DEV] Password reset OTP for ${email}: ${otp}`);
    return { delivered: false, devMode: true };
  }

  try {
    const info = await transporter.sendMail({
      from,
      to: email,
      subject,
      text,
      html,
    });

    return { delivered: true, devMode: false, messageId: info.messageId };
  } catch (error) {
    console.error("[mail] Failed to send password reset OTP email:", error.message);
    console.log(`[DEV] Password reset OTP for ${email}: ${otp}`);
    return { delivered: false, devMode: true };
  }
}

module.exports = {
  sendSignupOtpEmail,
  sendMasterDataOtpEmail,
  sendPasswordResetOtpEmail,
};
