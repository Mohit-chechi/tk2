import { RateLimit } from '@/lib/models';
import { connectDB } from '@/lib/db';

export async function checkRateLimit(key: string, action: string, limit: number, windowSeconds: number): Promise<boolean> {
  await connectDB();

  const now = new Date();
  const expiresAt = new Date(now.getTime() + windowSeconds * 1000);

  try {
    // Attempt to increment the count
    const result = await RateLimit.findOneAndUpdate(
      { key, action },
      { 
        $inc: { count: 1 },
        $setOnInsert: { expiresAt } 
      },
      { upsert: true, new: true }
    );

    if (result && result.count > limit) {
      return false; // Rate limit exceeded
    }

    return true; // Allowed
  } catch (error: any) {
    // Handle potential duplicate key errors gracefully during concurrent upserts
    if (error.code === 11000) {
       // Retry once on duplicate key
       const retryResult = await RateLimit.findOneAndUpdate(
        { key, action },
        { $inc: { count: 1 } },
        { new: true }
      );
      if (retryResult && retryResult.count > limit) return false;
      return true;
    }
    console.error('Rate limit error:', error);
    // Fail open if database errors out, or you could fail closed. Let's fail open to not block users.
    return true; 
  }
}
