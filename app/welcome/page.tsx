import { redirect } from 'next/navigation';
import { OneFieldForm } from '@/components/Forms';
import { currentUser } from '@/lib/auth';
import { saveName } from '../login/actions';

export const metadata = { title: 'نام نمایشی' };

export default async function WelcomePage() {
  const user = await currentUser();
  if (!user) redirect('/login');
  return (
    <section className="sec" style={{ paddingTop: 64, paddingBottom: 96 }}>
      <div className="hero-text narrow" style={{ gap: 18 }}>
        <h1 className="h1 mid">حسابت ساخته شد</h1>
        <p className="mu">یک نام نمایشی انتخاب کن. کنار نظرها و ایده‌هایت همین نام دیده می‌شود، نه ایمیل یا شماره‌ات.</p>
        <div style={{ alignSelf: 'stretch' }}>
          <OneFieldForm action={saveName} name="name" label="نام نمایشی" cta="ذخیره و ادامه" autoComplete="nickname" maxLength={30} defaultValue={user.displayName} />
        </div>
      </div>
    </section>
  );
}
