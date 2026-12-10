import { useRef, useState } from 'react';
import { Form, Link, useLoaderData, useSubmit } from 'react-router';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useCart } from '@/context/AppContext';
import type { ConcertsLoaderData } from '@/routes/concertRoutes';
import styles from '@/styles/pages/ConcertListPage.module.css';
import { formatCurrency, formatDate, truncateText } from '@/utils/formatters';

export function ConcertListPage() {
  const { concerts, filters } = useLoaderData<ConcertsLoaderData>();
  const submit = useSubmit();
  const { dispatch } = useCart();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState(filters.search ?? '');
  const [selectedGenre, setSelectedGenre] = useState(filters.genre ?? '');
  const [onlyHot, setOnlyHot] = useState(Boolean(filters.hot));

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedGenre('');
    setOnlyHot(false);
    submit({}, { method: 'get', replace: true });
    searchInputRef.current?.focus();
  };

  return (
    <section>
      <div className={styles.header}>
        <div>
          <h1>คอนเสิร์ตทั้งหมด</h1>
          <p className={styles.muted}>
            ค้นหาคอนเสิร์ตที่กำลังจะมาถึง กรองตามแนวเพลงหรือคอนเสิร์ตยอดนิยม และเพิ่มบัตรลงตะกร้า
          </p>
        </div>
      </div>

      <Form
        method="get"
        className={styles.filterBar}
        onChange={(event) => {
          submit(event.currentTarget, { replace: true });
        }}
      >
        <input
          ref={searchInputRef}
          type="search"
          name="search"
          className={styles.searchInput}
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="ค้นหาชื่อคอนเสิร์ต, ศิลปิน หรือสถานที่จัดงาน..."
          aria-label="ค้นหาคอนเสิร์ต"
        />

        <select
          name="genre"
          className={styles.selectInput}
          value={selectedGenre}
          onChange={(event) => setSelectedGenre(event.target.value)}
          aria-label="กรองตามแนวเพลง"
        >
          <option value="">ทุกแนวเพลง</option>
          <option value="pop">Pop</option>
          <option value="rock">Rock</option>
          <option value="indie">Indie</option>
          <option value="synthwave">Synthwave</option>
          <option value="electronic">Electronic</option>
          <option value="jazz">Jazz</option>
          <option value="classical">Classical</option>
          <option value="acoustic">Acoustic</option>
        </select>

        <label className={styles.hotToggle}>
          <input
            type="checkbox"
            name="hot"
            value="true"
            checked={onlyHot}
            onChange={(event) => setOnlyHot(event.target.checked)}
          />
          <span>เฉพาะยอดนิยม (Hot)</span>
        </label>

        {(searchTerm || selectedGenre || onlyHot) && (
          <Button variant="secondary" size="sm" onClick={handleResetFilters}>
            ล้างตัวกรอง
          </Button>
        )}
      </Form>

      {concerts.length === 0 ? (
        <div className={styles.emptyState}>
          <p>ไม่พบคอนเสิร์ตที่ตรงกับเงื่อนไขการค้นหา</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {concerts.map((concert) => (
            <Card key={concert.id} hoverable>
              <div className={styles.cardHeader}>
                <div className={styles.badgeGroup}>
                  <Badge>{concert.genre}</Badge>
                  {concert.isHot && <Badge variant="hot">ยอดนิยม</Badge>}
                </div>
                <Badge variant={concert.status === 'active' ? 'success' : 'muted'}>
                  {concert.status === 'active' ? 'เปิดขาย' : 'ปิดขาย'}
                </Badge>
              </div>

              <h2 className={styles.title}>
                <Link to={`/concerts/${concert.id}`}>{concert.title}</Link>
              </h2>

              <div className={styles.meta}>
                <span>ศิลปิน: {concert.artist}</span>
                <span>สถานที่: {concert.venue}</span>
                <span>วันที่แสดง: {formatDate(concert.date)}</span>
              </div>

              <p className={styles.muted}>{truncateText(concert.description, 95)}</p>

              <div className={styles.cardFooter}>
                <strong>{formatCurrency(concert.price)}</strong>
                <div className={styles.actions}>
                  <Link to={`/concerts/${concert.id}`} className={styles.detailsLink}>
                    รายละเอียด
                  </Link>
                  <Button
                    size="sm"
                    disabled={concert.availableSeats <= 0 || concert.status !== 'active'}
                    onClick={() =>
                      dispatch({ type: 'ADD_TO_CART', payload: { concert, quantity: 1 } })
                    }
                  >
                    {concert.availableSeats > 0 ? 'เพิ่มลงตะกร้า' : 'บัตรหมด'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
