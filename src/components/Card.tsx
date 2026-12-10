import type { ReactNode } from 'react';
import styles from '@/styles/components/Card.module.css';

export interface CardProps {
  children: ReactNode;
  hoverable?: boolean;
  className?: string;
}

export function Card({ children, hoverable = false, className = '' }: CardProps) {
  return (
    <article
      className={`${styles.card} ${hoverable ? styles.hoverable : ''} ${className}`.trim()}
    >
      {children}
    </article>
  );
}
