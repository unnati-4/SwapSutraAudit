import React, { useEffect, useRef, useState } from 'react';
import { apiUrl } from '../../config/runtime';
import type { MugProduct } from '../../types/mugs';
import { formatInr } from './MugProductCard';

const API = apiUrl('/api/swapsutra');

type PurchaseForm = { name: string; email: string; phone: string; quantity: string; pincode: string; message: string; website: string };
const empty: PurchaseForm = { name: '', email: '', phone: '', quantity: '1', pincode: '', message: '', website: '' };

export default function MugPurchaseEnquiry({ open, product, onClose, defaults }: {
  open: boolean;
  product: MugProduct | null;
  onClose: () => void;
  defaults?: Partial<Pick<PurchaseForm, 'name' | 'email'>>;
}) {
  const [form, setForm] = useState<PurchaseForm>({ ...empty, ...defaults });
  const [sending, setSending] = useState(false);
  const sendingRef = useRef(false);
  sendingRef.current = sending;
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [doneId, setDoneId] = useState('');

  useEffect(() => {
    if (!open) return;
    setForm({ ...empty, ...defaults });
    setError('');
    setFieldErrors({});
    setDoneId('');
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape' && !sendingRef.current) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKey); };
  }, [open, product?.id]);

  if (!open || !product) return null;
  const set = (key: keyof PurchaseForm, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    setSending(true);
    setError('');
    setFieldErrors({});
    try {
      const response = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'submitMugPurchaseEnquiry',
          productId: product.id,
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          quantity: Number(form.quantity),
          pincode: form.pincode.trim(),
          message: form.message.trim(),
          website: form.website,
        }),
      });
      const data = await response.json().catch(() => null);
      if (data?.success && data.id) { setDoneId(String(data.id)); return; }
      if (data?.fieldErrors) setFieldErrors(data.fieldErrors);
      setError(data?.message || 'We couldn’t send your enquiry. Please try again.');
    } catch {
      setError('We couldn’t reach SwapSutra. Check your connection and try again.');
    } finally {
      setSending(false);
    }
  };

  const fieldError = (name: string) => fieldErrors[name] ? <span className="mug-field__error" role="alert">{fieldErrors[name]}</span> : null;

  return (
    <div className="mug-modal" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !sending) onClose(); }}>
      <div className="mug-modal__sheet" role="dialog" aria-modal="true" aria-labelledby="mug-purchase-title">
        <header className="mug-modal__head">
          <div>
            <p className="type-eyebrow mug-accent">SwapSutra Store · Mug enquiry</p>
            <h2 id="mug-purchase-title" className="type-h3">{doneId ? 'Your enquiry is with us.' : 'Enquire about this mug'}</h2>
          </div>
          <button type="button" className="mug-modal__close" onClick={onClose} aria-label="Close" disabled={sending}>×</button>
        </header>
        <div className="mug-modal__body">
          {error && <p className="mug-banner" role="alert">{error}</p>}
          {doneId ? (
            <div className="mug-done" data-testid="mug-purchase-done">
              <p className="type-lead">Thanks for your interest in {product.title}. We’ll contact you to confirm availability, delivery charges and payment details.</p>
              <p className="type-caption">Your enquiry reference: <strong>{doneId}</strong>. This is an enquiry, not an order or payment.</p>
            </div>
          ) : (
            <>
              <div className="mug-image">
                {product.imageUrl ? <img src={product.imageUrl} alt={product.title} /> : null}
                <div>
                  <strong>{product.title}</strong>
                  {product.price ? <p className="type-caption">{formatInr(product.price)} per mug · price shown before delivery</p> : <p className="type-caption">We’ll confirm the price with you.</p>}
                </div>
              </div>
              <p className="type-caption">Send an enquiry and we’ll get back to you. No payment is collected on this page.</p>
              <form className="admin-mugp__form" onSubmit={submit}>
                <label className="mug-field">
                  <span className="mug-field__label">Name</span>
                  <input className="mug-input" autoComplete="name" required maxLength={80} value={form.name} onChange={(event) => set('name', event.target.value)} />
                  {fieldError('name')}
                </label>
                <div className="mug-row">
                  <label className="mug-field">
                    <span className="mug-field__label">Email</span>
                    <input className="mug-input" type="email" autoComplete="email" required maxLength={120} value={form.email} onChange={(event) => set('email', event.target.value)} />
                    {fieldError('email')}
                  </label>
                  <label className="mug-field">
                    <span className="mug-field__label">Phone / WhatsApp</span>
                    <input className="mug-input" type="tel" autoComplete="tel" inputMode="tel" required maxLength={20} placeholder="98765 43210" value={form.phone} onChange={(event) => set('phone', event.target.value)} />
                    {fieldError('phone')}
                  </label>
                </div>
                <div className="mug-row">
                  <label className="mug-field">
                    <span className="mug-field__label">Quantity</span>
                    <input className="mug-input" type="number" min={1} max={50} step={1} required value={form.quantity} onChange={(event) => set('quantity', event.target.value)} />
                    {fieldError('quantity')}
                  </label>
                  <label className="mug-field">
                    <span className="mug-field__label">Delivery pincode</span>
                    <input className="mug-input" inputMode="numeric" autoComplete="postal-code" pattern="[1-9][0-9]{5}" required maxLength={6} placeholder="6-digit pincode" value={form.pincode} onChange={(event) => set('pincode', event.target.value)} />
                    {fieldError('pincode')}
                  </label>
                </div>
                <label className="mug-field">
                  <span className="mug-field__label">Message <span className="mug-field__optional">(optional)</span></span>
                  <textarea className="mug-input mug-textarea" rows={3} maxLength={500} placeholder="Anything we should know about your enquiry?" value={form.message} onChange={(event) => set('message', event.target.value)} />
                </label>
                <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="mug-hp" value={form.website} onChange={(event) => set('website', event.target.value)} />
                <div className="mug-modal__foot">
                  <button type="button" className="mug-btn mug-btn--quiet" onClick={onClose} disabled={sending}>Cancel</button>
                  <button type="submit" className="mug-btn mug-btn--solid" disabled={sending}>{sending ? 'Sending…' : 'Send enquiry'}</button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
