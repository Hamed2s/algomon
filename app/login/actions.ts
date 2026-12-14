'use server';
import { redirect } from 'next/navigation';
import { clearPending, currentUser, endSession, pendingIdentifier, rememberPending, sendLoginCode, setDisplayName, startSession, verifyLoginCode } from '@/lib/auth';
import { cleanCode, parseIdentifier } from '@/lib/identifier';
import { authMethods } from '@/lib/settings';

export type FormState = { error?: string };

export async function requestCode(_prev: FormState, form: FormData): Promise<FormState> {
  const methods = await authMethods();
  const id = parseIdentifier(String(form.get('identifier') ?? ''));
  if (!id) return { error: methods.email && methods.mobile ? 'یک ایمیل یا شمارهٔ موبایل درست وارد کن.' : methods.email ? 'یک ایمیل درست وارد کن.' : 'یک شمارهٔ موبایل درست وارد کن؛ مثل ۰۹۱۲۳۴۵۶۷۸۹.' };
  if (id.channel === 'email' && !methods.email) return { error: 'ورود با ایمیل فعلاً فعال نیست. شمارهٔ موبایلت را وارد کن.' };
  if (id.channel === 'mobile' && !methods.mobile) return { error: 'ورود با موبایل فعلاً فعال نیست. ایمیلت را وارد کن.' };
  const result = await sendLoginCode(id);
  if (result === 'too_many') return { error: 'برای این نشانی زیاد کد خواسته شده. یک ساعت دیگر دوباره امتحان کن.' };
  if (result === 'not_delivered') return { error: 'ارسال کد هنوز راه‌اندازی نشده است.' };
  await rememberPending(id);   // on "wait" the last code is still valid, so go on to the code step
  redirect('/login/verify');
}

export async function verifyCode(_prev: FormState, form: FormData): Promise<FormState> {
  const id = await pendingIdentifier();
  if (!id) redirect('/login');
  const code = cleanCode(String(form.get('code') ?? ''));
  if (code.length !== 6) return { error: 'کد شش رقم است.' };
  const result = await verifyLoginCode(id, code);
  if (!result.ok) {
    return { error: result.reason === 'wrong' ? 'کد درست نیست. دوباره نگاهش کن.' : result.reason === 'locked' ? 'چند بار کد اشتباه وارد شد. یک کد تازه بگیر.' : 'این کد دیگر معتبر نیست. یک کد تازه بگیر.' };
  }
  await startSession(result.user.id);
  await clearPending();
  redirect(result.user.displayName ? '/panel' : '/welcome');
}

export async function saveName(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect('/login');
  const name = String(form.get('name') ?? '').trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 30) return { error: 'نام نمایشی باید بین ۲ تا ۳۰ حرف باشد.' };
  await setDisplayName(user.id, name);
  redirect('/panel');
}

export async function logout(): Promise<void> {
  await endSession();
  redirect('/');
}
