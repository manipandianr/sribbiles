import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';

export default function FaqPage() {
  const { settings } = useSettings();
  const faqs = settings?.faqs || [];
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="text-center mb-10">
        <span className="text-xs uppercase tracking-[0.2em] text-gold-600 font-semibold">
          Helpful Answers
        </span>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-ink mt-2">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={faq._id || idx}
              className="bg-warmwhite rounded-2xl border border-beige shadow-sm overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="w-full px-6 py-4 flex items-center justify-between text-left gap-4"
              >
                <span className="font-serif text-xl font-semibold text-ink">{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-gold-500 shrink-0 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-5 text-sm text-ink-muted leading-relaxed border-t border-beige/60 pt-3">
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
