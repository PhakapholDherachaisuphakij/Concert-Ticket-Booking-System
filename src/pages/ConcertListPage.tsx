import { useEffect, useRef, useState } from 'react';
import { Form, Link, useLoaderData, useSubmit } from 'react-router';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useCart } from '@/context/AppContext';
import type { ConcertsLoaderData } from '@/routes/concertRoutes';
import styles from '@/styles/pages/ConcertListPage.module.css';
import { formatCurrency, formatDate } from '@/utils/formatters';

const HOT_PAGE_SIZE = 4;

export function ConcertListPage() {
  const { concerts, hotConcerts, filters } = useLoaderData<ConcertsLoaderData>();
  const submit = useSubmit();
  const { dispatch } = useCart();

  const formRef = useRef<HTMLFormElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<number | null>(null);

  const [searchTerm, setSearchTerm] = useState(filters.search ?? '');
  const [hotPage, setHotPage] = useState(0);

  // Sync search input when URL filters change (e.g. Reset or browser back/forward)
  useEffect(() => {
    setSearchTerm(filters.search ?? '');
  }, [filters.search]);

  const totalHotPages = Math.max(1, Math.ceil(hotConcerts.length / HOT_PAGE_SIZE));
  const safeHotPage = Math.min(hotPage, totalHotPages - 1);
  const visibleHotConcerts = hotConcerts.slice(
    safeHotPage * HOT_PAGE_SIZE,
    safeHotPage * HOT_PAGE_SIZE + HOT_PAGE_SIZE,
  );

  const submitFilters = () => {
    if (formRef.current) {
      submit(formRef.current, { replace: true, preventScrollReset: true });
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchTerm(value);
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    debounceRef.current = window.setTimeout(() => {
      submitFilters();
    }, 300);
  };

  const handleResetFilters = () => {
    if (debounceRef.current) {
      window.clearTimeout(debounceRef.current);
    }
    setSearchTerm('');
    submit({}, { method: 'get', replace: true, preventScrollReset: true });
    searchInputRef.current?.focus();
  };

  const hasActiveFilters = Boolean(searchTerm || filters.genre || filters.hot);

  return (
    <section>
      {hotConcerts.length > 0 && (
        <div className={styles.recommendSection}>
          <div className={styles.recommendHeader}>
            <h1 className={styles.recommendTitle}>คอนเสิร์ตที่ป็อปที่สุดในตอนนี้</h1>
          </div>

          <div className={styles.sliderWrapper}>
            {totalHotPages > 1 && (
              <button
                type="button"
                className={`${styles.navButton} ${styles.navLeft}`}
                onClick={() =>
                  setHotPage((prev) => (prev - 1 + totalHotPages) % totalHotPages)
                }
                aria-label="หน้าก่อนหน้า"
              >
                &#8249;
              </button>
            )}

            <div className={styles.recommendGrid}>
              {visibleHotConcerts.map((concert) => (
                <Link
                  key={concert.id}
                  to={`/concerts/${concert.id}`}
                  className={styles.recommendCardItem}
                  aria-label={concert.title}
                >
                  <img
                    src={concert.imageUrl}
                    alt={concert.title}
                    className={styles.recommendImage}
                    loading="lazy"
                  />
                </Link>
              ))}
            </div>

            {totalHotPages > 1 && (
              <button
                type="button"
                className={`${styles.navButton} ${styles.navRight}`}
                onClick={() => setHotPage((prev) => (prev + 1) % totalHotPages)}
                aria-label="หน้าถัดไป"
              >
                &#8250;
              </button>
            )}
          </div>

          {totalHotPages > 1 && (
            <div className={styles.dotsContainer}>
              {Array.from({ length: totalHotPages }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className={`${styles.dot} ${
                    index === safeHotPage ? styles.dotActive : ''
                  }`}
                  onClick={() => setHotPage(index)}
                  aria-label={`ไปยังหน้าที่ ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <div className={styles.header}>
        <div>
          <h1>คอนเสิร์ตทั้งหมด</h1>
          <p className={styles.muted}>
            ค้นหาคอนเสิร์ตที่กำลังจะมาถึง กรองตามแนวเพลงหรือคอนเสิร์ตยอดนิยม และเพิ่มบัตรลงตะกร้า
          </p>
        </div>
      </div>

      <Form
        ref={formRef}
        method="get"
        className={styles.filterBar}
        preventScrollReset
      >
        <input
          ref={searchInputRef}
          type="search"
          name="search"
          className={styles.searchInput}
          value={searchTerm}
          onChange={(event) => handleSearchChange(event.target.value)}
          placeholder="ค้นหาชื่อคอนเสิร์ต, ศิลปิน หรือสถานที่จัดงาน..."
          aria-label="ค้นหาคอนเสิร์ต"
        />

        <select
          name="genre"
          className={styles.selectInput}
          value={filters.genre ?? ''}
          onChange={submitFilters}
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
            checked={Boolean(filters.hot)}
            onChange={submitFilters}
          />
          <span>เฉพาะยอดนิยม (Hot)</span>
        </label>

        {hasActiveFilters && (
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
              {concert.imageUrl && (
                <Link to={`/concerts/${concert.id}`} className={styles.imageWrapper}>
                  <img
                    src={concert.imageUrl}
                    alt={concert.title}
                    className={styles.cardImage}
                    loading="lazy"
                  />
                </Link>
              )}

              <div className={styles.badgeGroup}>
                <Badge>{concert.genre}</Badge>
                {concert.isHot && <Badge variant="hot">ยอดนิยม</Badge>}
              </div>

              <h2 className={styles.title}>
                <Link to={`/concerts/${concert.id}`}>{concert.title}</Link>
              </h2>

              <div className={styles.meta}>
                <span>สถานที่: {concert.venue}</span>
                <span>วันที่แสดง: {formatDate(concert.date)}</span>
                <strong>{formatCurrency(concert.price)}</strong>
              </div>

              <div className={styles.cardFooter}>
                <Link to={`/concerts/${concert.id}`} className={styles.detailsLink}>
                  รายละเอียด
                </Link>
                <Button
                  size="sm"
                  className={styles.cartButton}
                  disabled={concert.availableSeats <= 0 || concert.status !== 'active'}
                  onClick={() =>
                    dispatch({ type: 'ADD_TO_CART', payload: { concert, quantity: 1 } })
                  }
                >
                  {concert.availableSeats > 0 ? 'เพิ่มลงตะกร้า' : 'บัตรหมด'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
