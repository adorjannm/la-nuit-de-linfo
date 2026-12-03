import Link from 'next/link';
import type { ComponentProps } from 'react';

/**
 * Shared buttons and button-styled links (D2).
 * - `primary`: one per view, the main next step. Forest on paper, brass in the dark halls,
 *   gold in the Hall of Tomorrow (the surface decides, via the semantic `accent` colour).
 * - `secondary`: alternative actions (outlined).
 * - `quiet`: low-emphasis text action (underlined).
 * Every variant keeps a 44px minimum target and the global focus ring.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'quiet';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[2px] px-5 py-2.5 text-base font-medium ' +
  'transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-ink hover:bg-accent-hover',
  secondary:
    'border border-rule-strong bg-transparent text-ink hover:border-ink hover:bg-surface-raised',
  quiet: 'px-2 text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-highlight',
};

export function buttonClasses(variant: ButtonVariant = 'primary', className = ''): string {
  return `${base} ${variants[variant]} ${className}`.trim();
}

export function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClasses(variant, className)} {...props} />;
}

export function ButtonLink({
  variant = 'primary',
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={buttonClasses(variant, className)} {...props} />;
}
