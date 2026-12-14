import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us — Talheri Kissan',
  description: 'Learn about Talheri Kissan — a small family farm making pure organic jaggery and handmade sweets in Talheri Village, Punjab.',
};

export default function AboutPage() {
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 1000 }}>
        <h1 className="section-heading animate-fade-in-up" style={{ textAlign: 'center' }}>Our Story</h1>
        <p className="section-subtext animate-fade-in-up" style={{ textAlign: 'center', marginBottom: 48 }}>
          From a small village in Punjab, to your kitchen table.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
          {/* Who We Are & How We Make It Side-by-Side Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 32, fontSize: 'var(--text-base)', color: 'var(--mid)', lineHeight: 1.9 }} className="animate-fade-in-up">
            
            {/* Who We Are */}
            <div className="glass-panel" style={{ padding: 32, borderRadius: 'var(--radius-card)' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', color: 'var(--dark)', marginBottom: 16 }}>
                🌾 Who We Are
              </h2>
              <p>
                Talheri Kissan is a small family-run farm based in <strong>Talheri Village, Punjab, India</strong>.
                We have been making jaggery and traditional sweets the old way for generations —
                using organic sugarcane, stone grinders, and iron kadhai. No machines. No shortcuts.
              </p>
            </div>

            {/* How We Make It */}
            <div className="glass-panel" style={{ padding: 32, borderRadius: 'var(--radius-card)' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', color: 'var(--dark)', marginBottom: 16 }}>
                🤲 How We Make It
              </h2>
              <p>
                Every batch of our khand jaggery is made fresh — the sugarcane juice is slowly boiled
                in a traditional iron kadhai, cooled naturally, and hand-packed. No preservatives.
                No artificial colouring. No chemicals of any kind.
              </p>
              <p style={{ marginTop: 16 }}>
                Our sweets — besan barfi, til ladoo, coconut barfi — are made in small batches every week
                using the same jaggery we produce on the farm, pure desi ghee, and stone-ground flours.
              </p>
            </div>

          </div>

          {/* Watch Our Story Video Grid Section */}
          <div className="glass-panel animate-fade-in-up stagger-delay-1" style={{ padding: 32, display: 'flex', flexDirection: 'column', gap: 40 }}>
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', color: 'var(--dark)', marginBottom: 12 }}>
                🎬 Watch Our Story & News Coverage
              </h2>
              <p style={{ color: 'var(--grey)', fontSize: 'var(--text-sm)', maxWidth: 600, margin: '0 auto', lineHeight: 1.6 }}>
                See our traditional jaggery and organic food processing in action, as covered by various news channels. Click the play button on any video below to watch.
              </p>
            </div>
            
            <div className="about-videos-grid">
              
              {/* Video 1: Rashtriya Kadam News (Facebook) */}
              <div className="about-video-card">
                <h3 className="about-video-card-title">🌾 Organic Processing Tour</h3>
                <p className="about-video-card-desc">Rashtriya Kadam News covers our traditional village production, showing how we process pure organic jaggery and sweets.</p>
                <div className="about-video-wrapper">
                  <iframe 
                    src="https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Freel%2F853536403896098&show_text=false&width=640" 
                    className="about-video-iframe"
                    scrolling="no" 
                    frameBorder="0" 
                    allowFullScreen={true}
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  ></iframe>
                </div>
              </div>

              {/* Video 2: Farming Documentary (YouTube) */}
              <div className="about-video-card">
                <h3 className="about-video-card-title">🎥 Traditional Jaggery Making</h3>
                <p className="about-video-card-desc">Watch the complete journey of sugarcane from our Punjab fields to boiling in open kadhai and hand-rolling by local farmers.</p>
                <div className="about-video-wrapper">
                  <iframe 
                    src="https://www.youtube.com/embed/gh5p8PfjqVc?modestbranding=1&rel=0" 
                    className="about-youtube-iframe"
                    scrolling="no" 
                    frameBorder="0" 
                    allowFullScreen={true}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  ></iframe>
                </div>
              </div>

              {/* Video 3: Food Processing Special (Facebook) */}
              <div className="about-video-card">
                <h3 className="about-video-card-title">🍯 Desi Nirogi Gur & Shakkar</h3>
                <p className="about-video-card-desc">A special feature on our chemically free, traditional sweet-making processes and our direct-to-customer farm model.</p>
                <div className="about-video-wrapper">
                  <iframe 
                    src="https://www.facebook.com/plugins/video.php?href=https%3A%2F%2Fwww.facebook.com%2Fwatch%2F%3Fv%3D466784592265404&show_text=false&width=640" 
                    className="about-video-iframe"
                    scrolling="no" 
                    frameBorder="0" 
                    allowFullScreen={true}
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                  ></iframe>
                </div>
              </div>

            </div>
          </div>

          {/* Why We Started */}
          <div className="glass-panel animate-fade-in-up stagger-delay-2" style={{ padding: 32, borderRadius: 'var(--radius-card)' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', color: 'var(--dark)', marginBottom: 16 }}>
              💬 Why We Started This Website
            </h2>
            <p style={{ fontSize: 'var(--text-base)', color: 'var(--mid)', lineHeight: 1.9 }}>
              We wanted to make our products visible to people across India who care about what they eat —
              people who want real jaggery, not the chemically refined kind sold in markets.
              This website lets you see what we make, ask us questions, and start an order directly.
            </p>
          </div>

          <div style={{ textAlign: 'center', paddingTop: 16 }} className="animate-fade-in-up stagger-delay-3">
            <Link href="/products" className="btn btn-primary btn-lg">Shop Our Products →</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
