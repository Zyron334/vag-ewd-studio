import type { BrandId } from '../types';

export function BrandLogo({ brandId, size = 34 }: { brandId: BrandId; size?: number }) {
  const s = size;
  switch (brandId) {
    case 'vw':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" fill="none" aria-hidden>
          <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2.4" />
          <path d="M12.2 11.5L18 24.8L20 20L22 24.8L27.8 11.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M9.8 16.5L15.6 29.8L20 19.6L24.4 29.8L30.2 16.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'audi':
      return (
        <svg width={s * 1.45} height={s * 0.72} viewBox="0 0 64 26" fill="none" aria-hidden>
          <circle cx="13" cy="13" r="9.5" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="25.5" cy="13" r="9.5" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="38" cy="13" r="9.5" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="50.5" cy="13" r="9.5" stroke="currentColor" strokeWidth="2.2" />
        </svg>
      );
    case 'skoda':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" fill="none" aria-hidden>
          <circle cx="20" cy="20" r="17.5" stroke="currentColor" strokeWidth="2.2" />
          <path d="M10 21C13 15 20 12 29 14C24 16 21 18 20 22L28 21C23 24 19 26 13 26L10 21Z" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
          <circle cx="24" cy="18.5" r="1.4" fill="currentColor" />
        </svg>
      );
    case 'seat':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" fill="none" aria-hidden>
          <path d="M9 14C9 11 12 9 16 9H30L28 15H16C14.5 15 14 16 14 17H26C29.5 17 31 19 31 22V25C31 28.5 28.5 31 24.5 31H9L11 25H24C25.5 25 26 24 26 23H14C10.8 23 9 21 9 18V14Z" stroke="currentColor" strokeWidth="2.1" strokeLinejoin="round" />
        </svg>
      );
    case 'cupra':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" fill="none" aria-hidden>
          <path d="M10 10L20 31L30 10L20 18L10 10Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M15 20L20 30L25 20" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" />
        </svg>
      );
    case 'porsche':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" fill="none" aria-hidden>
          <path d="M10 7H30V21C30 28 20 34 20 34C20 34 10 28 10 21V7Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M10 18H30M20 7V34" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      );
    case 'bentley':
      return (
        <svg width={s * 1.35} height={s * 0.72} viewBox="0 0 58 26" fill="none" aria-hidden>
          <path d="M4 9H21M7 13H21M10 17H21M54 9H37M51 13H37M48 17H37" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="29" cy="13" rx="8.5" ry="9" stroke="currentColor" strokeWidth="2.2" />
          <text x="29" y="16.5" textAnchor="middle" fill="currentColor" fontSize="11" fontWeight="700" fontFamily="serif">B</text>
        </svg>
      );
    case 'lamborghini':
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" fill="none" aria-hidden>
          <path d="M10 9L20 6L30 9L28 24L20 34L12 24L10 9Z" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M14 15L20 12L26 15L22 25L20 27L18 25L14 15Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
        </svg>
      );
  }
}
