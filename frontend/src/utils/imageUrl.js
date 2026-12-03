const API_BASE = import.meta.env.VITE_API_URL || '/api';
const BACKEND_ORIGIN = API_BASE.startsWith('http') ? API_BASE.replace(/\/api\/?$/, '') : '';
const FALLBACK_IMG = `${BACKEND_ORIGIN}/uploads/samples/hero-botanical-resin-suite.jpg`;

export function resolveImageUrl(url) {
  if (!url) return FALLBACK_IMG;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/')) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return `${BACKEND_ORIGIN}/${url}`;
}

export function handleImgError(e) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied) return;
  img.dataset.fallbackApplied = '1';
  img.src = FALLBACK_IMG;
}
