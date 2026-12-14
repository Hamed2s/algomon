'use client';

// The first theme comes from the device (see the script in app/layout.tsx); the choice is kept on this device.
export default function ThemeToggle() {
  const flip = () => {
    const root = document.documentElement, next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try { localStorage.setItem('algomon-theme', next); } catch { /* storage may be blocked */ }
    window.dispatchEvent(new Event('algomon-theme'));
  };
  return (
    <button type="button" onClick={flip} aria-label="تغییر حالت روشن و تیره" className="icon-btn">
      <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" /></svg>
    </button>
  );
}
