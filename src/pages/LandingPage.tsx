import { Link, useLoaderData } from 'react-router';
import { Badge } from '@/components/Badge';
import { useAuth } from '@/context/AppContext';
import type { LandingLoaderData } from '@/routes/concertRoutes';
import styles from '@/styles/pages/LandingPage.module.css';
import { formatDate } from '@/utils/formatters';

export function LandingPage() {
  const { hotConcerts } = useLoaderData<LandingLoaderData>();
  const { isAuthenticated } = useAuth();

  const featuredShow = hotConcerts[0];
  const leadHotShow = hotConcerts[1] ?? hotConcerts[0];
  const secondaryHotShows = hotConcerts.slice(2, 5);

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <div className={styles.heroTop}>
            <span className={styles.eyebrow}>2026 Concert Season</span>
            <h1 className={styles.heroTitle}>
              Live Music, Curated for Every Stage.
            </h1>
            <p className={styles.heroSubtitle}>
              Discover arena tours, indie festivals, and intimate acoustic sessions in one clean editorial guide.
            </p>
            <div className={styles.heroActions}>
              <Link to="/concerts" className={styles.primaryLink}>
                Explore Concerts
              </Link>
              {!isAuthenticated && (
                <Link to="/login" className={styles.secondaryLink}>
                  Sign In
                </Link>
              )}
            </div>
          </div>

          <div className={styles.statsBar}>
            <div>
              <span className={styles.statValue}>{hotConcerts.length}+</span>
              <span className={styles.statLabel}>Hot Shows</span>
            </div>
            <div>
              <span className={styles.statValue}>8</span>
              <span className={styles.statLabel}>Music Genres</span>
            </div>
            <div>
              <span className={styles.statValue}>Instant</span>
              <span className={styles.statLabel}>Seat Check</span>
            </div>
          </div>
        </div>

        {featuredShow && featuredShow.imageUrl && (
          <Link to={`/concerts/${featuredShow.id}`} className={styles.heroVisual}>
            <img
              src={featuredShow.imageUrl}
              alt={featuredShow.title}
              className={styles.heroImage}
            />
            <div className={styles.heroCaption}>
              <span className={styles.heroCaptionLabel}>Featured Show</span>
              <h2 className={styles.heroCaptionTitle}>{featuredShow.title}</h2>
              <p className={styles.heroCaptionMeta}>
                {featuredShow.venue} &middot; {formatDate(featuredShow.date)}
              </p>
            </div>
          </Link>
        )}
      </section>

      {leadHotShow && (
        <section>
          <div className={styles.sectionHeader}>
            <h2 className={styles.sectionTitle}>Trending Hot Shows</h2>
            <Link to="/concerts?hot=true" className={styles.viewAllLink}>
              View all hot &rarr;
            </Link>
          </div>

          <div className={styles.editorialGrid}>
            <Link to={`/concerts/${leadHotShow.id}`} className={styles.leadCard}>
              {leadHotShow.imageUrl && (
                <img
                  src={leadHotShow.imageUrl}
                  alt={leadHotShow.title}
                  className={styles.leadImage}
                  loading="lazy"
                />
              )}
              <div className={styles.leadBody}>
                <div>
                  <div className={styles.badgeRow}>
                    <Badge variant="hot">HOT</Badge>
                    <Badge>{leadHotShow.genre}</Badge>
                  </div>
                  <h3 className={styles.leadTitle}>{leadHotShow.title}</h3>
                </div>
                <div className={styles.meta}>
                  <div>{leadHotShow.artist}</div>
                  <div>
                    {leadHotShow.venue} &middot; {formatDate(leadHotShow.date)}
                  </div>
                </div>
              </div>
            </Link>

            {secondaryHotShows.map((concert) => (
              <Link
                key={concert.id}
                to={`/concerts/${concert.id}`}
                className={styles.showCard}
              >
                {concert.imageUrl && (
                  <img
                    src={concert.imageUrl}
                    alt={concert.title}
                    className={styles.cardImage}
                    loading="lazy"
                  />
                )}
                <div className={styles.cardBody}>
                  <div className={styles.badgeRow}>
                    <Badge variant="hot">HOT</Badge>
                    <Badge>{concert.genre}</Badge>
                  </div>
                  <h3 className={styles.cardTitle}>{concert.title}</h3>
                  <span className={styles.meta}>
                    {concert.artist} &middot; {formatDate(concert.date)} &middot;{' '}
                    {concert.availableSeats > 0
                      ? `${concert.availableSeats} tickets left`
                      : 'Sold Out'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className={styles.editorialStrip}>
        <div className={styles.stepItem}>
          <span className={styles.stepNumber}>01</span>
          <h3 className={styles.stepTitle}>Browse Freely</h3>
          <p className={styles.muted}>
            Explore every concert, venue, and genre before creating an account.
          </p>
        </div>
        <div className={styles.stepItem}>
          <span className={styles.stepNumber}>02</span>
          <h3 className={styles.stepTitle}>Sign In to Reserve</h3>
          <p className={styles.muted}>
            Login with your user account whenever you are ready to add tickets.
          </p>
        </div>
        <div className={styles.stepItem}>
          <span className={styles.stepNumber}>03</span>
          <h3 className={styles.stepTitle}>Simple Checkout</h3>
          <p className={styles.muted}>
            Review ticket quantities and total price in a single clean summary.
          </p>
        </div>
      </section>
    </div>
  );
}
