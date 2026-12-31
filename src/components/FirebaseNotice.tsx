import { Info } from 'lucide-react';
import { isFirebaseConfigured } from '../lib/firebase';

export function FirebaseNotice() {
  if (isFirebaseConfigured) return null;

  return (
    <div
      role="status"
      className="rounded-2xl border border-[#398BFA]/20 bg-[#F1F7FF]/90 dark:bg-[#132344]/60 dark:border-[#398BFA]/30 px-3.5 py-2.5 text-[11.5px] text-[#172B4D] dark:text-slate-200 flex items-center gap-2.5"
    >
      <span className="w-6 h-6 rounded-lg bg-[#398BFA]/15 text-[#398BFA] flex items-center justify-center shrink-0">
        <Info className="w-3.5 h-3.5" />
      </span>
      <p className="leading-snug">
        <span className="font-semibold">Firebase setup pending:</span> Add project keys to{' '}
        <code className="font-mono text-[10.5px] px-1 py-0.5 rounded bg-white/80 dark:bg-white/10">.env</code>{' '}
        (see <code className="font-mono text-[10.5px]">SETUP_GUIDE.md</code>) to activate live auth.
      </p>
    </div>
  );
}
