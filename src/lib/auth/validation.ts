import { z } from 'zod';
import { parsePhoneNumberWithError, ParseError } from 'libphonenumber-js';

export const RegisterSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128),
  turnstileToken: z.string().optional(),
});

export const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export const SendOtpSchema = z.object({
  phone: z.string().trim().refine(val => {
    try {
      const pn = parsePhoneNumberWithError(val, 'IN');
      return pn.isValid();
    } catch (e) {
      return false;
    }
  }, { message: 'Invalid phone number' }),
  turnstileToken: z.string().optional(),
});

export const VerifyOtpSchema = z.object({
  phone: z.string().trim().refine(val => {
    try {
      const pn = parsePhoneNumberWithError(val, 'IN');
      return pn.isValid();
    } catch (e) {
      return false;
    }
  }, { message: 'Invalid phone number' }),
  otp: z.string().length(6).regex(/^\d+$/),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  turnstileToken: z.string().optional(),
});

export const ResetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(128),
});

export function normalizePhone(raw: string, defaultCountry: any = 'IN'): string {
  try {
    const pn = parsePhoneNumberWithError(raw, defaultCountry);
    return pn.number.toString(); // E.164 format: +919876543210
  } catch (e) {
    return raw; // Fallback, though validation should catch it first
  }
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}
