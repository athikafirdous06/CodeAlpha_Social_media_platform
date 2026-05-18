import nodemailer from "nodemailer";

export async function sendResetEmail({ to, subject, html }) {
  const host = process.env.EMAIL_HOST;
  const port = Number(process.env.EMAIL_PORT || 587);
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const from = process.env.EMAIL_FROM || user;

  // If email isn't configured, just log.
  if (!host || !user || !pass) {
    console.log("⚠️ Email not configured. Printing email content instead:");
    console.log({ to, subject });
    console.log(html.replace(/<[^>]+>/g, ""));
    return { skipped: true };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: false,
    auth: { user, pass }
  });

  const info = await transporter.sendMail({ from, to, subject, html });
  return info;
}
