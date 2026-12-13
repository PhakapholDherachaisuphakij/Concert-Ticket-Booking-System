import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from '@/index.module.css';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md';
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${styles['button-btn']} ${styles[`button-${variant}`]} ${styles[`button-${size}`]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
