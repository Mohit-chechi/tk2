import { Resend } from 'resend';

export async function sendPasswordResetEmail(toEmail: string, resetUrl: string): Promise<boolean> {
  const provider = process.env.EMAIL_PROVIDER || 'console';

  if (provider === 'console') {
    console.log(`\n\n[DEV EMAIL] Password reset for ${toEmail}:\n${resetUrl}\n\n`);
    return true;
  }

  if (provider === 'resend') {
    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.EMAIL_FROM || 'noreply@talherikissan.com';

    if (!apiKey) {
      console.error('Resend API key not configured.');
      return false;
    }

    const resend = new Resend(apiKey);

    try {
      const { data, error } = await resend.emails.send({
        from: `Talheri Kissan <${fromEmail}>`,
        to: toEmail,
        subject: 'Reset your password - Talheri Kissan',
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
            <h2 style="color: #1a1a1a;">Password Reset</h2>
            <p style="color: #333; line-height: 1.5;">
              We received a request to reset your password for your Talheri Kissan account. 
              Click the button below to choose a new password.
            </p>
            <div style="margin: 30px 0;">
              <a href="${resetUrl}" style="background-color: #FF7722; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Reset Password</a>
            </div>
            <p style="color: #666; font-size: 14px; line-height: 1.5;">
              If you didn't request this, you can safely ignore this email. This link will expire in 20 minutes.
            </p>
          </div>
        `
      });

      if (error) {
        console.error('Resend send error:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Resend request failed:', err);
      return false;
    }
  }

  return false;
}
