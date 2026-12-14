// ─────────────────────────────────────────────────────────────────────────────
// SERVER-ONLY utilities — imports mongoose, never import this from client code
// ─────────────────────────────────────────────────────────────────────────────
import { Counter } from '@/lib/models';
import { connectDB } from '@/lib/db';

/** Generate a unique, sequential, atomic order ID like ORD-20260612-0001 */
export async function generateOrderId(): Promise<string> {
  await connectDB();
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, ''); // "20260612"
  const counterId = `order_counter_${today}`;

  const counter = await Counter.findOneAndUpdate(
    { _id: counterId },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return `ORD-${today}-${String(counter.seq).padStart(4, '0')}`;
}
