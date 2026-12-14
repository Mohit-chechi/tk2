import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { BlogPost } from '@/lib/models';
import { requireAdmin } from '@/lib/auth-guard';

export async function GET(req: NextRequest) {
  try {
    await connectDB();
    const posts = await BlogPost.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json(posts);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to fetch explore posts' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { error, session } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const { mediaUrl, mediaType, caption } = await req.json();

    if (!mediaUrl || !mediaType || !caption) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const post = await BlogPost.create({
      mediaUrl,
      mediaType,
      caption,
    });

    return NextResponse.json(post, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create post' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Missing post ID' }, { status: 400 });
    }

    const deleted = await BlogPost.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ message: 'Post deleted successfully' });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to delete post' }, { status: 500 });
  }
}
