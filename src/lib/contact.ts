/**
 * The lead form's "phone or email" field, checked the same way in the browser and on the server.
 * Email: something@domain.tld. Phone: 9 to 15 digits, written any common way (054-802-3445, +972 54 802 3445, (03) 123-4567).
 */
export function isValidContact(value: string): boolean {
  const s = value.trim();
  if (s.includes('@')) return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
  if (!/^\+?[\d\s().-]+$/.test(s)) return false;
  const digits = s.replace(/\D/g, '').length;
  return digits >= 9 && digits <= 15;
}
