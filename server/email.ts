import nodemailer from "nodemailer";

interface SendEmailOptions {
  to: string;
  subject: string;
  body: string;
  fromName?: string;
  fromEmail?: string;
}

interface EmailVariables {
  name?: string;
  bookingCode?: string;
  packageName?: string;
  amount?: string;
  eventDate?: string;
  venue?: string;
  [key: string]: string | undefined;
}

export function interpolateTemplate(template: string, vars: EmailVariables): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? `{{${key}}}`);
}

export async function sendEmail(options: SendEmailOptions): Promise<boolean> {
  const smtpHost = process.env.SMTP_HOST;
  const smtpPort = parseInt(process.env.SMTP_PORT ?? "587");
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  const fromEmail = options.fromEmail ?? process.env.SMTP_FROM ?? smtpUser ?? "noreply@galadinner.com";
  const fromName = options.fromName ?? "Gala Dinner 2026";

  if (!smtpHost || !smtpUser || !smtpPass) {
    console.warn("[Email] SMTP not configured. Email not sent to:", options.to);
    console.log("[Email] Subject:", options.subject);
    console.log("[Email] Body:", options.body);
    return false;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to: options.to,
      subject: options.subject,
      text: options.body,
      html: options.body.replace(/\n/g, "<br>"),
    });

    return true;
  } catch (err) {
    console.error("[Email] Failed to send email:", err);
    return false;
  }
}
