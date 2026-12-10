import styles from '@/styles/components/LoadingScreen.module.css';

export interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = 'กำลังโหลดข้อมูล...' }: LoadingScreenProps) {
  return (
    <div className={styles.container} role="status" aria-live="polite">
      <div className={styles.spinner} aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
