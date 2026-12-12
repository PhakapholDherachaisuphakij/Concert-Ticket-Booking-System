import { Link } from 'react-router';
import styles from '@/styles/pages/StatePage.module.css';

export function NotFoundPage() {
  return (
    <section className={styles.statePage}>
      <h1>404 - Page Not Found</h1>
      <p className={styles.muted}>The page you requested does not exist.</p>
      <Link to="/" className={styles.linkBtn}>
        Back to Concerts
      </Link>
    </section>
  );
}
