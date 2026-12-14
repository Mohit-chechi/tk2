import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Refund & Cancellation Policy — Talheri Kissan',
  description: 'Refund & Cancellation Policy of Talheri Kissan. Learn about food product returns rules, cancellation policies, and transit damage replacements.',
};

export default function RefundPolicyPage() {
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <h1 className="section-heading" style={{ textAlign: 'center' }}>Refund & Cancellation Policy</h1>
        <p className="section-subtext" style={{ textAlign: 'center', marginBottom: 48 }}>
          Last Updated: June 18, 2026
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, fontSize: 'var(--text-base)', color: 'var(--mid)', lineHeight: 1.8 }}>
          
          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-card)', padding: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              1. Policy Overview
            </h2>
            <p>
              Thank you for purchasing traditional and organic foods from <strong>Talheri Kissan</strong>. As a farm-to-table business managed by <strong>Talheri Kissan Food Processing</strong>, we make all our products in small, fresh weekly batches. Due to the fresh and perishable nature of our products, we enforce strict refund and cancellation guidelines to preserve hygiene and food safety.
            </p>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              2. Order Cancellations
            </h2>
            <p>
              Since all products are packaged and shipped fresh on demand, cancellations must be handled early:
            </p>
            <ul style={{ marginLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>You may request order cancellation at any time before shipment, including during your mandatory <strong>1-hour verification call</strong>.</li>
              <li>Once you have confirmed the order request on the phone call and the package is prepared or handed over to our courier partners, <strong>no cancellations can be processed</strong>.</li>
            </ul>
          </div>

          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-card)', padding: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              3. Returns (Perishable Food Items)
            </h2>
            <p>
              To maintain absolute health, safety, and quality standards for all our customers, <strong>we do not accept returns or exchanges for food items</strong> (such as block jaggery, jaggery powder, sweets, or flours) once delivery has been completed.
            </p>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              4. Damaged, Tampered, or Wrong Shipments
            </h2>
            <p>
              We want you to receive our foods in perfect condition. In the rare event that your order arrives damaged, tampered with, or if you receive the wrong product:
            </p>
            <ul style={{ marginLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>Please contact our customer support team via phone or WhatsApp within <strong>24 hours of delivery</strong>.</li>
              <li>You must provide clear photographs or video evidence of the damaged package/products and mention your <strong>Order ID</strong>.</li>
              <li>Once verified, we will arrange for a free replacement package to be shipped immediately, or process a manual refund (via UPI or Bank Transfer) if preferred.</li>
            </ul>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              5. Refund Timeline
            </h2>
            <p>
              Approved manual refunds are initiated within <strong>24 to 48 hours</strong> of verification and sent directly via UPI transfer or bank account transfer as chosen by the customer.
            </p>
            <p style={{ marginTop: 16 }}>
              For queries or to report damaged deliveries, please contact us at:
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
