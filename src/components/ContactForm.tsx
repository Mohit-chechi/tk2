'use client';

import { useState } from 'react';
import { Mail, Phone, MapPin, Leaf, Sparkles, Coins, Send, Check } from 'lucide-react';

interface ContactFormProps {
  shopWhatsApp: string;
}

export default function ContactForm({ shopWhatsApp }: ContactFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !subject || !message) return;

    // Construct the WhatsApp deep link
    const text = `🌿 *New Query from Website Contact Form*
----------------------------------------
*Name:* ${name}
*Email:* ${email}
*Subject:* ${subject}
*Message:* ${message}`;

    const waLink = `https://wa.me/${shopWhatsApp}?text=${encodeURIComponent(text)}`;
    
    // Open WhatsApp
    window.open(waLink, '_blank');
    
    // Show success state
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="contact-grid-container">
      {/* Left Column: Form */}
      <div className="contact-form-container">
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '40px 0', animation: 'scaleIn 0.3s ease' }}>
            <div style={{
              width: 60, height: 60, borderRadius: '50%', backgroundColor: 'rgba(94, 169, 59, 0.1)',
              color: 'var(--contact-green)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px'
            }}>
              <Check size={32} />
            </div>
            <h3 style={{ fontFamily: 'var(--contact-font-heading)', fontSize: 'var(--text-lg)', fontWeight: 700, marginBottom: 8 }}>
              Query Prepared!
            </h3>
            <p style={{ color: 'var(--contact-text-mid)', fontSize: 'var(--text-sm)', marginBottom: 24, lineHeight: 1.6 }}>
              We have opened WhatsApp to send your message directly to the owner. Please send the message in WhatsApp to get a reply.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="contact-submit-btn"
              style={{ minHeight: 'auto' }}
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="contact-form-row-2col">
              <div className="form-group">
                <label className="contact-input-label" htmlFor="name">
                  Your Name <span>*</span>
                </label>
                <input
                  id="name"
                  type="text"
                  required
                  placeholder="Ex. Aarav Sharma"
                  className="contact-input-field"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="contact-input-label" htmlFor="email">
                  Email <span>*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  placeholder="Ex. aarav@example.com"
                  className="contact-input-field"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="contact-input-label" htmlFor="subject">
                Subject <span>*</span>
              </label>
              <input
                id="subject"
                type="text"
                required
                placeholder="Enter Subject"
                className="contact-input-field"
                value={subject}
                onChange={e => setSubject(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="contact-input-label" htmlFor="message">
                Your Message <span>*</span>
              </label>
              <textarea
                id="message"
                required
                placeholder="Enter here.."
                className="contact-input-field contact-textarea-field"
                value={message}
                onChange={e => setMessage(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="contact-submit-btn"
              disabled={!name || !email || !subject || !message}
            >
              <Send size={14} /> Send Message via WhatsApp
            </button>
          </form>
        )}
      </div>

      {/* Right Column: Contact Details */}
      <div className="contact-info-column">
        <div>
          <div className="contact-info-eyebrow">
            <span style={{ display: 'inline-block', width: 12, height: 1.5, backgroundColor: 'var(--contact-green)' }}></span>
            CONTACT US
          </div>
          <h2 className="contact-info-heading">
            Get In Touch With Us!
          </h2>
          <p className="contact-info-desc">
            Have questions about our organic jaggery, traditional sweets, flours, or delivery? We are a farm-to-table cooperative. Feel free to send us a query or reach out via WhatsApp/Call. We are happy to clarify any doubts!
          </p>
        </div>

        <div className="contact-info-list">
          {/* Phone */}
          <div className="contact-info-item">
            <div className="contact-info-icon-wrapper">
              <Phone size={18} />
            </div>
            <div className="contact-info-text-wrapper">
              <span className="contact-info-item-title">Phone & WhatsApp</span>
              <span className="contact-info-item-value">
                <a href={`https://wa.me/${shopWhatsApp}`} target="_blank" rel="noopener noreferrer">
                  +{shopWhatsApp.startsWith('91') ? '' : '+'}{shopWhatsApp}
                </a>
              </span>
            </div>
          </div>

          {/* Email */}
          <div className="contact-info-item">
            <div className="contact-info-icon-wrapper">
              <Mail size={18} />
            </div>
            <div className="contact-info-text-wrapper">
              <span className="contact-info-item-title">Email Address</span>
              <span className="contact-info-item-value">
                <a href="mailto:info@talherikissan.com">info@talherikissan.com</a>
              </span>
            </div>
          </div>

          {/* Address */}
          <div className="contact-info-item">
            <div className="contact-info-icon-wrapper">
              <MapPin size={18} />
            </div>
            <div className="contact-info-text-wrapper">
              <span className="contact-info-item-title">Registered Office</span>
              <span className="contact-info-item-value">
                Talheri Kissan Food Processing<br />
                BTC Bhanu, NH 7, near ITBP,<br />
                Panchkula, Haryana 134118
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
