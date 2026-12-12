import { useEffect, useRef, useState } from 'react';
import { Form, Link, useLoaderData, useSubmit } from 'react-router';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useCart } from '@/context/AppContext';
import type { ConcertsLoaderData } from '@/routes/concertRoutes';
import styles from '@/styles/pages/ConcertListPage.module.css';
import { formatDate } from '@/utils/formatters';

export function ConcertListPage() {
  const { concerts, hotConcerts, filters } = useLoaderData<ConcertsLoaderData>();
  const submit = useSubmit();
  const { dispatch } = useCart();

  const formRef = useRef<HTMLFormElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState(filters.search ?? '');
  const [selectedGenre, setSelectedGenre] = useState(filters.genre ?? '');
  const [onlyHot, setOnlyHot] = useState(Boolean(filters.hot));

  const recommendedConcerts =
    hotConcerts ?? concerts.filter((concert) => concert.isHot && concert.imageUrl);

  const [itemsPerPage, setItemsPerPage] = useState(4);
  const [currentPage, setCurrentPage] = useState(0);
  const [isPaused, setIsPaused] = useState(false);


  useEffect(() => {
    if (searchTerm === (filters.search ?? '')) return;

    const timer = setTimeout(() => {
      if (formRef.current) {
        submit(formRef.current, { replace: true, preventScrollReset: true });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchTerm, filters.search, submit]);

  useEffect(() => {
    const updateItemsPerPage = () => {
      if (window.innerWidth <= 560) {
        setItemsPerPage(1);
      } else if (window.innerWidth <= 900) {
        setItemsPerPage(2);
      } else {
        setItemsPerPage(4);
      }
    };

    updateItemsPerPage();
    window.addEventListener('resize', updateItemsPerPage);
    return () => window.removeEventListener('resize', updateItemsPerPage);
  }, []);

  const totalPages = Math.max(1, Math.ceil(recommendedConcerts.length / itemsPerPage));
  const activePage = currentPage % totalPages;

  useEffect(() => {
    if (totalPages <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentPage((prev) => (prev + 1) % totalPages);
    }, 4500);

    return () => clearInterval(timer);
  }, [totalPages, isPaused]);

  const handlePrevPage = () => {
    setCurrentPage((prev) => (prev === 0 ? totalPages - 1 : prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => (prev + 1) % totalPages);
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedGenre('');
    setOnlyHot(false);
    submit({}, { method: 'get', replace: true, preventScrollReset: true });
    searchInputRef.current?.focus();
  };

  return (
    <section>
      {recommendedConcerts.length > 0 && (
        <div
          className={styles.recommendSection}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className={styles.recommendHeader}>
            <h1 className={styles.recommendTitle}>คอนเสิร์ตที่ป็อปที่สุดในตอนนี้</h1>
          </div>

          <div className={styles.sliderWrapper}>
            {totalPages > 1 && (
              <button
                type="button"
                className={`${styles.navButton} ${styles.navLeft}`}
                onClick={handlePrevPage}
                aria-label="หน้าก่อนหน้า"
              >
                &#8249;
              </button>
            )}

            <div className={styles.sliderViewport}>
              <div
                className={styles.sliderTrack}
                style={{
                  transform: `translateX(calc(-${activePage * 100}% - ${activePage * 0.75}rem))`,
                }}
              >
                {recommendedConcerts.map((concert) => (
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
            </div>

            {totalPages > 1 && (
              <button
                type="button"
                className={`${styles.navButton} ${styles.navRight}`}
                onClick={handleNextPage}
                aria-label="หน้าถัดไป"
              >
                &#8250;
              </button>
            )}
          </div>

          {totalPages > 1 && (
            <div className={styles.dotsContainer}>
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  className={`${styles.dot} ${
                    index === activePage ? styles.dotActive : ''
                  }`}
                  onClick={() => setCurrentPage(index)}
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
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="ค้นหาชื่อคอนเสิร์ต, ศิลปิน หรือสถานที่จัดงาน..."
          aria-label="ค้นหาคอนเสิร์ต"
        />

        <select
          name="genre"
          className={styles.selectInput}
          value={selectedGenre}
          onChange={(event) => {
            setSelectedGenre(event.target.value);
            submit(event.currentTarget.form, {
              replace: true,
              preventScrollReset: true,
            });
          }}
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
            onChange={(event) => {
              setOnlyHot(event.target.checked);
              submit(event.currentTarget.form, {
                replace: true,
                preventScrollReset: true,
              });
            }}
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

              <h2 className={styles.title}>
                <Link to={`/concerts/${concert.id}`}>{concert.title}</Link>
              </h2>

              <div className={styles.meta}>
                <span>สถานที่: {concert.venue}</span>
                <span>วันที่แสดง: {formatDate(concert.date)}</span>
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