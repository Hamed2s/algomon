'use server';
import { revalidatePath } from 'next/cache';
import { notFound } from 'next/navigation';
import { currentUser } from '@/lib/auth';
import { setSetting } from '@/lib/settings';

export type SaveState = { error?: string; saved?: boolean };

export async function saveAuthMethods(_prev: SaveState, form: FormData): Promise<SaveState> {
  const user = await currentUser();
  if (!user || user.role !== 'admin') notFound();
  const email = form.get('email') === 'on', mobile = form.get('mobile') === 'on';
  if (!email && !mobile) return { error: 'دست‌کم یکی از دو روش باید روشن بماند، وگرنه هیچ‌کس نمی‌تواند وارد شود.' };
  await setSetting('auth_email_enabled', String(email));
  await setSetting('auth_mobile_enabled', String(mobile));
  revalidatePath('/login');
  return { saved: true };
}
