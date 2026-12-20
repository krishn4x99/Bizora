import { useId } from 'react';
import { cn } from '@/lib/utils';

interface BizoraLogoProps {
  variant?: 'full' | 'mark' | 'wordmark';
  showTagline?: boolean;
  className?: string;
  markClassName?: string;
}

export function BizoraLogo({
  variant = 'full',
  showTagline = false,
  className,
  markClassName,
}: BizoraLogoProps) {
  const uid = useId().replace(/:/g, '');
  const gTop = `bz_top_${uid}`;
  const gLeft = `bz_left_${uid}`;
  const gMid = `bz_mid_${uid}`;
  const gBot = `bz_bot_${uid}`;

  const markSvg = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 110 116"
      fill="none"
      className={cn('h-9 w-9 shrink-0', markClassName)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gTop} x1="12" y1="8" x2="88" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#CCD0CF" />
          <stop offset="48%" stopColor="#4A5C6A" />
          <stop offset="100%" stopColor="#253745" />
        </linearGradient>
        <linearGradient id={gLeft} x1="12" y1="30" x2="36" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9BA8AB" />
          <stop offset="65%" stopColor="#4A5C6A" />
          <stop offset="100%" stopColor="#11212D" />
        </linearGradient>
        <linearGradient id={gMid} x1="14" y1="84" x2="66" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#253745" />
          <stop offset="55%" stopColor="#4A5C6A" />
          <stop offset="100%" stopColor="#9BA8AB" />
        </linearGradient>
        <linearGradient id={gBot} x1="24" y1="104" x2="96" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#11212D" />
          <stop offset="48%" stopColor="#4A5C6A" />
          <stop offset="100%" stopColor="#9BA8AB" />
        </linearGradient>
      </defs>
      <path
        d="M12 8L76 41C85 45.5 85.5 58 76.5 63.5L65 70.5C73 64 73 53.5 64 49L12 22.5V8Z"
        fill={`url(#${gTop})`}
      />
      <path d="M12 31L33 41.5V73L12 84V31Z" fill={`url(#${gLeft})`} />
      <path
        d="M12 89L54 62C60 58 67 60.5 68.5 66L28 93L12 103V89Z"
        fill={`url(#${gMid})`}
      />
      <path
        d="M27 98L68 72C75 67.5 81 60.5 83 51C88 57.5 87 67.5 79.5 74L89.5 80C97.5 84.5 97 94.5 88.5 99.5L46 112L27 98Z"
        fill={`url(#${gBot})`}
      />
    </svg>
  );

  if (variant === 'mark') return markSvg;

  return (
    <div className={cn('inline-flex items-center gap-3 select-none', className)}>
      {variant === 'full' && markSvg}
      <div className="flex flex-col leading-none">
        <span className="font-display text-2xl font-bold tracking-tight text-bizora-cloud inline-flex items-baseline">
          B
          <span className="relative inline-block mx-[1px]">
            <span>ı</span>
            <svg
              viewBox="0 0 20 14"
              className="absolute -top-0.5 left-0 w-3 h-2.5 text-bizora-soft"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M2 12C5 4 14 1 19 1C18 7 13 13 4 13L2 12Z" />
            </svg>
          </span>
          zora
        </span>
        {showTagline && (
          <span className="mt-1 text-[10px] font-medium tracking-[0.26em] text-bizora-ice uppercase">
            Your Business. Simplified.
          </span>
        )}
      </div>
    </div>
  );
}
