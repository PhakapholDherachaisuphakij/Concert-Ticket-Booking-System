import { useRef } from 'react';
import { Link, useLoaderData } from 'react-router';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useAuth, useCart } from '@/context/AppContext';
import type { ConcertDetailLoaderData } from '@/routes/concertRoutes';
import styles from '@/styles/pages/ConcertDetailPage.module.css';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function ConcertDetailPage() {
  const { concert } = useLoaderData<ConcertDetailLoaderData>();
  const { isAdmin } = useAuth();
  const { dispatch } = useCart();
  const detailsRef = useRef<HTMLDivElement>(null);

  const isAvailable = concert.availableSeats > 0 && concert.status === 'active';

  const scrollToDetails = () => {
    detailsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section>
      {/* ส่วนบน: Zipevent Hero Banner */}
      <div className={styles.heroSection}>
        <div
          className={styles.heroBackdrop}
          style={{ backgroundImage: `url(${concert.imageUrl})` }}
          aria-hidden="true"
        />
        <div className={styles.heroOverlay} aria-hidden="true" />

        <div className={styles.heroContent}>
          <Link to="/" className={styles.backLink}>
            &larr; กลับไปหน้ารายการคอนเสิร์ต
          </Link>

          <div className={styles.heroRow}>
            {/* ฝั่งซ้าย: รูปโปสเตอร์ */}
            <div className={styles.posterCol}>
              <div className={styles.posterWrapper}>
                <img
                  src={concert.imageUrl}
                  alt={concert.title}
                  className={styles.posterImage}
                />
              </div>
            </div>

            {/* ฝั่งขวา: Blur Card ข้อมูลหลัก */}
            <div className={styles.blurCard}>
              <div>
                <div className={styles.header}>
                  <div className={styles.badges}>
                    <Badge>{concert.genre}</Badge>
                    {concert.isHot && <Badge variant="hot">ยอดนิยม</Badge>}
                  </div>
                  <Badge variant={concert.status === 'active' ? 'success' : 'muted'}>
                    {concert.status === 'active' ? 'เปิดขาย' : 'ปิดขาย'}
                  </Badge>
                </div>

                <h1 className={styles.title}>{concert.title}</h1>

                <dl className={styles.metaGrid}>
                  <div>
                    <dt>ศิลปิน</dt>
                    <dd>{concert.artist}</dd>
                  </div>
                  <div>
                    <dt>สถานที่จัดงาน</dt>
                    <dd>{concert.venue}</dd>
                  </div>
                  <div>
                    <dt>วันที่แสดง</dt>
                    <dd>{formatDate(concert.date)}</dd>
                  </div>
                  <div>
                    <dt>ราคาบัตร</dt>
                    <dd>{formatCurrency(concert.price)}</dd>
                  </div>
                  <div>
                    <dt>ที่นั่งคงเหลือ</dt>
                    <dd>
                      {concert.availableSeats} / {concert.totalSeats}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className={styles.actions}>
                <Button
                  className={styles.ticketBtn}
                  disabled={!isAvailable}
                  onClick={() =>
                    dispatch({ type: 'ADD_TO_CART', payload: { concert, quantity: 1 } })
                  }
                >
                  {concert.availableSeats > 0 ? 'เพิ่มบัตรลงตะกร้า' : 'บัตรหมด'}
                </Button>

                <button
                  type="button"
                  onClick={scrollToDetails}
                  className={styles.viewDetailsBtn}
                >
                  ดูรายละเอียด &darr;
                </button>

                {isAdmin && (
                  <Link
                    to={`/admin/concerts/${concert.id}/edit`}
                    className={styles.editLink}
                  >
                    แก้ไขคอนเสิร์ต
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ส่วนล่าง: ใช้ <Card> เดิมสำหรับรายละเอียดงาน */}
      <div ref={detailsRef}>
        <Card>
          <h2>รายละเอียดเพิ่มเติม</h2>
          <p className={styles.muted}>
            {concert.description || 'ไม่มีรายละเอียดเพิ่มเติม'}
          </p>
        </Card>
      </div>
    </section>
  );
}