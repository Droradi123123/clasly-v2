/** Small client runtime: reveal animations, theme toggle, privacy-friendly event tracking. */

// Reveal on scroll
const io = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io?.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px' })
  : null;
document.querySelectorAll('.reveal, [data-inview]').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));

// First touch for this visit: the external site the visitor came from and the page they landed on.
// Kept in sessionStorage only (no cookie, no id), so a later click or lead can say where the visit started.
type FirstTouch = { ref: string | null; landing: string };
export function firstTouch(): FirstTouch {
  const here: FirstTouch = { ref: null, landing: location.pathname + location.search };
  try {
    const saved = sessionStorage.getItem('ft');
    if (saved) return JSON.parse(saved);
    const r = document.referrer;
    if (r && new URL(r).hostname !== location.hostname) here.ref = r.slice(0, 500);
    sessionStorage.setItem('ft', JSON.stringify(here));
  } catch {}
  return here;
}
firstTouch();

// Event tracking: WhatsApp, email and phone clicks and other data-track elements.
export function track(event: string, props: Record<string, unknown> = {}) {
  // Same event to Google Analytics, when it is on the page (see SITE.gaMeasurementId).
  try { (window as any).gtag?.('event', event, props); } catch {}
  // And to Microsoft Clarity, so recordings can be filtered by event (see SITE.clarityProjectId).
  try { (window as any).clarity?.('event', event); } catch {}
  const ft = firstTouch();
  const body = JSON.stringify({ event, page: location.pathname, referrer: ft.ref ?? (document.referrer || null), landing: ft.landing, ...props });
  try {
    if (navigator.sendBeacon) navigator.sendBeacon('/api/event', new Blob([body], { type: 'application/json' }));
    else fetch('/api/event', { method: 'POST', body, headers: { 'content-type': 'application/json' }, keepalive: true });
  } catch {}
}
document.addEventListener('click', (ev) => {
  const el = (ev.target as HTMLElement).closest<HTMLElement>('[data-track]');
  if (!el) return;
  track(el.dataset.track!, { label: el.dataset.trackLabel ?? null });
});
// Copying the email address counts too: many visitors copy it instead of clicking.
document.addEventListener('copy', () => {
  const el = window.getSelection()?.anchorNode?.parentElement?.closest<HTMLElement>('[data-track="email_click"]');
  if (el) track('email_copy', { label: el.dataset.trackLabel ?? null });
});
(window as any).__track = track;
