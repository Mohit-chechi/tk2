import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shipping & Delivery Policy — Talheri Kissan',
  description: 'Shipping & Delivery Policy of Talheri Kissan. Learn about manual shipping rate agreements, batch dispatch, and delivery timelines.',
};

export default function ShippingPolicyPage() {
  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 760 }}>
        <h1 className="section-heading" style={{ textAlign: 'center' }}>Shipping & Delivery Policy</h1>
        <p className="section-subtext" style={{ textAlign: 'center', marginBottom: 48 }}>
          Last Updated: June 18, 2026
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 32, fontSize: 'var(--text-base)', color: 'var(--mid)', lineHeight: 1.8 }}>
          
          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-card)', padding: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              1. Shipping Process
            </h2>
            <p>
              At <strong>Talheri Kissan</strong>, we prepare our products (jaggery, sweets, and flours) in fresh, manual weekly batches. Because we follow a direct-to-consumer manual fulfillment flow, shipping details are arranged personally:
            </p>
            <p style={{ marginTop: 10 }}>
              All order requests placed on our website must go through our <strong>1-hour verification call</strong>. During this phone call, we will confirm your exact shipping address, calculate the shipping charges based on your location and total package weight, and confirm the final total with you.
            </p>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              2. Processing & Dispatch Timeline
            </h2>
            <p>
              Because our food items are prepared fresh to order, our dispatch timeline reflects this care:
            </p>
            <ul style={{ marginLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li>Orders are prepared and packaged within <strong>2 to 3 business days</strong> following your manual call confirmation.</li>
              <li>Once shipped, we will send a notification message or courier tracking code to your registered mobile number via WhatsApp.</li>
            </ul>
          </div>

          <div style={{ background: 'var(--cream)', borderRadius: 'var(--radius-card)', padding: 28 }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              3. Delivery Timelines
            </h2>
            <p>
              We deliver across India using reliable third-party courier services. Standard transit times after dispatch are:
            </p>
            <ul style={{ marginLeft: 20, marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <li><strong>Within Haryana, Punjab & Delhi NCR:</strong> 3 to 5 business days.</li>
              <li><strong>Rest of India:</strong> 5 to 7 business days.</li>
            </ul>
            <p style={{ marginTop: 10, fontSize: 'var(--text-xs)', color: 'var(--grey)' }}>
              Note: Delivery times are estimates. Actual transit speeds are subject to logistics service constraints, weather, or local holidays.
            </p>
          </div>

          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--dark)', marginBottom: 14 }}>
              4. Dispatch Location
            </h2>
            <p>
              All shipments are packaged and dispatched directly from our registered food processing facility:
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
