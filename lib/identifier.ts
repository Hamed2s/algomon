// Turning what a person types into one stored form of an email address or an Iranian mobile number.

export type Channel = 'email' | 'mobile';
export type Identifier = { channel: Channel; value: string };

const FA = '۰۱۲۳۴۵۶۷۸۹', AR = '٠١٢٣٤٥٦٧٨٩';

// People type digits with a Persian or Arabic keyboard; codes and numbers must still match.
export function latinDigits(text: string): string {
  return text.replace(/[۰-۹]/g, (d) => String(FA.indexOf(d))).replace(/[٠-٩]/g, (d) => String(AR.indexOf(d)));
}

export function parseIdentifier(raw: string): Identifier | null {
  const text = latinDigits(raw).trim();
  if (text.includes('@')) {
    const email = text.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254 ? { channel: 'email', value: email } : null;
  }
  const digits = text.replace(/[\s\-()]/g, '');
  const m = /^(?:\+98|0098|98|0)?(9\d{9})$/.exec(digits);
  return m ? { channel: 'mobile', value: '+98' + m[1] } : null;
}

// What we show back on screen, so a glance over the shoulder does not reveal the whole thing.
export function maskIdentifier(id: Identifier): string {
  if (id.channel === 'mobile') return '0' + id.value.slice(3, 6) + '•••' + id.value.slice(-4);
  const [name, domain] = id.value.split('@');
  return name.slice(0, 1) + '•••@' + domain;
}

export function cleanCode(raw: string): string {
  return latinDigits(raw).replace(/\D/g, '');
}
