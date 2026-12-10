import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { ApiError } from '@/api/client';
import styles from '@/styles/pages/StatePage.module.css';

export function ErrorPage() {
  const error = useRouteError();

  let title = 'เกิดข้อผิดพลาด';
  let message = 'ไม่สามารถโหลดข้อมูลหน้านี้ได้ กรุณาลองใหม่อีกครั้ง';

  if (isRouteErrorResponse(error)) {
    title = `ข้อผิดพลาด ${error.status}`;
    message =
      typeof error.data === 'string' && error.data
        ? error.data
        : 'ไม่สามารถดำเนินการตามคำขอได้';
  } else if (error instanceof ApiError) {
    title = `ข้อผิดพลาดจากเซิร์ฟเวอร์ (${error.status})`;
    message = error.message;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <section className={styles.statePage} role="alert">
      <h1>{title}</h1>
      <p className={styles.muted}>{message}</p>
      <Link to="/" className={styles.linkBtn}>
        กลับไปหน้าคอนเสิร์ต
      </Link>
    </section>
  );
}
