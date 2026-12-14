'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, MessageCircle, Package, ClipboardList, AlertCircle, Leaf } from 'lucide-react';
import { buildWhatsAppMessage } from '@/lib/utils';

const STATUS_FILTERS = ['all', 'placed', 'acknowledged', 'fulfilled', 'cancelled'] as const;

export default function CustomerOrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'placed' | 'acknowledged' | 'fulfilled' | 'cancelled'>('all');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/auth?next=/account/orders');
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== 'authenticated') return;
    setLoading(true);
    const q = filter !== 'all' ? `?status=${filter}&limit=50` : '?limit=50';
    fetch(`/api/orders${q}`)
      .then(r => r.json())
      .then(d => {
        setOrders(d.orders || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [status, filter]);

  if (status === 'loading') {
    return (
      <div className="section" style={{ textAlign: 'center', color: 'var(--grey)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, justifyContent: 'center', minHeight: '40vh' }}>
        <Leaf className="animate-spin-slow" size={32} style={{ color: 'var(--amber)' }} />
        <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>Loading...</span>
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

  const STATUS_LABELS: Record<string, string> = {
    placed: 'Placed (New)',
    acknowledged: 'Acknowledged',
    fulfilled: 'Fulfilled',
    cancelled: 'Cancelled',
  };

  function handleResend(order: any) {
    const formattedOrder = {
      orderId: order.orderId,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      items: order.items.map((i: any) => ({
        name: i.name,
        quantity: i.quantity,
        unit: i.unit,
        priceAtOrder: i.priceAtOrder,
        unitSizeAtOrder: i.unitSizeAtOrder,
        subtotal: i.subtotal,
      })),
      estimatedTotal: order.estimatedTotal,
      address: order.address,
    };
    const url = buildWhatsAppMessage(formattedOrder);
    window.open(url, '_blank');
  }

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 720 }}>
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <Link href="/account" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--grey)', marginBottom: 8, fontSize: 'var(--text-sm)' }}>
            <ArrowLeft size={14} /> Back to Account
          </Link>
          <h1 className="section-heading">My Order History</h1>
          <p className="section-subtext">View details and check the status of your past orders</p>
        </div>

        {/* Filter Pills */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 16, marginBottom: 20 }}>
          {STATUS_FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`tab-btn${filter === f ? ' active' : ''}`}
              style={{
                border: '1px solid var(--border)',
                borderRadius: 20,
                padding: '6px 16px',
                background: filter === f ? 'var(--amber-pale)' : 'var(--white)',
                fontSize: 'var(--text-xs)',
                textTransform: 'capitalize',
                whiteSpace: 'nowrap'
              }}
            >
              {f === 'all' ? 'All Orders' : f}
            </button>
          ))}
        </div>

        {/* Orders List */}
        <div className="admin-card" style={{ padding: 20 }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: 100, borderRadius: 8 }} />)}
            </div>
          ) : orders.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--grey)' }}>
              <Package size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <p>No orders found matching the filter.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {orders.map((order: any) => (
                <div key={order._id} style={{
                  border: '1px solid var(--border)',
                  borderRadius: 12,
                  padding: '16px 20px',
                  background: 'var(--white)',
                }}>
                  {/* Top Row: Order ID and Date */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                    <div>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--grey)', display: 'block', textTransform: 'uppercase', letterSpacing: 0.5 }}>Order ID</span>
                      <strong style={{ color: 'var(--amber)', fontFamily: 'monospace', fontSize: 'var(--text-sm)' }}>
                        #{order.orderId}
                      </strong>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--grey)', display: 'block', textTransform: 'uppercase', letterSpacing: 0.5 }}>Date</span>
                      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--dark)' }}>
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })}
                      </span>
                    </div>
                  </div>

                  {/* Middle Row: Items preview */}
                  <div style={{ margin: '14px 0', padding: '12px 14px', background: 'var(--cream)', borderRadius: 8 }}>
                    <div style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--grey)', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 6 }}>
                      Items
                    </div>
                    <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 4, fontSize: 'var(--text-sm)' }}>
                      {order.items.map((i: any, idx: number) => (
                        <li key={idx} style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--mid)' }}>{i.name} ({i.quantity}{i.unit})</span>
                          <span style={{ fontWeight: 600 }}>₹{Math.round(i.subtotal)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Bottom Row: Total and Action Buttons */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 12, paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                    <div>
                      <span style={{
                        fontSize: 'var(--text-xs)',
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: 12,
                        background: `${STATUS_COLORS[order.status]}12`,
                        color: STATUS_COLORS[order.status]
                      }}>
                        {STATUS_LABELS[order.status]}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--grey)', display: 'block' }}>Estimated Total</span>
                        <strong style={{ fontSize: 'var(--text-lg)', color: 'var(--dark)' }}>₹{Math.round(order.estimatedTotal)}</strong>
                      </div>
                      
                      {order.status === 'placed' && (
                        <button
                          onClick={() => handleResend(order)}
                          className="btn btn-whatsapp btn-sm"
                          style={{ gap: 6, minHeight: 'auto', padding: '8px 14px' }}
                          title="Resend this order to the seller on WhatsApp"
                        >
                          <MessageCircle size={14} /> Resend
                        </button>
                      )}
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
