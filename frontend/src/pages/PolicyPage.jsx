import { useSettings } from '../context/SettingsContext';

const POLICY_META = {
  privacy: { title: 'Privacy Policy', field: 'privacyPolicy' },
  terms: { title: 'Terms and Conditions', field: 'termsAndConditions' },
  shipping: { title: 'Shipping Policy', field: 'shippingPolicy' },
  returnRefund: { title: 'Return and Refund Policy', field: 'returnRefundPolicy' },
  cancellation: { title: 'Cancellation Policy', field: 'cancellationPolicy' },
};

export default function PolicyPage({ type }) {
  const { settings } = useSettings();
  const meta = POLICY_META[type] || POLICY_META.privacy;
  const text = settings?.policies?.[meta.field] || '';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="bg-warmwhite rounded-3xl border border-beige p-8 sm:p-12 shadow-card3d space-y-6">
        <div>
          <span className="text-xs uppercase tracking-[0.2em] text-sage-600 font-semibold">
            SCRIBBILES Store Policy
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink mt-1">{meta.title}</h1>
        </div>
        <div className="prose prose-stone max-w-none text-ink-muted leading-relaxed whitespace-pre-line text-sm sm:text-base">
          {text}
        </div>
      </div>
    </div>
  );
}
