import { MessageCircle } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';

export default function WhatsAppButton() {
  const { settings } = useSettings();
  const rawNumber =
    settings?.contact?.whatsapp || settings?.contact?.phone || '917010437818';
  const digits = String(rawNumber).replace(/\D/g, '');
  if (!digits) return null;

  const waUrl = `https://wa.me/${digits}?text=${encodeURIComponent(
    'Hi SCRIBBILES, I would like to enquire about your handmade resin jewellery.'
  )}`;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      title="Message SCRIBBILES on WhatsApp (+91 70104 37818)"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 px-4 py-3 rounded-full bg-sage-600 hover:bg-sage-500 text-white shadow-luxury border border-warmwhite/60 transition-all hover:scale-105 active:scale-95"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline text-xs font-semibold tracking-wide">WhatsApp Us</span>
    </a>
  );
}
