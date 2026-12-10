const ICON_STROKE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export function PlayIcon() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path d="M6 4.5v11l9-5.5-9-5.5Z" fill="currentColor" />
    </svg>
  );
}

export function PauseIcon() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <rect x="5" y="4.5" width="3.4" height="11" fill="currentColor" />
      <rect x="11.6" y="4.5" width="3.4" height="11" fill="currentColor" />
    </svg>
  );
}

export function VolumeIcon() {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <path d="M4 8v4h3l4 3V5L7 8H4Z" fill="currentColor" />
      <path d="M13.5 7.5a3.4 3.4 0 0 1 0 5M15.5 5.5a6 6 0 0 1 0 9" {...ICON_STROKE} />
    </svg>
  );
}

export function VolumeMuteIcon() {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <path d="M4 8v4h3l4 3V5L7 8H4Z" fill="currentColor" />
      <path d="M13.5 8l4 4m0-4-4 4" {...ICON_STROKE} />
    </svg>
  );
}

export function MusicNoteIcon() {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
      <path d="M8 16.5V5.2l7-1.7v10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="5.6" cy="16.4" r="2.4" fill="currentColor" />
      <circle cx="12.6" cy="13.5" r="2.4" fill="currentColor" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
      <path d="M5.5 5.5l9 9m0-9-9 9" {...ICON_STROKE} />
    </svg>
  );
}
