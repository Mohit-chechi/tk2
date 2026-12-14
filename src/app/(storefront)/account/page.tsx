'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ClipboardList, Package, MapPin, LogOut, Leaf } from 'lucide-react';
import { signOut } from 'next-auth/react';

export default function AccountPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/auth?next=/account');
  }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    fetch('/api/orders?limit=10')
      .then(r => r.json())
      .then(d => { setOrders(d.orders || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [status]);

  if (status === 'loading') {
    return (
      <div className="section flex-center flex-column text-center gap-md text-grey" style={{ minHeight: '40vh' }}>
        <Leaf className="animate-spin-slow text-amber-dark" size={32} />
        <span className="text-sm font-semibold">Loading...</span>
      </div>
    );
  }

  if (!session) return null;

  const STATUS_COLORS: Record<string, string> = {
    placed: '#f59e0b',
    acknowledged: '#3b82f6',
    fulfilled: '#10b981',
    cancelled: '#ef4444',
  };

  return (
    <div className="section">
      <div className="container container-narrow">
        {/* Header */}
        <div className="flex-between-start mb-lg flex-wrap gap-md">
          <div>
            <h1 className="section-heading mb-xs">My Account</h1>
            <p className="text-grey text-sm">
              {session.user?.email}
            </p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="btn btn-outline btn-sm"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>

        {/* My Orders */}
        <div className="admin-card">
          <h2 className="font-bold text-lg mb-md flex-align-center gap-xs">
            <ClipboardList size={18} className="text-amber-dark" /> My Orders
          </h2>

          {loading ? (
            <div className="flex-column gap-sm">
              {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 70, borderRadius: 8 }} />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-lg text-grey">
              <Package size={36} className="mb-sm" style={{ margin: '0 auto', opacity: 0.4 }} />
              <p className="mb-md">No orders yet!</p>
              <Link href="/products" className="btn btn-primary">Start Shopping →</Link>
            </div>
          ) : (
            <div className="flex-column gap-md">
              {orders.map((order: any) => (
                <div key={order._id} className="order-item-card">
                  <div>
                    <div className="font-bold text-amber-dark text-sm" style={{ fontFamily: 'monospace' }}>
                      #{order.orderId}
                    </div>
                    <div className="text-xs text-grey" style={{ marginTop: 2 }}>
                      {order.items.length} item{order.items.length !== 1 ? 's' : ''} ·{' '}
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-dark">
                      ₹{Math.round(order.estimatedTotal)}
                    </div>
                    <div className="text-xs font-semibold" style={{
                      marginTop: 4,
                      color: STATUS_COLORS[order.status] || 'var(--grey)',
                    }}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
