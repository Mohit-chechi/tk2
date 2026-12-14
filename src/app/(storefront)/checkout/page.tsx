'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { buildWhatsAppMessage, calculatePrice } from '@/lib/utils';
import { MapPin, Package, MessageCircle, Check, AlertTriangle, ChevronRight, Plus, CheckCircle2 } from 'lucide-react';

type Step = 'address' | 'review' | 'whatsapp';

interface Address {
  _id?: string;
  fullName: string;
  phone: string;
  houseNo: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  directions: string;
}

const EMPTY_ADDRESS: Address = {
  fullName: '', phone: '', houseNo: '', street: '',
  landmark: '', city: '', state: '', pincode: '', directions: '',
};

export default function CheckoutPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { items, estimatedTotal, clearCart } = useCart();

  const [step, setStep] = useState<Step>('address');
  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS);
  const [errors, setErrors] = useState<Partial<Address>>({});
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [pincodeLoading, setPincodeLoading] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);

  // Saved addresses integration
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [isAddNew, setIsAddNew] = useState(false);
  const [saveNewAddress, setSaveNewAddress] = useState(true);
  const [fetchingAddresses, setFetchingAddresses] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth?next=/checkout');
    }
  }, [status, router]);

  // Redirect if cart is empty
  useEffect(() => {
    if (status !== 'loading' && items.length === 0 && !orderId) {
      router.push('/products');
    }
  }, [items, status, orderId, router]);

  // Load saved addresses on auth success
  useEffect(() => {
    async function loadSavedAddresses() {
      if (status !== 'authenticated') return;
      try {
        const res = await fetch('/api/users/me/addresses');
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setSavedAddresses(data);
          const def = data.find((a: any) => a.isDefault);
          if (def) {
            setSelectedAddressId(def._id || '');
            setAddress(def);
          } else {
            setSelectedAddressId(data[0]._id || '');
            setAddress(data[0]);
          }
          setIsAddNew(false);
        } else {
          setIsAddNew(true);
        }
      } catch (err) {
        setIsAddNew(true);
      }
      setFetchingAddresses(false);
    }
    loadSavedAddresses();
  }, [status]);

  // Auto-fill city/state from pincode (India Post API)
  async function handlePincodeChange(pincode: string) {
    setAddress(a => ({ ...a, pincode }));
    if (!/^\d{6}$/.test(pincode)) return;

    setPincodeLoading(true);
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
      const data = await res.json();
      if (data[0]?.Status === 'Success' && data[0].PostOffice?.length > 0) {
        const po = data[0].PostOffice[0];
        setAddress(a => ({ ...a, city: po.District, state: po.State }));
      }
    } catch {}
    setPincodeLoading(false);
  }

  function validateAddress(): boolean {
    const errs: Partial<Address> = {};
    if (!address.fullName.trim() || address.fullName.length < 2) errs.fullName = 'Enter your full name';
    if (!/^[6-9]\d{9}$/.test(address.phone)) errs.phone = 'Enter valid 10-digit mobile number';
    if (!address.houseNo.trim()) errs.houseNo = 'Enter house/flat number';
    if (!address.street.trim()) errs.street = 'Enter street/lane';
    if (!address.city.trim()) errs.city = 'Enter city';
    if (!address.state.trim()) errs.state = 'Enter state';
    if (!/^\d{6}$/.test(address.pincode)) errs.pincode = 'Enter valid 6-digit pincode';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleAddressStepSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isAddNew && selectedAddressId) {
      setStep('review');
      return;
    }

    if (!validateAddress()) return;

    // If "save address" checkbox is checked, save it to user profile
    if (saveNewAddress) {
      setLoading(true);
      try {
        const res = await fetch('/api/users/me/addresses', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...address, isDefault: savedAddresses.length === 0 }),
        });
        if (res.ok) {
          const data = await res.json();
          setSavedAddresses(data);
          const added = data[data.length - 1];
          if (added) {
            setSelectedAddressId(added._id || '');
            setAddress(added);
            setIsAddNew(false);
          }
        }
      } catch (err) {
        console.error('Failed to save address to profile:', err);
      }
      setLoading(false);
    }
    
    setStep('review');
  }

  function handleSelectSavedAddress(addr: Address) {
    setSelectedAddressId(addr._id || '');
    setAddress(addr);
    setIsAddNew(false);
  }

  function handleSelectAddNew() {
    setSelectedAddressId('');
    setAddress(EMPTY_ADDRESS);
    setIsAddNew(true);
  }

  async function handlePlaceOrder() {
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map(i => ({ productId: i.productId, quantity: i.quantity })),
          address,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to place order. Please try again.');
        setLoading(false);
        return;
      }

      setOrderId(data.orderId);
      setStep('whatsapp');
    } catch {
      alert('Network error. Please check your connection and try again.');
    }
    setLoading(false);
  }

  function handleWhatsAppRedirect() {
    const order = {
      orderId,
      customerName: address.fullName,
      customerPhone: address.phone,
      items: items.map(i => ({
        name: i.name,
        quantity: i.quantity,
        unit: i.unitType === 'weight' ? 'g' : 'pcs',
        priceAtOrder: i.pricePerUnit,
        unitSizeAtOrder: i.unitSize,
        subtotal: calculatePrice(i.pricePerUnit, i.unitSize, i.quantity),
      })),
      estimatedTotal,
      address,
    };
    const url = buildWhatsAppMessage(order);
    clearCart();
    router.push(`/order-confirmed?id=${orderId}`);
    window.open(url, '_blank');
  }

  const STEPS: { key: Step; icon: typeof MapPin; label: string }[] = [
    { key: 'address',  icon: MapPin,         label: 'Address'  },
    { key: 'review',   icon: Package,         label: 'Review'   },
    { key: 'whatsapp', icon: MessageCircle,   label: 'WhatsApp' },
  ];

  const stepIndex = STEPS.findIndex(s => s.key === step);

  if (status === 'loading') {
    return (
      <div className="text-center py-xl">
        <div className="skeleton" style={{ width: '200px', height: '20px', margin: '0 auto' }} />
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: '900px' }}>
        <h1 className="section-heading mb-lg">Checkout</h1>

        {/* Progress Bar */}
        <div className="checkout-progress flex-align-center mb-xl" style={{ gap: 0 }}>
          {STEPS.map((s, i) => {
            const done    = i < stepIndex;
            const current = i === stepIndex;
            return (
              <div key={s.key} className="checkout-progress-step flex-align-center" style={{ flex: i < STEPS.length - 1 ? 1 : 'none' }}>
                <div className="flex-center flex-column" style={{ gap: '6px' }}>
                  <div className={`checkout-progress-circle ${done ? 'done' : current ? 'current' : 'pending'}`}>
                    {done ? <Check size={18} /> : <s.icon size={18} />}
                  </div>
                  <span className={`checkout-progress-label ${done ? 'done' : current ? 'current' : 'pending'}`}>
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`checkout-progress-line ${done ? 'done' : 'pending'}`} />
                )}
              </div>
            );
          })}
        </div>

        <div className={`checkout-grid ${step === 'whatsapp' ? 'whatsapp-active' : ''}`}>
          {/* Main Panel */}
          <div className="glass-panel checkout-main animate-fade-in-up">
            {/* ─ STEP 1: Address ─ */}
            {step === 'address' && (
              <form onSubmit={handleAddressStepSubmit}>
                <h2 className="font-bold text-xl mb-lg">
                  Delivery Address
                </h2>

                {/* Saved addresses options */}
                {!fetchingAddresses && savedAddresses.length > 0 && (
                  <div className="mb-lg">
                    <p className="text-xs font-bold text-grey mb-sm" style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Select a Saved Address
                    </p>
                    
                    <div className="flex-column gap-sm">
                      {savedAddresses.map((addr: any) => (
                        <div
                          key={addr._id}
                          onClick={() => handleSelectSavedAddress(addr)}
                          className={`address-select-card ${selectedAddressId === addr._id && !isAddNew ? 'active' : ''}`}
                        >
                          <input
                            type="radio"
                            name="checkout-address"
                            checked={selectedAddressId === addr._id && !isAddNew}
                            onChange={() => handleSelectSavedAddress(addr)}
                            style={{ marginTop: '4px', accentColor: 'var(--amber)' }}
                          />
                          <div className="text-sm text-mid" style={{ lineHeight: 1.5 }}>
                            <span className="font-bold text-dark mb-xs w-full" style={{ display: 'block' }}>
                              {addr.fullName} · {addr.phone} ({addr.label})
                            </span>
                            {addr.houseNo}, {addr.street}{addr.landmark && `, near ${addr.landmark}`}, {addr.city}, {addr.state} — {addr.pincode}
                          </div>
                        </div>
                      ))}
                      
                      <div
                        onClick={handleSelectAddNew}
                        className={`address-select-card dashed ${isAddNew ? 'active' : ''} flex-align-center`}
                      >
                        <input
                          type="radio"
                          name="checkout-address"
                          checked={isAddNew}
                          onChange={handleSelectAddNew}
                          style={{ accentColor: 'var(--amber)' }}
                        />
                        <span className="text-sm font-semibold text-dark flex-align-center gap-xs">
                          <Plus size={16} /> Add a New Delivery Address
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Manual Form (renders if isAddNew or if user has no saved addresses) */}
                {isAddNew && (
                  <div className="flex-column gap-md">
                    {[
                      { name: 'fullName',  label: 'Full Name',    type: 'text', required: true, autoComplete: 'name', autoCorrect: 'off', spellCheck: false },
                      { name: 'phone',     label: 'Mobile Number',type: 'tel',  required: true, placeholder: '10-digit number', autoComplete: 'tel', inputMode: 'tel' as const },
                      { name: 'houseNo',   label: 'House / Flat / Door No. & Building', type: 'text', required: true },
                      { name: 'street',    label: 'Street / Lane / Locality', type: 'text', required: true },
                      { name: 'landmark',  label: 'Landmark (optional)', type: 'text' },
                      { name: 'pincode',   label: 'Pincode',      type: 'text', required: true, placeholder: '6-digit pincode', autoComplete: 'postal-code', inputMode: 'numeric' as const, pattern: '[0-9]*' },
                      { name: 'city',      label: 'City',         type: 'text', required: true, autoComplete: 'address-level2' },
                      { name: 'state',     label: 'State',        type: 'text', required: true, autoComplete: 'address-level1' },
                      { name: 'directions',label: 'Directions (optional)', type: 'text', placeholder: 'Near temple, behind park...' },
                    ].map(field => {
                      const f = field as any;
                      return (
                        <div className="form-group" key={f.name}>
                          <label className={`form-label${f.required ? ' required' : ''}`} htmlFor={`field-${f.name}`}>
                            {f.label}
                          </label>
                          {f.name === 'pincode' ? (
                            <div className="flex-align-center gap-xs">
                              <input
                                id={`field-${f.name}`}
                                className={`form-input${errors[f.name as keyof Address] ? ' error' : ''}`}
                                type="text" maxLength={6}
                                value={address.pincode}
                                placeholder={f.placeholder}
                                onChange={e => handlePincodeChange(e.target.value)}
                                autoComplete={f.autoComplete}
                                inputMode={f.inputMode}
                                pattern={f.pattern}
                              />
                              {pincodeLoading && <span className="text-xs text-grey">Loading…</span>}
                            </div>
                          ) : (
                            <input
                              id={`field-${f.name}`}
                              className={`form-input${errors[f.name as keyof Address] ? ' error' : ''}`}
                              type={f.type}
                              placeholder={f.placeholder}
                              value={address[f.name as keyof Address]}
                              onChange={e => setAddress(a => ({ ...a, [f.name]: e.target.value }))}
                              aria-describedby={errors[f.name as keyof Address] ? `err-${f.name}` : undefined}
                              autoComplete={f.autoComplete}
                              autoCorrect={f.autoCorrect}
                              spellCheck={f.spellCheck}
                              inputMode={f.inputMode}
                            />
                          )}
                          {errors[f.name as keyof Address] && (
                            <span id={`err-${f.name}`} className="form-error">
                              <AlertTriangle size={11} /> {errors[f.name as keyof Address]}
                            </span>
                          )}
                        </div>
                      );
                    })}

                    <div className="flex-align-center gap-xs" style={{ margin: '8px 0 16px' }}>
                      <input
                        id="save-checkout-address"
                        type="checkbox"
                        checked={saveNewAddress}
                        onChange={e => setSaveNewAddress(e.target.checked)}
                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                      />
                      <label htmlFor="save-checkout-address" className="text-sm text-mid" style={{ cursor: 'pointer' }}>
                        Save this address to my profile
                      </label>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className={`btn btn-primary btn-full mt-sm ${loading ? 'btn-loading' : ''}`}
                >
                  {loading ? '' : <span className="flex-align-center gap-xs">Review Order <ChevronRight size={16} /></span>}
                </button>
              </form>
            )}

            {/* ─ STEP 2: Review ─ */}
            {step === 'review' && (
              <div>
                <h2 className="font-bold text-xl mb-lg">
                  Review Your Order
                </h2>

                {/* Items */}
                <div className="mb-lg">
                  {items.map(item => {
                    const sub = calculatePrice(item.pricePerUnit, item.unitSize, item.quantity);
                    const unit = item.unitType === 'weight' ? 'g' : 'pcs';
                    return (
                      <div key={item.productId} className="flex-between-center text-sm py-sm" style={{ borderBottom: '1px solid var(--border)' }}>
                        <span className="font-semibold text-dark">{item.name}</span>
                        <span className="text-grey">{item.quantity}{unit}</span>
                        <span className="font-bold text-amber-dark">₹{Math.round(sub)}</span>
                      </div>
                    );
                  })}
                  <div className="flex-between-center font-bold py-md">
                    <span>Estimated Total</span>
                    <span className="text-amber-dark text-xl">₹{Math.round(estimatedTotal)}</span>
                  </div>
                </div>

                {/* Address summary */}
                <div className="text-sm mb-lg" style={{ background: 'var(--cream)', borderRadius: '10px', padding: '16px' }}>
                  <div className="font-bold mb-xs flex-align-center gap-xs">
                    <MapPin size={14} className="text-amber-dark" /> Delivery Address
                    <button onClick={() => setStep('address')} className="text-amber-dark font-semibold text-xs" style={{ marginLeft: 'auto' }}>
                      Edit
                    </button>
                  </div>
                  <p className="text-mid" style={{ lineHeight: 1.7 }}>
                    {address.fullName} · {address.phone}<br />
                    {address.houseNo}, {address.street}
                    {address.landmark && `, near ${address.landmark}`}<br />
                    {address.city}, {address.state} — {address.pincode}
                    {address.directions && <><br /><MapPin size={12} className="text-amber-dark" style={{ display: 'inline', verticalAlign: 'middle', marginRight: '4px' }} /> {address.directions}</>}
                  </p>
                </div>

                <div className="text-xs mb-lg flex gap-xs" style={{ background: 'rgba(217, 93, 26, 0.08)', borderRadius: '10px', padding: '14px', color: 'var(--amber-dark)', border: '1px solid rgba(217, 93, 26, 0.15)' }}>
                  <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>Payment (COD / UPI) is confirmed directly with the seller on WhatsApp. The estimated total shown is approximate — final price is confirmed by the seller.</span>
                </div>

                {/* Legal agreement checkbox */}
                <div className="flex-between-start mb-lg" style={{ gap: '10px' }}>
                  <input
                    id="agree-legal"
                    type="checkbox"
                    checked={agreeToTerms}
                    onChange={e => setAgreeToTerms(e.target.checked)}
                    style={{ width: '16px', height: '16px', cursor: 'pointer', marginTop: '2px', accentColor: 'var(--amber)' }}
                  />
                  <label htmlFor="agree-legal" className="text-xs text-mid" style={{ cursor: 'pointer', lineHeight: 1.5 }}>
                    I agree that my order is a serious purchase request. I agree to the <a href="/terms" target="_blank" className="text-amber-dark font-semibold">Terms of Use</a>, <a href="/privacy" target="_blank" className="text-amber-dark font-semibold">Privacy Policy</a>, and <a href="/refund-policy" target="_blank" className="text-amber-dark font-semibold">Refund & Cancellation Policy</a> of Talheri Kissan. I understand the owner will call me within 1 hour to verify details, and if I do not answer, my order will be cancelled.
                  </label>
                </div>

                <div className="flex-align-center gap-md">
                  <button onClick={() => setStep('address')} className="btn btn-outline" style={{ flex: 1 }}>
                    ← Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    className={`btn btn-primary ${loading ? 'btn-loading' : ''}`}
                    disabled={loading || !agreeToTerms}
                    style={{ flex: 2 }}
                  >
                    {loading ? '' : 'Place Order →'}
                  </button>
                </div>
              </div>
            )}

            {/* ─ STEP 3: WhatsApp ─ */}
            {step === 'whatsapp' && (
              <div className="text-center py-sm">
                <div className="flex-center mb-md">
                  <CheckCircle2 size={56} style={{ color: 'var(--success)' }} />
                </div>
                <h2 className="section-heading mb-xs">
                  Order Placed!
                </h2>
                <p className="text-grey mb-xs">
                  Your order <strong className="text-amber-dark font-bold">#{orderId}</strong> has been saved.
                </p>
                <p className="text-mid text-sm container-narrow mb-xl text-center" style={{ lineHeight: 1.6 }}>
                  Now send your order to us on WhatsApp so we can confirm it, discuss delivery, and arrange payment.
                </p>
                <button onClick={handleWhatsAppRedirect} className="btn btn-whatsapp btn-lg mb-md">
                  <MessageCircle size={18} /> Open WhatsApp →
                </button>
                <p className="text-xs text-grey">
                  This will open WhatsApp with your order details pre-filled.
                </p>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="glass-panel checkout-sidebar animate-fade-in-up stagger-delay-1">
            <h3 className="font-bold mb-md text-sm">Order Summary</h3>
            {items.map(item => {
              const sub = calculatePrice(item.pricePerUnit, item.unitSize, item.quantity);
              const unit = item.unitType === 'weight' ? 'g' : 'pcs';
              return (
                <div key={item.productId} className="flex-between-center mb-xs text-sm">
                  <span className="text-mid">{item.name} ({item.quantity}{unit})</span>
                  <span className="font-semibold">₹{Math.round(sub)}</span>
                </div>
              );
            })}
            <div className="flex-between-center" style={{ borderTop: '1px solid var(--border)', marginTop: '12px', paddingTop: '12px' }}>
              <span className="font-semibold">Est. Total</span>
              <span className="font-bold text-amber-dark text-lg">₹{Math.round(estimatedTotal)}</span>
            </div>
            <p className="text-xs text-grey" style={{ marginTop: '8px' }}>
              Final price confirmed on WhatsApp
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
