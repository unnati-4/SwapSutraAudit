import React, { useEffect, useState } from 'react';
import { apiUrl } from '../../config/runtime';

const API = apiUrl('/api/swapsutra');
type Enquiry = { id: string; createdAt: string; productTitle: string; unitPrice: number | string; quantity: number; name: string; email: string; phone: string; pincode: string; message: string; status: string };

export default function AdminMugPurchaseEnquiries() {
  const [items, setItems] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'getAdminMugPurchaseEnquiries' }) });
      const data = await response.json();
      if (!data?.success) throw new Error(data?.message || 'Could not load mug purchase enquiries.');
      setItems(data.items || []);
    } catch (e: any) {
      setError(e?.message || 'Could not load mug purchase enquiries.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void load(); }, []);
  const date = (value: string) => value ? new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—';

  return (
    <section className="mt-8" data-testid="admin-mug-purchase-enquiries" aria-labelledby="admin-mug-purchase-title">
      <div className="admin-mugs__bar">
        <h3 id="admin-mug-purchase-title" className="type-h3">Mug purchase enquiries</h3>
        <span className="type-caption">{items.filter((item) => item.status === 'new').length} new</span>
        <button type="button" className="mug-btn mug-btn--quiet" onClick={() => { void load(); }} disabled={loading}>{loading ? 'Loading…' : 'Refresh'}</button>
      </div>
      {error && <p className="mug-field__error" role="alert">{error}</p>}
      {!loading && !error && !items.length && <p className="type-caption">No purchase enquiries yet.</p>}
      {items.length > 0 && (
        <div className="admin-mugs__table-wrap">
          <table className="admin-mugs__table">
            <thead><tr><th>Enquiry</th><th>Date</th><th>Mug</th><th>Qty</th><th>Customer</th><th>Delivery</th><th>Message</th></tr></thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="admin-mugs__id">{item.id}<br /><span className="admin-mugs__status is-new">{item.status || 'new'}</span></td>
                  <td>{date(item.createdAt)}</td>
                  <td>{item.productTitle}<br /><span className="type-caption">{item.unitPrice ? '₹' + Number(item.unitPrice).toLocaleString('en-IN') + ' each' : 'Price to confirm'}</span></td>
                  <td>{item.quantity}</td>
                  <td>{item.name}<br /><a className="mug-link" href={'mailto:' + encodeURIComponent(item.email)}>{item.email}</a><br /><a className="mug-link" href={'https://wa.me/91' + String(item.phone || '').replace(/\D/g, '')} target="_blank" rel="noopener noreferrer">{item.phone}</a></td>
                  <td>{item.pincode}</td>
                  <td className="admin-mugs__idea">{item.message || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
