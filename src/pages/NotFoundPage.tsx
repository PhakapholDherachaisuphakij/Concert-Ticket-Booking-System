import { Link } from 'react-router';
import styles from '@/styles/pages/StatePage.module.css';

export function NotFoundPage() {
  return (
    <section className={styles.statePage}>
      <h1>404 - ไม่พบหน้าที่ต้องการ</h1>
      <p className={styles.muted}>ไม่พบหน้าเว็บที่คุณกำลังค้นหา</p>
      <Link to="/" className={styles.linkBtn}>
        กลับไปหน้าคอนเสิร์ต
      </Link>
    </section>
  );
}
