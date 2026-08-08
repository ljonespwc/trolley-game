import "server-only";

import nodemailer from "nodemailer";

import { getServerEnvironment, type ServerEnvironment } from "../env/config";

export type EmailMessage = Readonly<{
  to: string;
  subject: string;
  text: string;
}>;

export type EmailSendResult = Readonly<{
  status: "sent" | "disabled";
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
    });

    return { status: "sent", messageId: result.messageId };
  }
}

export function createEmailProvider(
  environment: ServerEnvironment = getServerEnvironment(),
): EmailProvider {
  if (environment.EMAIL_PROVIDER === "disabled") {
    return new DisabledEmailProvider();
  }

  return new LocalSmtpEmailProvider(
    environment.LOCAL_SMTP_HOST,
    environment.LOCAL_SMTP_PORT,
    environment.EMAIL_FROM,
  );
}
