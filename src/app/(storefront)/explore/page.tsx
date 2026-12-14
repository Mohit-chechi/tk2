'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Camera, Compass, Heart, MessageCircle, X, Play, Volume2, VolumeX, Loader } from 'lucide-react';

interface BlogPost {
  _id: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption: string;
  likesCount: number;
  createdAt: string;
}

export default function ExploreBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const res = await fetch('/api/explore');
        if (res.ok) {
          const data = await res.json();
          setPosts(data);
        }
      } catch (err) {
        console.error('Failed to load explore blog posts', err);
      } finally {
        setLoading(false);
      }
    }
    fetchPosts();
  }, []);

  if (loading) {
    return (
      <div className="explore-loading-container">
        <Loader size={36} className="animate-spin" style={{ color: 'var(--amber)' }} />
        <p>Gathering fresh stories from the farm...</p>
      </div>
    );
  }

  return (
    <div className="explore-container">
      {/* Editorial Header */}
      <div className="explore-header">
        <span className="explore-tagline">
          <Compass size={14} className="inline mr-1" />
          FARM DIARIES
        </span>
        <h1 className="explore-title font-headline">Explore Talheri Kissan</h1>
        <p className="explore-desc">
          Step into our sugarcane fields, organic kitchens, and heritage farms. See how we produce pure, handmade goodness every week.
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="explore-empty-state card-tonal-shift">
          <Camera size={48} style={{ color: 'var(--grey-light)', margin: '0 auto 16px' }} />
          <h3 className="font-headline" style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--dark)' }}>No posts shared yet</h3>
          <p style={{ color: 'var(--grey)', marginTop: 8 }}>Check back soon for photos and videos from our kitchens and organic farm!</p>
        </div>
      ) : (
        /* Asymmetric Masonry Grid */
        <div className="explore-masonry-grid">
          {posts.map((post) => (
            <div
              key={post._id}
              onClick={() => {
                setActivePost(post);
                setMuted(true);
              }}
              className="explore-post-card group"
            >
              {/* Media Container */}
              <div className="explore-media-wrapper">
                {post.mediaType === 'video' ? (
                  <div className="relative w-full h-full min-h-[260px] max-h-[420px] overflow-hidden bg-black">
                    <video
                      src={post.mediaUrl}
                      className="w-full h-full object-cover"
                      muted
                      loop
                      playsInline
                      autoPlay
                    />
                    <div className="absolute top-4 right-4 bg-black/40 p-1.5 rounded-full text-white">
                      <Play size={14} fill="white" />
                    </div>
                  </div>
                ) : (
                  <div className="relative w-full overflow-hidden bg-gray-100">
                    {/* Standard Image with proportional sizing */}
                    <img
                      src={post.mediaUrl}
                      alt={post.caption}
                      className="w-full h-auto object-cover max-h-[500px]"
                      loading="lazy"
                    />
                  </div>
                )}

                {/* Hover Details Overlay */}
                <div className="explore-hover-overlay">
                  <div className="flex items-center gap-6 text-white font-bold font-headline">
                    <div className="flex items-center gap-1.5">
                      <Heart size={18} fill="white" />
                      <span>{post.likesCount || 0}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Caption Preview */}
              <div className="explore-card-details">
                <p className="explore-card-caption line-clamp-2">{post.caption}</p>
                <span className="explore-card-date">
                  {new Date(post.createdAt).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Frosted Glass Active Post Modal */}
      {activePost && (
        <div className="explore-modal-overlay" onClick={() => setActivePost(null)}>
          <div className="explore-modal-content glassmorphism" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setActivePost(null)}
              className="explore-modal-close-btn"
              aria-label="Close details"
            >
              <X size={20} />
            </button>

            <div className="explore-modal-layout">
              {/* Left Column: Media */}
              <div className="explore-modal-media-pane">
                {activePost.mediaType === 'video' ? (
                  <div className="relative w-full h-full min-h-[350px] bg-black flex items-center justify-center">
                    <video
                      src={activePost.mediaUrl}
                      className="w-full h-full max-h-[70vh] object-contain"
                      autoPlay
                      loop
                      playsInline
                      muted={muted}
                      key={activePost._id}
                    />
                    <button
                      onClick={() => setMuted((m) => !m)}
                      className="absolute bottom-4 right-4 bg-black/60 p-2.5 rounded-full text-white hover:bg-black/80 transition-colors"
                      aria-label={muted ? 'Unmute video' : 'Mute video'}
                    >
                      {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>
                  </div>
                ) : (
                  <div className="relative w-full h-full min-h-[350px] bg-gray-50 flex items-center justify-center">
                    <img
                      src={activePost.mediaUrl}
                      alt={activePost.caption}
                      className="max-w-full max-h-[70vh] object-contain"
                    />
                  </div>
                )}
              </div>

              {/* Right Column: Details */}
              <div className="explore-modal-details-pane">
                <div className="explore-modal-details-inner">
                  <div className="explore-author-header">
                    <div className="explore-author-avatar font-headline">TK</div>
                    <div>
                      <p className="explore-author-name font-headline">Talheri Kissan</p>
                      <p className="explore-author-sub">Store Owner · Organic Farms</p>
                    </div>
                  </div>

                  <div className="explore-modal-caption-wrapper">
                    <p className="explore-modal-caption">{activePost.caption}</p>
                  </div>

                  <div className="explore-modal-footer">
                    <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-auto">
                      <div className="flex items-center gap-2 text-gray-800">
                        <Heart size={20} style={{ color: 'var(--amber)' }} />
                        <span className="font-bold font-headline">{activePost.likesCount || 0} likes</span>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(activePost.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
