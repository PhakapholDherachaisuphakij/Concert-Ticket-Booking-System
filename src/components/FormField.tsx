import type { ReactNode } from 'react';
import styles from '@/index.module.css';

export interface FormFieldProps {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

export function FormField({ label, required = false, error, children }: FormFieldProps) {
  return (
    <label className={styles['form-field-field']}>
      <span className={styles['form-field-label']}>
        {label}
        {required && <span className={styles['form-field-required']}>*</span>}
      </span>
      {children}
      {error && (
        <span className={styles['form-field-error']} role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
