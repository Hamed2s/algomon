import type { Identifier } from './identifier';

// Sends a login code. No SMS or mail provider is chosen yet, so:
//   MESSAGE_MODE=console  writes the code to the server log (development and stage)
//   anything else         refuses, so a live site never pretends to have sent a code
export async function deliverCode(to: Identifier, code: string): Promise<boolean> {
  const mode = process.env.MESSAGE_MODE ?? (process.env.NODE_ENV === 'production' ? 'off' : 'console');
  if (mode === 'console') {
    console.log(`[login-code] ${to.channel} ${to.value} ${code}`);
    return true;
  }
  return false;
}
