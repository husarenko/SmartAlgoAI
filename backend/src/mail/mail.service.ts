import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.MAIL_PORT || '587'),
      secure: process.env.MAIL_SECURE === 'true',
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });
  }

  async sendWelcomeEmail(to: string, userName: string) {
    const mailOptions = {
      from: '"SmartAlgo AI" <noreply@smartalgo.ai>',
      to,
      subject: 'Ласкаво просимо до SmartAlgo AI! 🚀',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #528BFF;">Вітаємо у SmartAlgo AI, ${userName}!</h2>
          <p>Ми раді, що ви приєдналися до нашої платформи для вивчення алгоритмів.</p>
          <p>Ваш обліковий запис успішно створено. Тепер ви можете:</p>
          <ul>
            <li>Вирішувати алгоритмічні задачі на Python</li>
            <li>Отримувати інтелектуальні підказки на основі аналізу AST</li>
            <li>Прокачувати свій рівень та змагатися у рейтингу</li>
          </ul>
          <p>Бажаємо успіхів у навчанні!</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <small style="color: #888;">Це автоматичне повідомлення, будь ласка, не відповідайте на нього.</small>
        </div>
      `,
    };

    try {
      if (!process.env.MAIL_USER) {
        console.log('--- MAIL DEBUG: Email credentials not set. Logging to console ---');
        console.log(`To: ${to}\nSubject: ${mailOptions.subject}\nBody: ${userName}, welcome!`);
        return;
      }
      await this.transporter.sendMail(mailOptions);
      console.log(`--- MAIL: Welcome email sent to ${to} ---`);
    } catch (error) {
      console.error('--- MAIL ERROR: Failed to send email ---', error);
    }
  }
}
