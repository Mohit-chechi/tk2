import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use — Talheri Kissan',
  description: 'Terms of Use of Talheri Kissan. Learn the rules for placing order requests, manual call verification timelines, product differences, and anti-spam penalties.',
};

export default function TermsOfUsePage() {
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <h1 className="section-heading" style={{ textAlign: 'center' }}>Terms of Use</h1>
        <p className="section-subtext" style={{ textAlign: 'center', marginBottom: 48 }}>
          Last Updated: June 18, 2026
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, fontSize: 'var(--text-base)', color: 'var(--mid)', lineHeight: 1.8 }}>
          
          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-card)', padding: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              1. Acceptance of Terms
            </h2>
            <p>
              Welcome to the <strong>Talheri Kissan</strong> online store, operated by <strong>Talheri Kissan Food Processing</strong>. By accessing our website, browsing our product catalog, or submitting order requests, you agree to comply with and be bound by the terms and conditions outlined below. If you do not agree, please do not use this site.
            </p>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              2. Order Requests & No Online Payment
            </h2>
            <p>
              All orders placed on this website are considered **Order Requests** and do not represent a final purchase transaction. <strong>We do not collect payments or process credit cards/UPI online through this site.</strong> Placing an order represents an expression of interest to buy, which must be verified and confirmed manually off-site.
            </p>
          </div>

          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-card)', padding: 28, borderLeft: '4px solid var(--amber)' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              3. Mandatory 1-Hour Call Verification
            </h2>
            <p>
              To keep our fresh batch workflow moving efficiently, we enforce a strict verification process:
            </p>
            <p style={{ marginTop: 10, fontWeight: 600, color: 'var(--dark)' }}>
              Within 1 hour of submitting your order request on this site, our team will call your provided mobile phone number to confirm your order details, payment preferences, and delivery options.
            </p>
            <p style={{ marginTop: 10 }}>
              <strong>Important Notice:</strong> You must answer this verification call. If we cannot reach you or if you do not confirm your order details during the call within 1 hour, your order request will be considered **automatically cancelled**.
            </p>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              4. Product Classification & Information
            </h2>
            <p>
              We pride ourselves on offering healthy, traditional foods. Please note that:
            </p>
            <ul style={{ marginLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>Not all products listed on this website are organic.</li>
              <li>Each product is explicitly categorized and labeled on its details page as either <strong>"100% Organic"</strong>, <strong>"Desi (Traditional)"</strong>, or <strong>"Chemical-Free"</strong>.</li>
              <li>It is the customer's responsibility to review these labels and read descriptions before placing order requests.</li>
            </ul>
          </div>

          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-card)', padding: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--danger)', marginBottom: 14 }}>
              5. Zero Tolerance for Spam & Abuse
            </h2>
            <p>
              Our manual order verification requires time and care from our farming community. We have a zero-tolerance policy for platform abuse:
            </p>
            <ul style={{ marginLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>Submitting mock/fake orders, entering incorrect or inactive phone numbers, or repeatedly canceling verified orders is strictly forbidden.</li>
              <li>Any user found misusing our ordering leniency will face immediate account termination and a permanent IP ban.</li>
              <li>We reserve the right to seek damages or legal penalties under the <strong>Indian Information Technology Act, 2000</strong> and consumer fraud regulations for intentional spamming or fake orders.</li>
            </ul>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              6. Governing Law & Contact Info
            </h2>
            <p>
              These Terms of Use are governed by and construed in accordance with the laws of India. Any disputes arising from using this website will be subject to the exclusive jurisdiction of the courts of Haryana/Punjab.
            </p>
            <p style={{ marginTop: 12 }}>
              If you have any questions or require support, please contact us at:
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
