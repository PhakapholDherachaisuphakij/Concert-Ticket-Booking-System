import type { ReactNode } from 'react';
import styles from '@/index.module.css';

export interface BadgeProps {
  variant?: 'default' | 'hot' | 'success' | 'muted';
  children: ReactNode;
}

export function Badge({ variant = 'default', children }: BadgeProps) {
  return <span className={`${styles.badge} ${styles[`badge-${variant}`]}`}>{children}</span>;
}
