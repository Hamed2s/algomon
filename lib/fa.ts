// Persian number formatting.
const DIGITS = '۰۱۲۳۴۵۶۷۸۹';

export function fa(value: number | string): string {
  return String(value).replace(/\d/g, (d) => DIGITS[Number(d)]).replace('.', '٫');
}

// 54000000 -> ۵۴٬۰۰۰٬۰۰۰
export function faGroup(n: number): string {
  return fa(Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '٬'));
}

// 54 -> ۵۴ ; 12.5 -> ۱۲٫۵
export function faAmount(n: number): string {
  return fa(Number.isInteger(n) ? n : Number(n.toFixed(2)));
}
