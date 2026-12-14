'use client';
import { startTransition, useActionState, useState, type FormEvent } from 'react';
import { saveAuthMethods } from '@/app/admin/settings/actions';

export default function AuthSettingsForm({ email, mobile }: { email: boolean; mobile: boolean }) {
  const [state, action, pending] = useActionState(saveAuthMethods, {});
  // Kept in state so the boxes stay as the admin left them after saving or after an error.
  const [on, setOn] = useState({ email, mobile });
  // Sending the form ourselves stops the browser from resetting the fields when the answer comes back.
  // Without scripts the plain form action still works.
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => action(data)); };
  return (
    <form action={action} onSubmit={submit} className="form" style={{ maxWidth: 560 }}>
      <label className="check"><input type="checkbox" name="email" checked={on.email} onChange={(e) => setOn({ ...on, email: e.target.checked })} /> <span><b>ورود با ایمیل</b><span className="mu small">کد شش‌رقمی به ایمیل فرستاده می‌شود.</span></span></label>
      <label className="check"><input type="checkbox" name="mobile" checked={on.mobile} onChange={(e) => setOn({ ...on, mobile: e.target.checked })} /> <span><b>ورود با موبایل</b><span className="mu small">کد شش‌رقمی با پیامک فرستاده می‌شود.</span></span></label>
      {state.error && <p role="alert" className="err">{state.error}</p>}
      {state.saved && <p role="status" className="ok">ذخیره شد. صفحهٔ ورود از همین حالا همین را نشان می‌دهد.</p>}
      <div><button type="submit" className="btn" disabled={pending}>{pending ? 'کمی صبر کن' : 'ذخیرهٔ تنظیمات'}</button></div>
    </form>
  );
}
