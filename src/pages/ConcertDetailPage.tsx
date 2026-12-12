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

  const isAvailable = concert.availableSeats > 0 && concert.status === 'active';

  return (
    <section>
      <div className={styles.heroSection}>
        <div
          className={styles.heroBackdrop}
          style={{ backgroundImage: `url(${concert.imageUrl})` }}
          aria-hidden="true"
        />
        <div className={styles.heroOverlay} aria-hidden="true" />

        <div className={styles.heroContent}>
          <Link to="/" className={styles.backLink}>
            &larr; Back to Concerts
          </Link>

          <div className={styles.heroRow}>
            <div className={styles.posterCol}>
              <div className={styles.posterWrapper}>
                <img
                  src={concert.imageUrl}
                  alt={concert.title}
                  className={styles.posterImage}
                />
              </div>
            </div>

            <div className={styles.blurCard}>
              <div>
                <div className={styles.header}>
                  <div className={styles.badges}>
                    <Badge>{concert.genre}</Badge>
                    {concert.isHot && <Badge variant="hot">HOT</Badge>}
                  </div>
                  <Badge variant={concert.status === 'active' ? 'success' : 'muted'}>
                    {concert.status}
                  </Badge>
                </div>

                <h1 className={styles.title}>{concert.title}</h1>

                <dl className={styles.metaGrid}>
                  <div>
                    <dt>Artist</dt>
                    <dd>{concert.artist}</dd>
                  </div>
                  <div>
                    <dt>Venue</dt>
                    <dd>{concert.venue}</dd>
                  </div>
                  <div>
                    <dt>Date</dt>
                    <dd>{formatDate(concert.date)}</dd>
                  </div>
                  <div>
                    <dt>Ticket Price</dt>
                    <dd>{formatCurrency(concert.price)}</dd>
                  </div>
                  <div>
                    <dt>Available Seats</dt>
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
                  {concert.availableSeats > 0 ? 'Add Ticket to Cart' : 'Sold Out'}
                </Button>

                <a href="#concert-details" className={styles.viewDetailsBtn}>
                  View Details &darr;
                </a>

                {isAdmin && (
                  <Link
                    to={`/admin/concerts/${concert.id}/edit`}
                    className={styles.editLink}
                  >
                    Edit Concert
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="concert-details">
        <Card>
          <h2>Concert Details</h2>
          <p className={styles.muted}>
            {concert.description || 'No additional description provided.'}
          </p>
        </Card>
      </div>
    </section>
  );
}
