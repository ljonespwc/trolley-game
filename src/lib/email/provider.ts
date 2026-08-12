import "server-only";

import nodemailer from "nodemailer";
import { Resend } from "resend";

import { getServerEnvironment, type ServerEnvironment } from "../env/config";

export type EmailMessage = Readonly<{
  to: string;
  subject: string;
  text: string;
  idempotencyKey: string;
}>;

export type EmailSendResult = Readonly<{
  status: "sent" | "failed" | "disabled";
  messageId: string | null;
}>;

export interface EmailProvider {
  send(message: EmailMessage): Promise<EmailSendResult>;
}

export class DisabledEmailProvider implements EmailProvider {
  async send(): Promise<EmailSendResult> {
    return { status: "disabled", messageId: null };
  }
}

export class LocalSmtpEmailProvider implements EmailProvider {
  private readonly transport;

  constructor(
    host: string,
    port: number,
    private readonly from: string,
  ) {
    this.transport = nodemailer.createTransport({ host, port, secure: false });
  }

  async send(message: EmailMessage): Promise<EmailSendResult> {
    const result = await this.transport.sendMail({
      from: this.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      headers: { "X-Trolley-Idempotency-Key": message.idempotencyKey },
    });

    return { status: "sent", messageId: result.messageId };
  }
}

type ResendClient = {
  emails: {
    send(
      message: { from: string; to: string; subject: string; text: string },
      options: { idempotencyKey: string },
    ): Promise<{ data: { id: string } | null; error: unknown | null }>;
  };
};

export class ResendEmailProvider implements EmailProvider {
  private readonly allowedRecipients: Set<string> | null;

  constructor(
    apiKey: string,
    private readonly from: string,
    allowlist: string,
    private readonly client: ResendClient = new Resend(apiKey),
  ) {
    const recipients = allowlist.split(",").map((email) => email.trim().toLowerCase()).filter(Boolean);
    this.allowedRecipients = recipients.length ? new Set(recipients) : null;
  }

  async send(message: EmailMessage): Promise<EmailSendResult> {
    if (this.allowedRecipients && !this.allowedRecipients.has(message.to.trim().toLowerCase())) {
      return { status: "failed", messageId: null };
    }
    const result = await this.client.emails.send({
      from: this.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
    }, { idempotencyKey: message.idempotencyKey });
    if (result.error || !result.data) return { status: "failed", messageId: null };
    return { status: "sent", messageId: result.data.id };
  }
}

export function createEmailProvider(
  environment: ServerEnvironment = getServerEnvironment(),
): EmailProvider {
  if (environment.EMAIL_PROVIDER === "disabled") {
    return new DisabledEmailProvider();
  }

  if (environment.EMAIL_PROVIDER === "resend") {
    return new ResendEmailProvider(
      environment.RESEND_API_KEY!,
      environment.EMAIL_FROM,
      environment.VERCEL_ENV === "production" ? "" : environment.EMAIL_RECIPIENT_ALLOWLIST,
    );
  }

  return new LocalSmtpEmailProvider(
    environment.LOCAL_SMTP_HOST,
    environment.LOCAL_SMTP_PORT,
    environment.EMAIL_FROM,
  );
}
