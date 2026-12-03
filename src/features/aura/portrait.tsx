import { useId } from 'react';
import styles from './aura.module.css';

/** Original vector portrait for Museum 2046. */
export function AuraPortrait() {
  const id = useId();
  const figure = `${id}-figure`;
  const glow = `${id}-glow`;

  return (
    <svg aria-hidden="true" focusable="false" className={styles.portrait} viewBox="0 0 96 114">
      <defs>
        <linearGradient id={figure} x2="0" y2="1">
          <stop stopColor="#c5f9ec" />
          <stop offset="1" stopColor="#3c9b8a" stopOpacity=".22" />
        </linearGradient>
        <radialGradient id={glow}>
          <stop stopColor="#86e4c9" stopOpacity=".32" />
          <stop offset="1" stopColor="#86e4c9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M7 97V42a41 41 0 0 1 82 0v55Z" fill="#192d28" stroke="#607d6f" />
      <ellipse cx="48" cy="58" rx="39" ry="48" fill={`url(#${glow})`} />
      <g fill="none" stroke="#93d4c0" strokeOpacity=".31">
        <path d="M15 89V43a33 33 0 0 1 66 0v46M23 32a27 27 0 0 1 50 0" />
        <path d="M11 52h10m54 0h10M11 59h6m62 0h6M11 66h10m54 0h10" />
      </g>
      <path
        d="M17 92c2-10 9-14 17-17l6-3v-9h16v9l6 3c8 3 15 7 17 17Z"
        fill={`url(#${figure})`}
        stroke="#9bdccb"
      />
      <path
        d="M30 50V37c0-11 8-18 18-18s18 7 18 18v13c0 12-10 20-18 24-8-4-18-12-18-24Z"
        fill="#467e6d"
        stroke="#a8e8d5"
      />
      <path
        d="M32 46c-2-9 1-17 6-21 6-5 16-5 22 0 4 4 5 10 5 16-6-3-10-7-13-12-6 7-12 11-20 12Z"
        fill="#224c42"
        stroke="#8fd0ba"
        strokeLinejoin="round"
      />
      <path
        d="M31 47c2 14 9 21 17 25 8-4 15-11 17-25M38 46h6m8 0h6m-9 2-2 8h3m-6 6 4 1 4-1"
        fill="none"
        stroke="#c5f9ec"
        strokeLinecap="round"
      />
      <path d="m35 77 13 10 13-10m-13 10v5" fill="none" stroke="#d1fbef" />
      <g className={styles.scan} stroke="#baf8ec" strokeWidth="1">
        <path d="M20 24h56m-51 3h46" />
      </g>
      <path d="M18 96h60l7 7H11Z" fill="#355649" stroke="#a4cbb8" />
      <path d="M30 107h36" stroke="#78bfae" strokeLinecap="round" />
    </svg>
  );
}
