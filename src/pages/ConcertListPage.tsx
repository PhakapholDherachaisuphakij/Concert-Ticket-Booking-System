import { useEffect, useState } from 'react';
import { Form, Link, useLoaderData, useSubmit } from 'react-router';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useCart } from '@/context/AppContext';
import type { ConcertsLoaderData } from '@/routes/concertRoutes';
import styles from '@/styles/pages/ConcertListPage.module.css';
import { formatCurrency, formatDate } from '@/utils/formatters';

function buildFilterParams(search: string, genre: string, hot: boolean) {
  const params: Record<string, string> = {};
  if (search.trim()) {
    params.search = search.trim();
  }
  if (genre) {
    params.genre = genre;
  }
  if (hot) {
    params.hot = 'true';
  }
  return params;
}

export function ConcertListPage() {
  const { concerts, hotConcerts, filters } = useLoaderData<ConcertsLoaderData>();
  const submit = useSubmit();
  const { dispatch } = useCart();

  const [searchTerm, setSearchTerm] = useState(filters.search ?? '');

  useEffect(() => {
    setSearchTerm(filters.search ?? '');
  }, [filters.search]);

  useEffect(() => {
    if (searchTerm === (filters.search ?? '')) {
      return;
    }

    const timer = window.setTimeout(() => {
      submit(
        buildFilterParams(searchTerm, filters.genre ?? '', Boolean(filters.hot)),
        { method: 'get', replace: true, preventScrollReset: true },
      );
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchTerm, filters.search, filters.genre, filters.hot, submit]);

  const handleResetFilters = () => {
    setSearchTerm('');
    submit({}, { method: 'get', replace: true, preventScrollReset: true });
  };

  const featuredConcerts = hotConcerts.slice(0, 4);
  const hasActiveFilters = Boolean(searchTerm || filters.genre || filters.hot);

  return (
    <section>
      {featuredConcerts.length > 0 && (
        <div className={styles.recommendSection}>
          <div className={styles.recommendHeader}>
            <h1 className={styles.recommendTitle}>Hot Concerts Right Now</h1>
          </div>

          <div className={styles.recommendGrid}>
            {featuredConcerts.map((concert) => (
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
      )}

      <div className={styles.header}>
        <div>
          <h1>All Concerts</h1>
          <p className={styles.muted}>
            Discover upcoming live concerts, filter by genre or hot events, and add tickets to cart.
          </p>
        </div>
      </div>

      <Form method="get" className={styles.filterBar} preventScrollReset>
        <input
          type="search"
          name="search"
          className={styles.searchInput}
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Search concert, artist, or venue..."
          aria-label="Search concerts"
        />

        <select
          name="genre"
          className={styles.selectInput}
          value={filters.genre ?? ''}
          onChange={(event) =>
            submit(
              buildFilterParams(searchTerm, event.target.value, Boolean(filters.hot)),
              { method: 'get', replace: true, preventScrollReset: true },
            )
          }
          aria-label="Filter by genre"
        >
          <option value="">All Genres</option>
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
            onChange={(event) =>
              submit(
                buildFilterParams(searchTerm, filters.genre ?? '', event.target.checked),
                { method: 'get', replace: true, preventScrollReset: true },
              )
            }
          />
          <span>Hot Only</span>
        </label>

        {hasActiveFilters && (
          <Button variant="secondary" size="sm" onClick={handleResetFilters}>
            Reset
          </Button>
        )}
      </Form>

      {concerts.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No concerts match your current filters.</p>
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
                {concert.isHot && <Badge variant="hot">HOT</Badge>}
              </div>

              <h2 className={styles.title}>
                <Link to={`/concerts/${concert.id}`}>{concert.title}</Link>
              </h2>

              <div className={styles.meta}>
                <span>Venue: {concert.venue}</span>
                <span>Date: {formatDate(concert.date)}</span>
                <strong>{formatCurrency(concert.price)}</strong>
              </div>

              <div className={styles.cardFooter}>
                <Link to={`/concerts/${concert.id}`} className={styles.detailsLink}>
                  Details
                </Link>
                <Button
                  size="sm"
                  className={styles.cartButton}
                  disabled={concert.availableSeats <= 0 || concert.status !== 'active'}
                  onClick={() =>
                    dispatch({ type: 'ADD_TO_CART', payload: { concert, quantity: 1 } })
                  }
                >
                  {concert.availableSeats > 0 ? 'Add Ticket' : 'Sold Out'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </section>
  );
}
