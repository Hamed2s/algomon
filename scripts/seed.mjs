// Sample data for development only. Names, ranks, ratings, prices and the rate are made up.
import pg from 'pg';

if (process.env.NODE_ENV === 'production' && !process.argv.includes('--force')) {
  console.error('refusing to seed sample data in production'); process.exit(1);
}
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query('begin');
await client.query('truncate idea_comments, ideas, users, product_features, product_subgroups, products restart identity cascade');
await client.query(`insert into settings (key, value) values ('usdt_rial_rate', '1000000')
  on conflict (key) do update set value = excluded.value, updated_at = now()`);

const P = [
  // slug, catalog, name, feature, usdt, trial, fullAuto, rank, chart, seed, stars, votes, sold, subgroups, daysAgo
  ['didban-goshayesh', 'robots', 'دیدبان گشایش', 'هشدار شکست محدودهٔ آغاز سشن با فیلتر اسپرد', 18, true, false, null, 'breakout', 3, 4.6, 19, 41, ['signal'], 1],
  ['ostorlab', 'robots', 'اسطرلاب', 'ورود با شکست محدودهٔ لندن و حد ریسک هر معامله', 54, true, true, 1, 'position', 7, 4.8, 36, 88, ['auto'], 4],
  ['mojban', 'robots', 'موج‌بان', 'معامله در جهت روند با تأیید چندبازه‌ای', 42, true, true, 2, 'trend', 9, 4.7, 28, 63, ['auto'], 7],
  ['zarbahang', 'robots', 'ضرب‌آهنگ', 'ورود زمان‌بندی‌شده با سقف معاملات روزانه', 35, true, true, 3, 'timer', 11, 4.6, 22, 47, ['auto'], 10],
  ['marzban-prop', 'robots', 'مرزبان پراپ', 'توقف ورود جدید پس از رسیدن به سقف زیان روزانه', 46, true, true, null, 'levels', 2, 4.5, 14, 29, ['auto', 'prop'], 13],
  ['nabz-session', 'robots', 'نبض سشن', 'اعلان شروع سشن و لمس محدودهٔ قیمت', 0, false, false, null, 'sessions', 8, 4.5, 12, 120, ['signal'], 16],
  ['manshur-ravand', 'indicators', 'منشور روند', 'نمایش جهت روند و هشدار تغییر فاز', 16, true, false, null, 'trend', 4, 4.7, 31, 70, ['tradingview'], 2],
  ['naghshe-naghdinegi', 'indicators', 'نقشهٔ نقدینگی', 'نشانه‌گذاری سقف و کف روز و هفتهٔ قبل', 12, true, false, null, 'levels', 6, 4.8, 24, 52, ['styles'], 5],
  ['nabz-vagarayi', 'indicators', 'نبض واگرایی', 'اعلان واگرایی قیمت و مومنتوم روی کندل بسته', 14, true, false, null, 'oscillator', 2, 4.6, 18, 38, ['signal'], 8],
  ['radepa-session', 'indicators', 'ردپای سشن', 'نمایش محدودهٔ آسیا، لندن و نیویورک', 0, false, false, null, 'sessions', 12, 4.5, 27, 140, ['styles'], 11],
  ['mojnama', 'indicators', 'موج‌نما', 'کانال نوسان با پهنای قابل تنظیم', 10, true, false, null, 'channel', 5, 4.6, 16, 33, ['tradingview'], 14],
  ['taraz-shekast', 'indicators', 'تراز شکست', 'اعلان عبور قیمت از سقف یا کف محدوده', 9, true, false, null, 'breakout', 15, 4.4, 14, 26, ['signal'], 17],
  ['tarazban', 'tools', 'ترازبان', 'محاسبهٔ حجم بر پایهٔ فاصلهٔ حد ضرر', 12, true, false, null, 'bars', 2, 4.8, 32, 75, ['assistant', 'position'], 3],
  ['zamansanj-chart', 'tools', 'زمان‌سنج چارت', 'نمایش اسپرد و زمان باقی‌ماندهٔ کندل', 0, false, false, null, 'timer', 5, 4.6, 23, 160, ['display'], 6],
  ['daftar-moamele', 'tools', 'دفتر معامله', 'ثبت دلیل ورود و خروجی گرفتن از معاملات', 8, true, false, null, 'equity', 3, 4.7, 17, 36, ['logger'], 9],
  ['bazpakhsh-bazar', 'tools', 'بازپخش بازار', 'تمرین معامله با بازپخش تاریخچهٔ قیمت', 19, true, false, null, 'replay', 14, 4.8, 21, 44, ['display'], 12],
  ['hashiyeban', 'tools', 'حاشیه‌بان', 'هشدار رسیدن سطح مارجین به آستانهٔ تنظیم‌شده', 11, true, false, null, 'levels', 9, 4.5, 12, 22, ['margin'], 15],
  ['peyk-moamele', 'tools', 'پیک معامله', 'ارسال اعلان باز و بسته شدن معامله', 9, true, false, null, 'breakout', 6, 4.6, 15, 31, ['telegram'], 18],
];
for (const [slug, cat, name, feature, usdt, trial, auto, rank, chart, seed, stars, votes, sold, subs, days] of P) {
  const { rows } = await client.query(
    `insert into products (slug, catalog_id, name, feature, price_usdt, trial_enabled, full_auto, tech_rank, chart_kind, chart_seed, rating_avg, rating_count, sales_count, published_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13, now() - ($14 || ' days')::interval) returning id`,
    [slug, cat, name, feature, usdt, trial, auto, rank, chart, seed, stars, votes, sold, days]);
  for (const s of subs) {
    await client.query('insert into product_subgroups select $1, id from subgroups where catalog_id = $2 and slug = $3', [rows[0].id, cat, s]);
  }
}
await client.query(`insert into product_features (product_id, position, body)
  select id, 1, 'ورود با شکست محدودهٔ لندن' from products where slug = 'ostorlab'
  union all select id, 2, 'حد ریسک جدا برای هر معامله' from products where slug = 'ostorlab'`);

const names = ['رها', 'آرمان', 'سارا', 'نیما'];
for (let i = 1; i <= 30; i++) names.push('عضو ' + i);
const ids = [];
for (const n of names) ids.push((await client.query('insert into users (display_name) values ($1) returning id', [n])).rows[0].id);
const I = [
  ['london-breakout', 'strategy', 0, 'شکست محدودهٔ لندن بعد از جمع‌آوری نقدینگی', 'آیا بسته‌شدن کندل بیرون محدوده می‌تواند شکست‌های کاذب را بهتر جدا کند؟', 24, 3],
  ['exit-compare', 'statement', 1, 'مقایسهٔ خروج پله‌ای و خروج کامل', 'کدام روش خروج در این گزارش معاملات نتیجهٔ پایدارتری داده است؟', 18, 5],
  ['session-stop', 'robot', 2, 'توقف خودکار معامله در پایان سشن', 'رباتی که پیش از بسته‌شدن سشن معاملات باز را می‌بندد.', 12, 8],
  ['telegram-stop-alert', 'other', 3, 'هشدار تلگرامی برای نزدیک‌شدن به حد ضرر', 'اعلان وقتی قیمت به فاصلهٔ مشخصی از حد ضرر می‌رسد.', 3, 1],
];
for (const [slug, kind, author, title, question, people, days] of I) {
  const { rows } = await client.query(
    `insert into ideas (slug, kind, author_id, title, question, status, published_at)
     values ($1,$2,$3,$4,$5,'published', now() - ($6 || ' days')::interval) returning id`, [slug, kind, ids[author], title, question, days]);
  const others = ids.filter((_, k) => k !== author).slice(0, people);
  for (const u of others) await client.query(`insert into idea_comments (idea_id, user_id, body, created_at) values ($1,$2,'[نظر نمونه]', now() - interval '1 day')`, [rows[0].id, u]);
  // a second comment by the same member and one by the author must not change the count
  await client.query(`insert into idea_comments (idea_id, user_id, body) values ($1,$2,'[نظر نمونه]'), ($1,$3,'[پاسخ صاحب ایده]')`, [rows[0].id, others[0], ids[author]]);
}
await client.query('commit');
await client.end();
console.log('seeded', P.length, 'products and', I.length, 'ideas');
