import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { QUEUE_NAMES } from '@versport/shared';
import type { Job } from 'bullmq';
import nodemailer, { type Transporter } from 'nodemailer';

export interface EmailJobData {
  to: string;
  fullName?: string;
  activationUrl?: string;
  resetUrl?: string;
  expiresInHours?: number;
  expiresInMinutes?: number;
}

interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

/**
 * Transactional Email Processor (SRS-IF-INT-04, DEC-SEC-001 Option A, FR-13.2)
 * Sends One-Time Activation & Password Reset links (TTL <= 24h) via SMTP (Mailpit/Prod) or Resend API.
 * Never logs raw tokens or signed action URLs.
 */
@Processor(QUEUE_NAMES.EMAILS)
export class EmailProcessor extends WorkerHost implements OnModuleDestroy {
  private readonly logger = new Logger(EmailProcessor.name);
  private readonly emailFrom: string;
  private readonly resendApiKey: string | undefined;
  private transporter: Transporter | null = null;

  constructor(private readonly configService: ConfigService) {
    super();
    this.emailFrom = this.configService.get<string>(
      'EMAIL_FROM',
      'Versport Platform <noreply@versport.local>',
    );
    const key = this.configService.get<string>('RESEND_API_KEY')?.trim();
    this.resendApiKey = key || undefined;
  }

  onModuleDestroy(): void {
    if (this.transporter) {
      this.transporter.close();
      this.transporter = null;
    }
  }

  async process(job: Job<EmailJobData>): Promise<void> {
    const data = job.data;
    if (!data?.to || typeof data.to !== 'string') {
      throw new Error(`Email job ${job.id} (${job.name}) is missing recipient address`);
    }

    const rendered = this.renderTemplate(job.name, data);

    if (this.resendApiKey) {
      await this.sendViaResend(data.to, rendered);
    } else {
      await this.sendViaSmtp(data.to, rendered);
    }

    this.logger.log(`Sent transactional email (${job.name}) for job ${job.id}`);
  }

  private renderTemplate(jobName: string, data: EmailJobData): RenderedEmail {
    const safeName = this.escapeHtml(data.fullName?.trim() || 'ผู้ใช้งาน');

    if (jobName === 'account-activation') {
      if (!data.activationUrl) {
        throw new Error('Missing activationUrl for account-activation email');
      }
      const hours = data.expiresInHours ?? 24;
      const safeUrl = this.escapeHtml(data.activationUrl);
      return {
        subject: '[Versport] เปิดใช้งานบัญชีและตั้งรหัสผ่านของคุณ',
        text: [
          `สวัสดีคุณ ${data.fullName?.trim() || 'ผู้ใช้งาน'}`,
          '',
          'คุณได้รับเชิญให้เข้าใช้งานระบบ Versport Platform',
          `กรุณาเปิดลิงก์ด้านล่างเพื่อตั้งรหัสผ่าน (ลิงก์ใช้ได้ครั้งเดียวและหมดอายุภายใน ${hours} ชั่วโมง):`,
          data.activationUrl,
          '',
          'หากคุณไม่ได้ร้องขอรายการนี้ สามารถละเว้นอีเมลฉบับนี้ได้',
        ].join('\n'),
        html: [
          `<p>สวัสดีคุณ <strong>${safeName}</strong>,</p>`,
          '<p>คุณได้รับเชิญให้เข้าใช้งานระบบ <strong>Versport Platform</strong></p>',
          `<p>กรุณาคลิกลิงก์ด้านล่างเพื่อตั้งรหัสผ่านและเปิดใช้งานบัญชี (ใช้ได้ครั้งเดียวภายใน ${hours} ชั่วโมง):</p>`,
          `<p><a href="${safeUrl}">เปิดใช้งานบัญชี Versport</a></p>`,
          '<p style="color:#64748b;font-size:12px;">หากคุณไม่ได้ร้องขอรายการนี้ สามารถละเว้นอีเมลฉบับนี้ได้</p>',
        ].join(''),
      };
    }

    if (jobName === 'password-reset') {
      if (!data.resetUrl) {
        throw new Error('Missing resetUrl for password-reset email');
      }
      const minutes = data.expiresInMinutes ?? 60;
      const safeUrl = this.escapeHtml(data.resetUrl);
      return {
        subject: '[Versport] คำขอตั้งรหัสผ่านใหม่ (Password Reset)',
        text: [
          `สวัสดีคุณ ${data.fullName?.trim() || 'ผู้ใช้งาน'}`,
          '',
          'เราได้รับคำขอตั้งรหัสผ่านใหม่สำหรับบัญชี Versport ของคุณ',
          `กรุณาเปิดลิงก์ด้านล่างเพื่อตั้งรหัสผ่านใหม่ (ลิงก์ใช้ได้ครั้งเดียวและหมดอายุภายใน ${minutes} นาที):`,
          data.resetUrl,
          '',
          'หากคุณไม่ได้ร้องขอรายการนี้ กรุณาละเว้นอีเมลฉบับนี้',
        ].join('\n'),
        html: [
          `<p>สวัสดีคุณ <strong>${safeName}</strong>,</p>`,
          '<p>เราได้รับคำขอตั้งรหัสผ่านใหม่สำหรับบัญชี <strong>Versport Platform</strong> ของคุณ</p>',
          `<p>กรุณาคลิกลิงก์ด้านล่างเพื่อตั้งรหัสผ่านใหม่ (ใช้ได้ครั้งเดียวภายใน ${minutes} นาที):</p>`,
          `<p><a href="${safeUrl}">ตั้งรหัสผ่านใหม่</a></p>`,
          '<p style="color:#64748b;font-size:12px;">หากคุณไม่ได้ร้องขอรายการนี้ กรุณาละเว้นอีเมลฉบับนี้</p>',
        ].join(''),
      };
    }

    throw new Error(`Unsupported email job type: ${jobName}`);
  }

  private async sendViaSmtp(to: string, rendered: RenderedEmail): Promise<void> {
    const transporter = this.getOrCreateTransporter();
    await transporter.sendMail({
      from: this.emailFrom,
      to,
      subject: rendered.subject,
      text: rendered.text,
      html: rendered.html,
    });
  }

  private async sendViaResend(to: string, rendered: RenderedEmail): Promise<void> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: this.emailFrom,
          to: [to],
          subject: rendered.subject,
          text: rendered.text,
          html: rendered.html,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Resend API responded with HTTP ${response.status}`);
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  private getOrCreateTransporter(): Transporter {
    if (!this.transporter) {
      const host = this.configService.get<string>('SMTP_HOST', 'localhost');
      const port = Number(this.configService.get<string>('SMTP_PORT', '1025'));
      const secure =
        String(this.configService.get<string>('SMTP_SECURE', 'false')).toLowerCase() === 'true';
      const user = this.configService.get<string>('SMTP_USER')?.trim();
      const pass = this.configService.get<string>('SMTP_PASS')?.trim();

      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        connectionTimeout: 5000,
        greetingTimeout: 5000,
        socketTimeout: 10000,
        ...(user && pass ? { auth: { user, pass } } : {}),
      });
    }
    return this.transporter;
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}
