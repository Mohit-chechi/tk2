import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { Settings, AuditLog } from '@/lib/models';
import { requireAdmin } from '@/lib/auth-guard';

export async function PATCH(req: NextRequest) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const updates = await req.json();

    // Only allow safe keys to be updated
    const ALLOWED = ['shopName', 'shopPhone', 'shopWhatsApp', 'weeklyNoticeHeadline', 'weeklyNoticeSubtitle', 'announcementText'];
    const sanitized: Record<string, any> = {};
    for (const key of ALLOWED) {
      if (updates[key] !== undefined) sanitized[key] = updates[key];
    }

    if (sanitized.weeklyNoticeHeadline !== undefined) {
      sanitized.weeklyNoticeUpdatedAt = new Date();
    }

    const settings = await Settings.findByIdAndUpdate(
      'global',
      { $set: sanitized },
      { new: true, upsert: true }
    );

    await AuditLog.create({
      action: 'settings_updated',
      adminId: (session!.user as any).id,
      adminEmail: session!.user?.email,
      targetType: 'settings',
      changes: sanitized,
    });

    return NextResponse.json(settings);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
