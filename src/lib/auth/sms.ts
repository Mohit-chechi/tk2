export async function sendOtp(phone: string): Promise<boolean> {
  const provider = process.env.SMS_PROVIDER || 'console';

  if (provider === 'console') {
    console.log(`\n\n[DEV SMS] Sending OTP to ${phone}. (Mocked)\n\n`);
    return true;
  }

  if (provider === 'msg91') {
    const authKey = process.env.MSG91_AUTH_KEY;
    const templateId = process.env.MSG91_TEMPLATE_ID;
    
    if (!authKey || !templateId) {
      console.error('MSG91 credentials not configured.');
      return false;
    }

    // MSG91 SendOTP API: https://docs.msg91.com/otp/sendotp
    // Strip leading '+' for MSG91 usually
    const cleanPhone = phone.replace('+', ''); 

    try {
      const response = await fetch(`https://control.msg91.com/api/v5/otp?template_id=${templateId}&mobile=${cleanPhone}`, {
        method: 'POST',
        headers: {
          'authkey': authKey,
          'Content-Type': 'application/json'
        }
      });
      const data = await response.json();
      if (data.type === 'success') return true;
      console.error('MSG91 send error:', data);
      return false;
    } catch (err) {
      console.error('MSG91 request failed:', err);
      return false;
    }
  }

  return false;
}

export async function verifyOtp(phone: string, otp: string): Promise<boolean> {
  const provider = process.env.SMS_PROVIDER || 'console';

  if (provider === 'console') {
    console.log(`[DEV SMS] Verifying OTP ${otp} for ${phone}. (Always succeeds in dev)`);
    // Mock OTP logic for dev: any 6-digit OTP works
    return otp.length === 6 && /^\d+$/.test(otp);
  }

  if (provider === 'msg91') {
    const authKey = process.env.MSG91_AUTH_KEY;
    if (!authKey) return false;

    const cleanPhone = phone.replace('+', ''); 

    try {
      const response = await fetch(`https://control.msg91.com/api/v5/otp/verify?otp=${otp}&mobile=${cleanPhone}`, {
        method: 'GET',
        headers: {
          'authkey': authKey
        }
      });
      const data = await response.json();
      if (data.type === 'success') return true;
      if (data.type === 'error' && data.message === 'OTP not match') return false;
      console.error('MSG91 verify error:', data);
      return false;
    } catch (err) {
      console.error('MSG91 request failed:', err);
      return false;
    }
  }

  return false;
}
