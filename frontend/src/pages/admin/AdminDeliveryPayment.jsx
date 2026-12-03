import { useState, useEffect } from 'react';
import { Save, Truck, CreditCard } from 'lucide-react';
import api from '../../api/client';
import { useSettings } from '../../context/SettingsContext';
import { useToast } from '../../components/common/ToastProvider';
import DropletLoader from '../../components/common/DropletLoader';

export default function AdminDeliveryPayment() {
  const { settings, razorpayConfig, refreshSettings } = useSettings();
  const { addToast } = useToast();
  const [shipping, setShipping] = useState(null);
  const [payment, setPayment] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) {
      setShipping({ ...settings.shipping });
      setPayment({ ...settings.payment });
    }
  }, [settings]);

  if (!shipping || !payment) return <DropletLoader />;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/settings', {
        shipping: {
          ...shipping,
          shippingCharge: Number(shipping.shippingCharge),
          freeShippingThreshold: Number(shipping.freeShippingThreshold),
        },
        payment: {
          ...payment,
          codCharge: Number(payment.codCharge || 0),
        },
      });
      await refreshSettings();
      addToast('Delivery & payment settings saved!');
    } catch (err) {
      addToast(err.response?.data?.message || 'Unable to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            Delivery & Payment Settings
          </h1>
          <p className="text-sm text-ink-muted">
            Configure Pan-India shipping rates, free shipping threshold, Razorpay & Cash on Delivery.
          </p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium"
        >
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      {/* Shipping */}
      <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d space-y-4">
        <h2 className="font-serif text-2xl font-bold text-ink flex items-center gap-2">
          <Truck className="w-5 h-5 text-sage-600" />
          Shipping Settings
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">Business Location</label>
            <input
              type="text"
              value={shipping.businessLocation}
              onChange={(e) => setShipping({ ...shipping, businessLocation: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">Shipping Coverage</label>
            <input
              type="text"
              value={shipping.coverage}
              onChange={(e) => setShipping({ ...shipping, coverage: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">
              Estimated Delivery Window
            </label>
            <input
              type="text"
              value={shipping.estimatedDelivery}
              onChange={(e) => setShipping({ ...shipping, estimatedDelivery: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">
              Standard Shipping Charge (₹)
            </label>
            <input
              type="number"
              min="0"
              value={shipping.shippingCharge}
              onChange={(e) => setShipping({ ...shipping, shippingCharge: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">
              Free Shipping Threshold (₹)
            </label>
            <input
              type="number"
              min="0"
              value={shipping.freeShippingThreshold}
              onChange={(e) => setShipping({ ...shipping, freeShippingThreshold: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
          <label className="flex items-center gap-2 pt-6 text-sm font-medium">
            <input
              type="checkbox"
              checked={shipping.isShippingAvailable}
              onChange={(e) => setShipping({ ...shipping, isShippingAvailable: e.target.checked })}
            />
            Shipping Available (Checkout Active)
          </label>
        </div>
      </div>

      {/* Payment */}
      <div className="bg-warmwhite rounded-3xl border border-beige p-6 sm:p-8 shadow-card3d space-y-4">
        <h2 className="font-serif text-2xl font-bold text-ink flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-gold-600" />
          Payment Settings
        </h2>

        <div className="p-4 rounded-2xl bg-ivory border border-beige text-xs text-ink-muted">
          Razorpay Server Keys Status:{' '}
          <strong className={razorpayConfig.configured ? 'text-sage-600' : 'text-amber-700'}>
            {razorpayConfig.configured
              ? 'Configured in backend environment variables'
              : 'Not yet configured (Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in backend/.env)'}
          </strong>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={payment.razorpayEnabled}
              onChange={(e) => setPayment({ ...payment, razorpayEnabled: e.target.checked })}
            />
            Enable Razorpay Online Payment
          </label>
          <label className="flex items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={payment.codEnabled}
              onChange={(e) => setPayment({ ...payment, codEnabled: e.target.checked })}
            />
            Enable Cash on Delivery (COD)
          </label>
          <div>
            <label className="block text-xs font-semibold text-ink-muted mb-1">
              Optional COD Handling Fee (₹)
            </label>
            <input
              type="number"
              min="0"
              value={payment.codCharge}
              onChange={(e) => setPayment({ ...payment, codCharge: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-ivory border border-beige text-sm"
            />
          </div>
        </div>
      </div>
    </form>
  );
}
