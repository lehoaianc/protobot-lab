import type { PartId } from '../engine';

export interface PartIconProps {
  partId: PartId | 'none';
  color: string;
  sizeClass?: string;
}

export function PartIcon({ partId, color, sizeClass = 'w-11 h-11' }: PartIconProps) {
  if (partId === 'none') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <circle
          cx="32"
          cy="32"
          r="20"
          fill="#FFFFFF"
          stroke={color}
          strokeWidth="3"
          strokeDasharray="6 4"
        />
        <line x1="22" y1="32" x2="42" y2="32" stroke={color} strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (partId === 'scout' || partId === 'uchannel' || partId === 'cargo') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <rect x="12" y="16" width="40" height="32" rx="10" fill="#FAF9F5" stroke="#18181B" strokeWidth="2.5" />
        <rect x="18" y="22" width="28" height="14" rx="4" fill={color} />
        <circle cx="24" cy="29" r="2.2" fill="#FEF08A" />
        <circle cx="32" cy="29" r="2.2" fill="#FEF08A" />
        <circle cx="40" cy="29" r="2.2" fill="#FEF08A" />
        <rect x="20" y="39" width="24" height="6" rx="3" fill="#FACC15" stroke="#18181B" strokeWidth="1.8" />
      </svg>
    );
  }

  if (partId === 'titan') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <rect x="8" y="14" width="48" height="36" rx="8" fill="#FAF9F5" stroke="#18181B" strokeWidth="2.5" />
        <rect x="12" y="18" width="40" height="10" rx="3" fill={color} />
        <rect x="14" y="32" width="16" height="12" rx="3" fill="#FACC15" stroke="#18181B" strokeWidth="1.8" />
        <rect x="34" y="32" width="16" height="12" rx="3" fill="#FACC15" stroke="#18181B" strokeWidth="1.8" />
      </svg>
    );
  }

  if (partId === 'grip' || partId === 'omni') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <circle cx="32" cy="32" r="22" fill="#1F242B" stroke="#18181B" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="14" fill={color} stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="32" cy="32" r="5" fill="#FFFFFF" />
      </svg>
    );
  }

  if (partId === 'mecanum') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <rect x="12" y="10" width="40" height="44" rx="10" fill="#FAF9F5" stroke="#18181B" strokeWidth="2.5" />
        <line x1="18" y1="22" x2="30" y2="14" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
        <line x1="34" y1="22" x2="46" y2="14" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="18" y1="36" x2="30" y2="28" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="34" y1="36" x2="46" y2="28" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
        <line x1="18" y1="50" x2="30" y2="42" stroke={color} strokeWidth="4.5" strokeLinecap="round" />
        <line x1="34" y1="50" x2="46" y2="42" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
      </svg>
    );
  }

  if (partId === 'treads') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <rect x="8" y="20" width="48" height="24" rx="12" fill="#1F242B" stroke="#18181B" strokeWidth="2.5" />
        <rect x="14" y="25" width="36" height="14" rx="7" fill={color} />
        <circle cx="20" cy="32" r="4.5" fill="#FACC15" />
        <circle cx="32" cy="32" r="3.5" fill="#FFFFFF" />
        <circle cx="44" cy="32" r="4.5" fill="#FACC15" />
      </svg>
    );
  }

  if (partId === 'servo_claw' || partId === 'magnetic_picker' || partId === 'linear_slide_lift') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <rect x="22" y="38" width="20" height="16" rx="4" fill="#FAF9F5" stroke="#18181B" strokeWidth="2.5" />
        <path d="M24 38 L14 24 L22 12" fill="none" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M40 38 L50 24 L42 12" fill="none" stroke={color} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="32" cy="46" r="3.5" fill="#18181B" />
      </svg>
    );
  }

  if (partId === 'roller_intake' || partId === 'catapult_launcher') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <rect x="10" y="24" width="44" height="16" rx="8" fill={color} stroke="#18181B" strokeWidth="2.5" />
        <line x1="20" y1="16" x2="20" y2="48" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
        <line x1="32" y1="14" x2="32" y2="50" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
        <line x1="44" y1="16" x2="44" y2="48" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  if (partId === 'pusher_plow') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <path d="M10 18 L54 18 L50 44 L14 44 Z" fill={color} stroke="#18181B" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="12" y="18" width="40" height="6" rx="2" fill="#FACC15" />
        <rect x="14" y="40" width="36" height="5" rx="2" fill="#CBD5E1" />
      </svg>
    );
  }

  if (partId === 'distance') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <rect x="10" y="22" width="44" height="22" rx="6" fill="#FAF9F5" stroke="#18181B" strokeWidth="2.5" />
        <circle cx="23" cy="33" r="6.5" fill="#18181B" stroke={color} strokeWidth="2.5" />
        <circle cx="41" cy="33" r="6.5" fill="#18181B" stroke={color} strokeWidth="2.5" />
        <path d="M24 16 Q32 8 40 16" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (partId === 'color' || partId === 'lineFollower' || partId === 'gps') {
    return (
      <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
        <rect x="18" y="14" width="28" height="30" rx="8" fill={color} stroke="#18181B" strokeWidth="2.5" />
        <circle cx="32" cy="32" r="8" fill="#FFFFFF" />
        <circle cx="32" cy="32" r="4.5" fill="#22D3EE" />
        <path d="M20 50 L44 50" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" />
      </svg>
    );
  }

  // dual_array
  return (
    <svg viewBox="0 0 64 64" className={`${sizeClass} shrink-0`} aria-hidden="true">
      <rect x="10" y="12" width="44" height="18" rx="5" fill="#FAF9F5" stroke="#18181B" strokeWidth="2.3" />
      <circle cx="23" cy="21" r="4.8" fill="#18181B" stroke={color} strokeWidth="2" />
      <circle cx="41" cy="21" r="4.8" fill="#18181B" stroke={color} strokeWidth="2" />
      <rect x="20" y="34" width="24" height="16" rx="5" fill={color} stroke="#18181B" strokeWidth="2.3" />
      <circle cx="32" cy="42" r="4.5" fill="#22D3EE" stroke="#FFFFFF" strokeWidth="2" />
    </svg>
  );
}
