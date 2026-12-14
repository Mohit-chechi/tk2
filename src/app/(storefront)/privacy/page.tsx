import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy — Talheri Kissan',
  description: 'Privacy Policy of Talheri Kissan. Learn how we handle and protect your personal data in compliance with India\'s DPDP Act 2023.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <h1 className="section-heading" style={{ textAlign: 'center' }}>Privacy Policy</h1>
        <p className="section-subtext" style={{ textAlign: 'center', marginBottom: 48 }}>
          Last Updated: June 18, 2026
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, fontSize: 'var(--text-base)', color: 'var(--mid)', lineHeight: 1.8 }}>
          
          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-card)', padding: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              1. Our Privacy Commitment
            </h2>
            <p>
              At <strong>Talheri Kissan</strong> (operated by <strong>Talheri Kissan Food Processing</strong>), we respect your privacy and are committed to protecting the personal information you share with us. This Privacy Policy details how we collect, use, store, and safeguard your data when you visit our website, register an account, or submit order requests.
            </p>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              2. Information We Collect
            </h2>
            <p>
              We only collect information that is voluntarily provided by you when registering an account, updating your profile, or submitting order requests at checkout. This includes:
            </p>
            <ul style={{ marginLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li><strong>Contact Details:</strong> Your full name, mobile phone number, and email address.</li>
              <li><strong>Delivery Addresses:</strong> Shipping addresses, landmark indications, city, state, pincode, and custom delivery directions.</li>
              <li><strong>Authentication Data:</strong> Usernames and passwords used to secure your account.</li>
            </ul>
          </div>

          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-card)', padding: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              3. No Financial Data Collection
            </h2>
            <p>
              Our website operates purely on a browse-and-order basis. <strong>We do not collect, process, or store any payment card numbers, UPI PINs, net banking credentials, or wallet logins.</strong> All payment discussions, confirmations, and transactions are resolved manually off-site between you and the owner (via phone call or WhatsApp message).
            </p>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              4. How We Use Your Data
            </h2>
            <p>
              Your personal data is used solely to verify and fulfill your orders:
            </p>
            <ul style={{ marginLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>To contact you via phone call within <strong>1 hour</strong> of your order request submission to clarify details, discuss payment options, and confirm shipping.</li>
              <li>To route order confirmation templates dynamically to your WhatsApp application.</li>
              <li>To print delivery sheets and ship organic/desi food products to your physical address.</li>
              <li>To maintain secure account access.</li>
            </ul>
          </div>

          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-card)', padding: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              5. Data Security & Cryptography
            </h2>
            <p>
              We take administrative and technical security measures to protect your personal details. For instance:
            </p>
            <ul style={{ marginLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li><strong>Password Protection:</strong> All passwords are cryptographically hashed using <code>bcryptjs</code> before database entry. We never store passwords in plain text.</li>
              <li><strong>Data Ownership:</strong> We comply with India's <strong>Digital Personal Data Protection (DPDP) Act, 2023</strong>. We do not sell, rent, or lease customer data lists to any third-party marketing companies.</li>
            </ul>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              6. Contact Us
            </h2>
            <p>
              If you have any questions about this Privacy Policy, your personal data, or wish to request data deletion, please reach out to us at our registered headquarters:
            </p>
            <address style={{ fontStyle: 'normal', color: 'var(--dark)', fontWeight: 600, marginTop: 12, lineHeight: 1.6 }}>
              Talheri Kissan Food Processing<br />
              BTC Bhanu, NH 7, near ITBP,<br />
              Panchkula, Haryana 134118
            </address>
          </div>

        </div>
      </div>
    </div>
  );
}
