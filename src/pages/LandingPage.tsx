import { Link, useLoaderData } from 'react-router';
import styles from '@/index.module.css';
import { Badge } from '@/components/Badge';
import { useApp } from '@/context/AppContext';
import type { landingLoader } from '@/routes/concertRoutes';
import { formatDate } from '@/utils/formatters';

export function LandingPage() {
  const { hotConcerts } = useLoaderData<typeof landingLoader>();
  const { isAuthenticated } = useApp();

  const featuredShow = hotConcerts[0];
  const leadHotShow = hotConcerts[1] ?? hotConcerts[0];
  const secondaryHotShows = hotConcerts.slice(2, 5);

  return (
    <div className={styles['landing-page']}>
      <section className={styles['landing-hero']}>
        <div className={styles['landing-hero-text']}>
          <div className={styles['landing-hero-top']}>
            <span className={styles['landing-eyebrow']}>2026 Concert Season</span>
            <h1 className={styles['landing-hero-title']}>
              Live Music, Curated for Every Stage.
            </h1>
            <p className={styles['landing-hero-subtitle']}>
              Discover arena tours, indie festivals, and intimate acoustic sessions in one clean editorial guide.
            </p>
            <div className={styles['landing-hero-actions']}>
              <Link to="/concerts" className={styles['landing-primary-link']}>
                Explore Concerts
              </Link>
              {!isAuthenticated && (
                <Link to="/login" className={styles['landing-secondary-link']}>
                  Sign In
                </Link>
              )}
            </div>
          </div>

          <div className={styles['landing-stats-bar']}>
            <div>
              <span className={styles['landing-stat-value']}>{hotConcerts.length}+</span>
              <span className={styles['landing-stat-label']}>Hot Shows</span>
            </div>
            <div>
              <span className={styles['landing-stat-value']}>8</span>
              <span className={styles['landing-stat-label']}>Music Genres</span>
            </div>
            <div>
              <span className={styles['landing-stat-value']}>Instant</span>
              <span className={styles['landing-stat-label']}>Seat Check</span>
            </div>
          </div>
        </div>

        {featuredShow && featuredShow.imageUrl && (
          <Link to={`/concerts/${featuredShow.id}`} className={styles['landing-hero-visual']}>
            <img
              src={featuredShow.imageUrl}
              alt={featuredShow.title}
              className={styles['landing-hero-image']}
            />
            <div className={styles['landing-hero-caption']}>
              <span className={styles['landing-hero-caption-label']}>Featured Show</span>
              <h2 className={styles['landing-hero-caption-title']}>{featuredShow.title}</h2>
              <p className={styles['landing-hero-caption-meta']}>
                {featuredShow.venue} &middot; {formatDate(featuredShow.date)}
              </p>
            </div>
          </Link>
        )}
      </section>

      {leadHotShow && (
        <section>
          <div className={styles['landing-section-header']}>
            <h2 className={styles['landing-section-title']}>Trending Hot Shows</h2>
            <Link to="/concerts?hot=true" className={styles['landing-view-all-link']}>
              View all hot &rarr;
            </Link>
          </div>

          <div className={styles['landing-editorial-grid']}>
            <Link to={`/concerts/${leadHotShow.id}`} className={styles['landing-lead-card']}>
              {leadHotShow.imageUrl && (
                <img
                  src={leadHotShow.imageUrl}
                  alt={leadHotShow.title}
                  className={styles['landing-lead-image']}
                  loading="lazy"
                />
              )}
              <div className={styles['landing-lead-body']}>
                <div>
                  <div className={styles['landing-badge-row']}>
                    <Badge variant="hot">HOT</Badge>
                    <Badge>{leadHotShow.genre}</Badge>
                  </div>
                  <h3 className={styles['landing-lead-title']}>{leadHotShow.title}</h3>
                </div>
                <div className={styles['landing-meta']}>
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
                className={styles['landing-show-card']}
              >
                {concert.imageUrl && (
                  <img
                    src={concert.imageUrl}
                    alt={concert.title}
                    className={styles['landing-card-image']}
                    loading="lazy"
                  />
                )}
                <div className={styles['landing-card-body']}>
                  <div className={styles['landing-badge-row']}>
                    <Badge variant="hot">HOT</Badge>
                    <Badge>{concert.genre}</Badge>
                  </div>
                  <h3 className={styles['landing-card-title']}>{concert.title}</h3>
                  <span className={styles['landing-meta']}>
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

      <section className={styles['landing-editorial-strip']}>
        <div className={styles['landing-step-item']}>
          <span className={styles['landing-step-number']}>01</span>
          <h3 className={styles['landing-step-title']}>Browse Freely</h3>
          <p className={styles['landing-muted']}>
            Explore every concert, venue, and genre before creating an account.
          </p>
        </div>
        <div className={styles['landing-step-item']}>
          <span className={styles['landing-step-number']}>02</span>
          <h3 className={styles['landing-step-title']}>Sign In to Reserve</h3>
          <p className={styles['landing-muted']}>
            Login with your user account whenever you are ready to add tickets.
          </p>
        </div>
        <div className={styles['landing-step-item']}>
          <span className={styles['landing-step-number']}>03</span>
          <h3 className={styles['landing-step-title']}>Simple Checkout</h3>
          <p className={styles['landing-muted']}>
            Review ticket quantities and total price in a single clean summary.
          </p>
        </div>
      </section>
    </div>
  );
}
