import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST || "sandbox.smtp.mailtrap.io",
  port: Number(process.env.MAILTRAP_PORT) || 2525,
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

export async function sendOtpEmail(email: string, otp: string) {
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Kode OTP Verifikasi - Pijat.In</title>
      <style>
        body {
          margin: 0;
          padding: 0;
          background-color: #f4f6f8;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          color: #333333;
        }
        .container {
          max-width: 500px;
          margin: 30px auto;
          background-color: #ffffff;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
          border: 1px solid #eef2f5;
        }
        .header {
          background-color: #0b5e54;
          padding: 28px 20px;
          text-align: center;
        }
        .logo {
          font-size: 26px;
          font-weight: 800;
          color: #ffffff;
          letter-spacing: 0.5px;
        }
        .body {
          padding: 32px 24px;
          text-align: center;
        }
        .title {
          font-size: 20px;
          font-weight: 700;
          color: #1a202c;
          margin-bottom: 12px;
        }
        .desc {
          font-size: 14px;
          color: #718096;
          line-height: 1.6;
          margin-bottom: 24px;
        }
        .otp-box {
          display: inline-block;
          background-color: #f0fdf4;
          border: 2px dashed #0b5e54;
          border-radius: 12px;
          padding: 16px 36px;
          font-size: 32px;
          font-weight: 800;
          color: #0b5e54;
          letter-spacing: 8px;
          margin-bottom: 24px;
        }
        .warning {
          font-size: 13px;
          color: #e53e3e;
          background-color: #fff5f5;
          border-radius: 8px;
          padding: 10px;
          margin-bottom: 20px;
        }
        .footer {
          background-color: #f9fafb;
          padding: 16px;
          text-align: center;
          font-size: 12px;
          color: #a0aec0;
          border-top: 1px solid #edf2f7;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">Pijat.in</div>
        </div>
        <div class="body">
          <h2 class="title">Verifikasi Akun Baru</h2>
          <p class="desc">
            Halo! Gunakan kode One-Time Password (OTP) di bawah ini untuk menyelesaikan pendaftaran akun Anda di <strong>Pijat.in</strong>.
          </p>
          <div class="otp-box">${otp}</div>
          <div class="warning">
            ⏰ <strong>Masa berlaku: 5 Menit</strong>.<br/>
            Jangan berikan kode ini kepada siapa pun, termasuk pihak Pijat.in.
          </div>
          <p class="desc" style="font-size: 12px; margin-bottom: 0;">
            Jika Anda tidak merasa melakukan pendaftaran, silakan abaikan email ini.
          </p>
        </div>
        <div class="footer">
          &copy; ${new Date().getFullYear()} Pijat.in. Semua hak dilindungi.
        </div>
      </div>
    </body>
    </html>
  `;

  // If Mailtrap credentials are not configured yet, log OTP in dev mode
  if (!process.env.MAILTRAP_USER || !process.env.MAILTRAP_PASS) {
    console.warn(`[OTP DEV SIMULATION] Mailtrap credentials missing. OTP for ${email}: ${otp}`);
    return {
      simulated: true,
      messageId: "dev-simulated-id",
    };
  }

  return await transporter.sendMail({
    from: `"Pijat.In Support" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `${otp} adalah Kode Verifikasi Pijat.in Anda`,
    html: htmlContent,
  });
}

