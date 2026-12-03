import Link from 'next/link';
import type { ComponentProps } from 'react';

/**
 * Shared buttons and button-styled links (D2).
 * - `primary`: one per view, the main next step (forest, ivory text).
 * - `secondary`: alternative actions (outlined).
 * - `quiet`: low-emphasis text action (underlined).
 * Every variant keeps a 44px minimum target and the global focus ring.
 */
export type ButtonVariant = 'primary' | 'secondary' | 'quiet';

const base =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-[3px] px-5 py-2.5 text-base font-medium ' +
  'transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-forest text-ivory hover:bg-forest-deep',
  secondary: 'border border-line bg-transparent text-charcoal hover:border-charcoal hover:bg-limestone',
  quiet: 'px-2 text-charcoal underline decoration-line underline-offset-4 hover:decoration-charcoal',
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
