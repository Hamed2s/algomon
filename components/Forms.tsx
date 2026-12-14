'use client';
import { startTransition, useActionState, useState, type FormEvent } from 'react';
import type { FormState } from '@/app/login/actions';

type Action = (prev: FormState, form: FormData) => Promise<FormState>;

// One labelled field and a button. The server decides what is wrong and says how to fix it.
export function OneFieldForm({ action, name, label, cta, type = 'text', inputMode, autoComplete, maxLength, defaultValue, dir }:
  { action: Action; name: string; label: string; cta: string; type?: string; inputMode?: 'numeric' | 'email' | 'text'; autoComplete?: string; maxLength?: number; defaultValue?: string; dir?: 'ltr' | 'rtl' }) {
  const [state, formAction, pending] = useActionState(action, {});
  // Kept in state so what was typed is still there when the server answers with an error.
  const [value, setValue] = useState(defaultValue ?? '');
  // Sending the form ourselves stops the browser from resetting the fields when the answer comes back.
  // Without scripts the plain form action still works.
  const submit = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const data = new FormData(e.currentTarget); startTransition(() => formAction(data)); };
  return (
    <form action={formAction} onSubmit={submit} className="form">
      <div className="field">
        <label htmlFor={name}>{label}</label>
        <input id={name} name={name} className="inp" type={type} inputMode={inputMode} autoComplete={autoComplete} maxLength={maxLength} value={value} onChange={(e) => setValue(e.target.value)} dir={dir} required aria-describedby={state.error ? name + '-err' : undefined} aria-invalid={state.error ? true : undefined} />
      </div>
      {state.error && <p id={name + '-err'} role="alert" className="err">{state.error}</p>}
      <div><button type="submit" className="btn" disabled={pending}>{pending ? 'کمی صبر کن' : cta}</button></div>
    </form>
  );
}
