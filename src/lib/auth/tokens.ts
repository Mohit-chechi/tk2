import crypto from 'crypto';
import { PasswordResetToken, User } from '@/lib/models';
import { connectDB } from '@/lib/db';

export function generateResetToken(): string {
  return crypto.randomBytes(32).toString('hex');
}

export function hashResetToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export async function createPasswordReset(userId: string): Promise<string> {
  await connectDB();
  
  // Invalidate any existing tokens for this user
  await PasswordResetToken.deleteMany({ userId });

  const token = generateResetToken();
  const tokenHash = hashResetToken(token);
  
  // Expire in 20 minutes
  const expiresAt = new Date(Date.now() + 20 * 60 * 1000);

  await PasswordResetToken.create({
    userId,
    tokenHash,
    expiresAt,
  });

  return token;
}

export async function consumePasswordReset(token: string, newPasswordHash: string): Promise<boolean> {
  await connectDB();
  
  const tokenHash = hashResetToken(token);
  
  const resetTokenDoc = await PasswordResetToken.findOne({
    tokenHash,
    expiresAt: { $gt: new Date() },
    usedAt: { $exists: false }
  });

  if (!resetTokenDoc) {
    return false;
  }

  // Mark token as used
  resetTokenDoc.usedAt = new Date();
  await resetTokenDoc.save();

  // Update user password and authVersion
  await User.updateOne(
    { _id: resetTokenDoc.userId },
    { 
      $set: { password: newPasswordHash },
      $inc: { authVersion: 1 } // Invalidate existing sessions
    }
  );

  return true;
}
