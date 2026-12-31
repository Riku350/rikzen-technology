import { useId } from 'react';

interface RikzenLogoProps {
  inverted?: boolean;
  compact?: boolean;
}

export function RikzenLogo({ inverted = false, compact = false }: RikzenLogoProps) {
  const gradId = `rikzenLogoGrad-${useId().replace(/:/g, '')}`;
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="38"
        height="38"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#398BFA" />
            <stop offset="100%" stopColor="#172B4D" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill={`url(#${gradId})`} />
        <rect x="2" y="2" width="60" height="60" rx="16" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        <path
          d="M19.5 46V18H34.2C41.2 18 45.4 21.8 45.4 27.6C45.4 31.9 43.1 35.1 39.2 36.4L46.2 46H37.8L31.7 37.5H27V46H19.5ZM27 31.6H33.5C36.4 31.6 38 30.2 38 27.7C38 25.2 36.4 23.8 33.5 23.8H27V31.6Z"
          fill="#FFFFFF"
        />
        <circle cx="48.5" cy="15.5" r="4.5" fill="#A7E8D0" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[15px] sm:text-base font-extrabold tracking-tight ${
            inverted ? 'text-white' : 'text-[#172B4D] dark:text-white'
          }`}
        >
          RIKZEN
        </span>
        {!compact && (
          <span
            className={`font-mono text-[9.5px] font-semibold tracking-[0.22em] mt-0.5 ${
              inverted ? 'text-[#A7E8D0]' : 'text-[#398BFA]'
            }`}
          >
            TECHNOLOGY
          </span>
        )}
      </span>
    </span>
  );
}
