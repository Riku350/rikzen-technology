import { Loader2 } from 'lucide-react';

interface GoogleSignInButtonProps {
  onClick: () => void;
  loading?: boolean;
  disabled?: boolean;
  label?: string;
}

export function GoogleSignInButton({
  onClick,
  loading = false,
  disabled = false,
  label = 'Continue with Google',
}: GoogleSignInButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="w-full inline-flex items-center justify-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-[#0f1a2e] hover:bg-[#F8FBFF] dark:hover:bg-[#162544] border border-[#172B4D]/14 dark:border-white/15 text-sm font-semibold text-[#172B4D] dark:text-white shadow-xs hover:shadow-md hover:border-[#398BFA]/35 disabled:opacity-60 transition-all cursor-pointer"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-[#398BFA]" />
      ) : (
        <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46c-.28 1.5-1.12 2.77-2.39 3.62v3.01h3.87c2.26-2.08 3.58-5.15 3.58-8.84Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.87-3.01c-1.07.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.27V6.62H1.27A12 12 0 0 0 0 12c0 1.93.46 3.76 1.27 5.38l4-3.11Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.62l4 3.11c.95-2.85 3.6-4.96 6.73-4.96Z"
          />
        </svg>
      )}
      <span>{label}</span>
    </button>
  );
}
