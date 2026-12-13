import { Link } from 'react-router';
import styles from '@/index.module.css';

export function NotFoundPage() {
  return (
    <section className={styles['state-state-page']}>
      <h1>404 - Page Not Found</h1>
      <p className={styles['state-muted']}>The page you requested does not exist.</p>
      <Link to="/" className={styles['state-link-btn']}>
        Back to Concerts
      </Link>
    </section>
  );
}
