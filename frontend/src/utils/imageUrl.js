
const API_BASE = import.meta.env.VITE_API_URL || '';

const BACKEND_ORIGIN = API_BASE
  .replace(/\/api\/?$/, '')
  .replace(/\/$/, '');

const FALLBACK_IMG = `${BACKEND_ORIGIN}/uploads/samples/hero-botanical-resin-suite.jpg`;

export function resolveImageUrl(url) {
  if (!url) return FALLBACK_IMG;

  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:')
  ) {
    return url;
  }

  return `${BACKEND_ORIGIN}/${url.replace(/^\/+/, '')}`;
}

export function handleImgError(e) {
  const img = e.currentTarget;

  if (img.dataset.fallbackApplied) return;

  img.dataset.fallbackApplied = '1';
  img.src = FALLBACK_IMG;
}
