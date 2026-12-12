import nodemailer from 'nodemailer';
import { RegistrationRecord } from './db';

export async function sendRegistrationConfirmationEmail(reg: RegistrationRecord): Promise<{ success: boolean; simulated?: boolean }> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || 'BIONODE 26 <noreply@bitsathy.ac.in>';

  const subject = `BIONODE ’26 — Registration Received | [${reg.registration_id}]`;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Segoe UI', Helvetica, Arial, sans-serif; background-color: #050811; color: #f0f6ff; margin: 0; padding: 20px; }
        .container { max-width: 650px; margin: 0 auto; background: #0a1128; border: 1px solid #1a93a6; border-radius: 12px; padding: 32px; }
        .header { text-align: center; border-bottom: 1px solid #121829; padding-bottom: 24px; }
        .inst { color: #8899b0; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; margin: 0; }
        .title { color: #00f0ff; font-size: 32px; font-weight: 800; letter-spacing: 3px; margin: 8px 0; }
        .subtitle { color: #0ddfba; font-size: 14px; letter-spacing: 1px; }
        .card { background: #121829; border: 1px solid #1e293b; border-radius: 8px; padding: 24px; margin: 24px 0; }
        .id-badge { background: rgba(0, 240, 255, 0.1); border: 1px solid #00f0ff; color: #00f0ff; font-size: 20px; font-weight: 700; padding: 8px 16px; display: inline-block; border-radius: 6px; letter-spacing: 2px; margin-bottom: 16px; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .item { margin-bottom: 12px; }
        .label { color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
        .val { color: #f0f6ff; font-size: 15px; font-weight: 600; margin-top: 2px; }
        .event-box { background: rgba(13, 223, 186, 0.05); border-left: 4px solid #0ddfba; padding: 16px; border-radius: 4px; margin: 24px 0; }
        .footer { text-align: center; color: #64748b; font-size: 12px; border-top: 1px solid #121829; padding-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <p class="inst">BANNARI AMMAN INSTITUTE OF TECHNOLOGY • BIT SATHY</p>
          <p class="inst">BIOINFORMATICS & DATA ANALYTICS COMMUNITY</p>
          <h1 class="title">BIONODE ’26</h1>
          <p class="subtitle">BIOHEALTH & DIGITAL INNOVATION</p>
        </div>

        <div style="text-align: center; margin-top: 24px;">
          <div class="id-badge">REGISTRATION ID: ${reg.registration_id}</div>
          <h2 style="color: #f0f6ff; margin: 8px 0;">Welcome to BIONODE ’26!</h2>
          <p style="color: #94a3b8; font-size: 14px;">Your team registration has been successfully recorded in our central innovation portal.</p>
        </div>

        <div class="card">
          <div class="item">
            <div class="label">Team Name</div>
            <div class="val">${reg.team_name}</div>
          </div>
          <div class="item">
            <div class="label">Team Leader</div>
            <div class="val">${reg.leader_name} (${reg.leader_register_number}) — ${reg.leader_department}</div>
          </div>
          <div class="item">
            <div class="label">Team Size</div>
            <div class="val">${reg.team_size} Participant(s)</div>
          </div>
          <div class="item">
            <div class="label">Selected Track</div>
            <div class="val" style="color: #00f0ff;">${reg.selected_track}</div>
          </div>
        </div>

        <div class="event-box">
          <h4 style="color: #0ddfba; margin: 0 0 8px 0; text-transform: uppercase; letter-spacing: 1px;">Event Details</h4>
          <p style="margin: 4px 0; color: #f0f6ff;">📅 <strong>Date:</strong> 22 September 2026</p>
          <p style="margin: 4px 0; color: #f0f6ff;">⏰ <strong>Time:</strong> 8:30 AM – 6:30 PM</p>
          <p style="margin: 4px 0; color: #f0f6ff;">📍 <strong>Venue:</strong> Biotechnology Seminar Hall, BIT Sathy</p>
        </div>

        <p style="color: #cbd5e1; font-size: 13px; text-align: center;">
          Please retain your Registration ID (<strong>${reg.registration_id}</strong>) for all future communications and check-in on event day.
        </p>

        <div class="footer">
          <p>© 2026 BIONODE ’26 | Bioinformatics & Data Analytics Community | BIT Sathy</p>
          <p>Tagline: DECODE LIFE. BUILD THE FUTURE.</p>
        </div>
      </div>
    </body>
    </html>
  `;

  if (host && user && pass) {
    try {
      const transporter = nodemailer.createTransport({
        host,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: { user, pass },
      });

      await transporter.sendMail({
        from,
        to: reg.leader_email,
        subject,
        html: htmlContent,
      });

      return { success: true };
    } catch (err) {
      console.error('Failed to dispatch SMTP email:', err);
      // Fallback log
    }
  }

  // Simulated email dispatch log when SMTP env is not provided
  console.log('====================================================');
  console.log(`[CONFIRMATION EMAIL SIMULATION]`);
  console.log(`To: ${reg.leader_email}`);
  console.log(`Subject: ${subject}`);
  console.log(`Registration ID: ${reg.registration_id} | Team: ${reg.team_name}`);
  console.log('====================================================');

  return { success: true, simulated: true };
}
