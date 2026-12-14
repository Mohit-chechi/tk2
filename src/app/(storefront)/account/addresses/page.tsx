'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, MapPin, Plus, Pencil, Trash2, Check, AlertTriangle, Loader, Leaf } from 'lucide-react';

interface Address {
  _id?: string;
  label: 'Home' | 'Work' | 'Other';
  fullName: string;
  phone: string;
  houseNo: string;
  street: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  directions: string;
  isDefault: boolean;
}

const EMPTY_ADDRESS: Address = {
  label: 'Home', fullName: '', phone: '', houseNo: '', street: '',
  landmark: '', city: '', state: '', pincode: '', directions: '', isDefault: false,
};

export default function CustomerAddressesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form state
  const [form, setForm] = useState<Address>(EMPTY_ADDRESS);
  const [errors, setErrors] = useState<Partial<Address>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [pincodeLoading, setPincodeLoading] = useState(false);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/auth?next=/account/addresses');
    }
  }, [status, router]);

  async function fetchAddresses() {
    if (status !== 'authenticated') return;
    try {
      const res = await fetch('/api/users/me/addresses');
      const data = await res.json();
      setAddresses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  useEffect(() => {
    fetchAddresses();
  }, [status]);

  async function handlePincodeChange(pincode: string) {
    setForm(f => ({ ...f, pincode }));
    if (!/^\d{6}$/.test(pincode)) return;

    setPincodeLoading(true);
    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
      const data = await res.json();
      if (data[0]?.Status === 'Success' && data[0].PostOffice?.length > 0) {
        const po = data[0].PostOffice[0];
        setForm(f => ({ ...f, city: po.District, state: po.State }));
      }
    } catch {}
    setPincodeLoading(false);
  }

  function validate(): boolean {
    const errs: Partial<Address> = {};
    if (!form.fullName.trim() || form.fullName.length < 2) errs.fullName = 'Enter full name (min 2 chars)';
    if (!/^[6-9]\d{9}$/.test(form.phone)) errs.phone = 'Enter a valid 10-digit mobile number';
    if (!form.houseNo.trim()) errs.houseNo = 'House number is required';
    if (!form.street.trim()) errs.street = 'Street or Area is required';
    if (!form.city.trim()) errs.city = 'City is required';
    if (!form.state.trim()) errs.state = 'State is required';
    if (!/^\d{6}$/.test(form.pincode)) errs.pincode = 'Enter a valid 6-digit pincode';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaveError('');
    if (!validate()) return;

    setSaving(true);
    try {
      const isEdit = !!editingId;
      const url = '/api/users/me/addresses';
      const method = isEdit ? 'PUT' : 'POST';
      const payload = isEdit ? { ...form, _id: editingId } : form;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to save address');

      setAddresses(data);
      setFormOpen(false);
      setEditingId(null);
      setForm(EMPTY_ADDRESS);
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save address');
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this address?')) return;
    try {
      const res = await fetch(`/api/users/me/addresses?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      setAddresses(data);
    } catch (err: any) {
      alert(err.message || 'Failed to delete address');
    }
  }

  function handleEditClick(addr: Address) {
    setForm(addr);
    setEditingId(addr._id || null);
    setFormOpen(true);
    setErrors({});
    setSaveError('');
  }

  function handleAddNewClick() {
    setForm(EMPTY_ADDRESS);
    setEditingId(null);
    setFormOpen(true);
    setErrors({});
    setSaveError('');
  }

  if (status === 'loading') {
    return (
      <div className="section" style={{ textAlign: 'center', color: 'var(--grey)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, justifyContent: 'center', minHeight: '40vh' }}>
        <Leaf className="animate-spin-slow" size={32} style={{ color: 'var(--amber)' }} />
        <span style={{ fontSize: 'var(--text-sm)', fontWeight: 500 }}>Loading...</span>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="section">
      <div className="container" style={{ maxWidth: 720 }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Link href="/account" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--grey)', marginBottom: 8, fontSize: 'var(--text-sm)' }}>
              <ArrowLeft size={14} /> Back to Account
            </Link>
            <h1 className="section-heading">Saved Addresses</h1>
            <p className="section-subtext">Manage your default and secondary delivery addresses</p>
          </div>
          
          {!formOpen && (
            <button onClick={handleAddNewClick} className="btn btn-primary" style={{ gap: 6 }}>
              <Plus size={16} /> Add New Address
            </button>
          )}
        </div>

        {/* Address Edit/Add Form */}
        {formOpen && (
          <div className="admin-card" style={{ padding: 24, marginBottom: 28 }}>
            <h2 style={{ fontWeight: 700, fontSize: 'var(--text-lg)', marginBottom: 20 }}>
              {editingId ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Pencil size={18} style={{ color: 'var(--amber)' }} /> Edit Address
                </span>
              ) : (
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Plus size={18} style={{ color: 'var(--amber)' }} /> Add New Address
                </span>
              )}
            </h2>
            
            <form onSubmit={handleSubmit}>
              {/* Label options */}
              <div className="form-group">
                <label className="form-label required">Address Label</label>
                <div style={{ display: 'flex', gap: 10 }}>
                  {(['Home', 'Work', 'Other'] as const).map(l => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => setForm(f => ({ ...f, label: l }))}
                      className={`tab-btn${form.label === l ? ' active' : ''}`}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 20,
                        border: '1.5px solid var(--border-mid)',
                        fontSize: 'var(--text-xs)',
                        fontWeight: form.label === l ? 700 : 400,
                        background: form.label === l ? 'var(--amber-pale)' : 'transparent',
                        borderColor: form.label === l ? 'var(--amber)' : 'var(--border-mid)',
                      }}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>

              {/* Form grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label required" htmlFor="addr-name">Full Name</label>
                  <input
                    id="addr-name"
                    className={`form-input${errors.fullName ? ' error' : ''}`}
                    value={form.fullName}
                    onChange={e => setForm(f => ({ ...f, fullName: e.target.value }))}
                    placeholder="Recipient's Name"
                    autoComplete="name"
                    autoCorrect="off"
                    spellCheck={false}
                  />
                  {errors.fullName && <span className="form-error"><AlertTriangle size={11} /> {errors.fullName}</span>}
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label required" htmlFor="addr-phone">Mobile Number</label>
                  <input
                    id="addr-phone"
                    className={`form-input${errors.phone ? ' error' : ''}`}
                    type="tel"
                    value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="10-digit mobile number"
                    autoComplete="tel"
                    inputMode="tel"
                  />
                  {errors.phone && <span className="form-error"><AlertTriangle size={11} /> {errors.phone}</span>}
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label required" htmlFor="addr-house">House / Flat / Door No. & Building</label>
                  <input
                    id="addr-house"
                    className={`form-input${errors.houseNo ? ' error' : ''}`}
                    value={form.houseNo}
                    onChange={e => setForm(f => ({ ...f, houseNo: e.target.value }))}
                    placeholder="Flat No, Floor, Building Name"
                  />
                  {errors.houseNo && <span className="form-error"><AlertTriangle size={11} /> {errors.houseNo}</span>}
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label required" htmlFor="addr-street">Street / Lane / Area</label>
                  <input
                    id="addr-street"
                    className={`form-input${errors.street ? ' error' : ''}`}
                    value={form.street}
                    onChange={e => setForm(f => ({ ...f, street: e.target.value }))}
                    placeholder="Street name, colony, locality"
                  />
                  {errors.street && <span className="form-error"><AlertTriangle size={11} /> {errors.street}</span>}
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label" htmlFor="addr-land">Landmark (optional)</label>
                  <input
                    id="addr-land"
                    className="form-input"
                    value={form.landmark}
                    onChange={e => setForm(f => ({ ...f, landmark: e.target.value }))}
                    placeholder="e.g. Near Blue Water Tank"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label required" htmlFor="addr-pin">Pincode</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      id="addr-pin"
                      className={`form-input${errors.pincode ? ' error' : ''}`}
                      maxLength={6}
                      value={form.pincode}
                      onChange={e => handlePincodeChange(e.target.value)}
                      placeholder="6-digit pincode"
                      autoComplete="postal-code"
                      inputMode="numeric"
                      pattern="[0-9]*"
                    />
                    {pincodeLoading && <Loader size={16} style={{ animation: 'spin 1s linear infinite', color: 'var(--grey)' }} />}
                  </div>
                  {errors.pincode && <span className="form-error"><AlertTriangle size={11} /> {errors.pincode}</span>}
                </div>

                <div className="form-group">
                  <label className="form-label required" htmlFor="addr-city">City</label>
                  <input
                    id="addr-city"
                    className={`form-input${errors.city ? ' error' : ''}`}
                    value={form.city}
                    onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
                    placeholder="City"
                    autoComplete="address-level2"
                  />
                  {errors.city && <span className="form-error"><AlertTriangle size={11} /> {errors.city}</span>}
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label required" htmlFor="addr-state">State</label>
                  <input
                    id="addr-state"
                    className={`form-input${errors.state ? ' error' : ''}`}
                    value={form.state}
                    onChange={e => setForm(f => ({ ...f, state: e.target.value }))}
                    placeholder="State"
                    autoComplete="address-level1"
                  />
                  {errors.state && <span className="form-error"><AlertTriangle size={11} /> {errors.state}</span>}
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label className="form-label" htmlFor="addr-dir">Directions / Delivery Instructions (optional)</label>
                  <textarea
                    id="addr-dir"
                    className="form-input"
                    rows={2}
                    value={form.directions}
                    onChange={e => setForm(f => ({ ...f, directions: e.target.value }))}
                    placeholder="e.g. Green gate, first floor, call on arrival"
                    maxLength={300}
                    style={{ resize: 'vertical' }}
                  />
                </div>

                <div className="form-group" style={{ gridColumn: 'span 2', flexDirection: 'row', alignItems: 'center', gap: 8, margin: '8px 0' }}>
                  <input
                    id="addr-default"
                    type="checkbox"
                    checked={form.isDefault}
                    onChange={e => setForm(f => ({ ...f, isDefault: e.target.checked }))}
                    style={{ width: 16, height: 16, cursor: 'pointer' }}
                  />
                  <label htmlFor="addr-default" style={{ fontSize: 'var(--text-sm)', color: 'var(--mid)', cursor: 'pointer' }}>
                    Set as default delivery address
                  </label>
                </div>
              </div>

              {saveError && (
                <div style={{ color: 'var(--danger)', fontSize: 'var(--text-sm)', background: 'var(--danger-bg)', padding: '10px 12px', borderRadius: 8, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <AlertTriangle size={14} /> {saveError}
                </div>
              )}

              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="btn btn-outline"
                  style={{ flex: 1 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className={`btn btn-primary${saving ? ' btn-loading' : ''}`}
                  style={{ flex: 2 }}
                >
                  {saving ? '' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Addresses List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1, 2].map(i => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 12 }} />)}
            </div>
          ) : addresses.length === 0 ? (
            <div className="admin-card" style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--grey)' }}>
              <MapPin size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <p style={{ marginBottom: 16 }}>No addresses saved yet.</p>
              {!formOpen && (
                <button onClick={handleAddNewClick} className="btn btn-primary">
                  Add Your First Address
                </button>
              )}
            </div>
          ) : (
            addresses.map(addr => (
              <div
                key={addr._id}
                className="admin-card"
                style={{
                  padding: 20,
                  border: addr.isDefault ? '2px solid var(--amber)' : '1px solid var(--border)',
                  background: 'var(--white)',
                  position: 'relative'
                }}
              >
                {/* Labels and tags */}
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
                  <span className="badge badge-outline-amber" style={{ fontSize: 10, padding: '3px 8px', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={10} /> {addr.label}
                  </span>
                  {addr.isDefault && (
                    <span className="badge badge-amber" style={{ fontSize: 10, padding: '3px 8px' }}>
                      Default Address
                    </span>
                  )}
                  
                  {/* Actions column on right */}
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => handleEditClick(addr)}
                      className="btn-icon-hover"
                      style={{ color: 'var(--grey)' }}
                      aria-label={`Edit address ${addr.fullName}`}
                      title="Edit Address"
                    >
                      <Pencil size={15} />
                    </button>
                    {!addr.isDefault && (
                      <button
                        onClick={() => handleDelete(addr._id || '')}
                        style={{ color: 'var(--danger)' }}
                        aria-label={`Delete address ${addr.fullName}`}
                        title="Delete Address"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Details */}
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--mid)', lineHeight: 1.6 }}>
                  <p style={{ fontWeight: 700, color: 'var(--dark)', marginBottom: 4 }}>
                    {addr.fullName} · {addr.phone}
                  </p>
                  <p>
                    {addr.houseNo}, {addr.street}
                    {addr.landmark && `, near ${addr.landmark}`}<br />
                    {addr.city}, {addr.state} — {addr.pincode}
                  </p>
                  
                  {addr.directions && (
                    <p style={{ marginTop: 8, color: 'var(--grey)', fontStyle: 'italic', display: 'flex', gap: 4, alignItems: 'flex-start' }}>
                      <span style={{ fontWeight: 700, fontStyle: 'normal', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={12} style={{ color: 'var(--amber)' }} /> Instructions:
                      </span> {addr.directions}
                    </p>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
