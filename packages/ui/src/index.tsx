import type { AnchorHTMLAttributes, ReactNode } from 'react';

type ButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  variant?: 'primary' | 'ghost';
};
export function Button({ children, variant = 'primary', ...props }: ButtonProps) {
  const base = {
    padding: '12px 19px',
    borderRadius: 999,
    fontWeight: 700,
    fontSize: 14,
    display: 'inline-block',
  };
  const style =
    variant === 'primary'
      ? { ...base, background: '#e55978', color: 'white' }
      : { ...base, color: '#1f2023' };
  return (
    <a {...props} style={{ ...style, ...props.style }}>
      {children}
    </a>
  );
}
