
import styles from '@/index.module.css';

export interface LoadingScreenProps {
  message?: string;
}

export function LoadingScreen({ message = 'Loading...' }: LoadingScreenProps) {
  return (
    <div className={styles['loading-screen-container']} role="status" aria-live="polite">
      <div className={styles['loading-screen-spinner']} aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}
