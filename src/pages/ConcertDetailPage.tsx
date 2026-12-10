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

  return (
    <section>
      <Link to="/" className={styles.backLink}>
        &larr; กลับไปหน้ารายการคอนเสิร์ต
      </Link>

      <Card>
        <div className={styles.header}>
          <div className={styles.badges}>
            <Badge>{concert.genre}</Badge>
            {concert.isHot && <Badge variant="hot">ยอดนิยม</Badge>}
          </div>
          <Badge variant={concert.status === 'active' ? 'success' : 'muted'}>
            {concert.status === 'active' ? 'เปิดขาย' : 'ปิดขาย'}
          </Badge>
        </div>

        <h1>{concert.title}</h1>
        <p className={styles.muted}>{concert.description || 'ไม่มีรายละเอียดเพิ่มเติม'}</p>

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

        <div className={styles.actions}>
          <Button
            disabled={concert.availableSeats <= 0 || concert.status !== 'active'}
            onClick={() =>
              dispatch({ type: 'ADD_TO_CART', payload: { concert, quantity: 1 } })
            }
          >
            {concert.availableSeats > 0 ? 'เพิ่มบัตรลงตะกร้า' : 'บัตรหมด'}
          </Button>
          {isAdmin && (
            <Link to={`/admin/concerts/${concert.id}/edit`} className={styles.editLink}>
              แก้ไขคอนเสิร์ต
            </Link>
          )}
        </div>
      </Card>
    </section>
  );
}
