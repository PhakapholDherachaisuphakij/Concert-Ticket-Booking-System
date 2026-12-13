import { useState } from 'react';
import styles from '@/index.module.css';
import { Form, Link, useLoaderData, useNavigate } from 'react-router';
import { AddTicketModal } from '@/components/AddTicketModal';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useApp } from '@/context/AppContext';
import type { concertsLoader } from '@/routes/concertRoutes';
import type { Concert } from '@/types/concert.type';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function ConcertListPage() {
  const { concerts, search, genre, hotOnly } = useLoaderData<typeof concertsLoader>();
  const navigate = useNavigate();
  const { isAuthenticated, cart, addToCart } = useApp();
  const [selectedConcert, setSelectedConcert] = useState<Concert | null>(null);

  const handleAddTicket = (concert: Concert) => {
    if (!isAuthenticated) {
      window.alert('Please login first before adding tickets to your cart.');
      navigate('/login');
      return;
    }

    setSelectedConcert(concert);
  };

  const handleConfirmAdd = (concert: Concert, quantity: number) => {
    addToCart(concert, quantity);
    setSelectedConcert(null);
  };

  const selectedInCartQty = selectedConcert
    ? (cart.find((entry) => entry.concert.id === selectedConcert.id)?.quantity ?? 0)
    : 0;
  const selectedMaxAddable = selectedConcert
    ? Math.max(0, selectedConcert.availableSeats - selectedInCartQty)
    : 0;

  const hasActiveFilters = Boolean(search || genre || hotOnly);

  return (
    <section>
      <div className={styles['concert-list-header']}>
        <div>
          <h1>All Concerts</h1>
          <p className={styles['concert-list-muted']}>
            Discover upcoming live concerts, filter by genre or hot events, and add tickets to cart.
          </p>
        </div>
      </div>

      <Form method="get" className={styles['concert-list-filter-bar']} key={JSON.stringify([search, genre, hotOnly])}>
        <input
          type="search"
          name="search"
          className={styles['concert-list-search-input']}
          defaultValue={search}
          placeholder="Search concert, artist, or venue..."
          aria-label="Search concerts"
        />

        <select
          name="genre"
          className={styles['concert-list-select-input']}
          defaultValue={genre}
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

        <label className={styles['concert-list-hot-toggle']}>
          <input
            type="checkbox"
            name="hot"
            value="true"
            defaultChecked={hotOnly}
          />
          <span>Hot Only</span>
        </label>

        <Button type="submit" size="sm">Search</Button>
        {hasActiveFilters && <Link to="/concerts" className={styles['concert-list-details-link']}>Reset</Link>}
      </Form>

      {concerts.length === 0 ? (
        <div className={styles['concert-list-empty-state']}>
          <p>No concerts match your current filters.</p>
        </div>
      ) : (
        <div className={styles['concert-list-grid']}>
          {concerts.map((concert) => {
            const inCartQty =
              cart.find((entry) => entry.concert.id === concert.id)?.quantity ?? 0;
            const isSoldOut = concert.availableSeats <= 0 || concert.status !== 'active';
            const isMaxedInCart = inCartQty >= concert.availableSeats;

            return (
              <Card key={concert.id} hoverable>
                {concert.imageUrl && (
                  <Link to={`/concerts/${concert.id}`} className={styles['concert-list-image-wrapper']}>
                    <img
                      src={concert.imageUrl}
                      alt={concert.title}
                      className={styles['concert-list-card-image']}
                      loading="lazy"
                    />
                  </Link>
                )}

                <div className={styles['concert-list-badge-group']}>
                  <Badge>{concert.genre}</Badge>
                  {concert.isHot && <Badge variant="hot">HOT</Badge>}
                  {isSoldOut && <Badge variant="muted">Sold Out</Badge>}
                </div>

                <h2 className={styles['concert-list-title']}>
                  <Link to={`/concerts/${concert.id}`}>{concert.title}</Link>
                </h2>

                <div className={styles['concert-list-meta']}>
                  <span>Venue: {concert.venue}</span>
                  <span>Date: {formatDate(concert.date)}</span>
                  <span>
                    Tickets left:{' '}
                    <strong>
                      {concert.availableSeats > 0 ? concert.availableSeats : 0}
                    </strong>
                  </span>
                  <strong>{formatCurrency(concert.price)}</strong>
                </div>

                <div className={styles['concert-list-card-footer']}>
                  <Link to={`/concerts/${concert.id}`} className={styles['concert-list-details-link']}>
                    Details
                  </Link>
                  <Button
                    size="sm"
                    className={styles['concert-list-cart-button']}
                    disabled={isSoldOut || isMaxedInCart}
                    onClick={() => handleAddTicket(concert)}
                  >
                    {isSoldOut
                      ? 'Sold Out'
                      : isMaxedInCart
                        ? 'Max in Cart'
                        : 'Add Ticket'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <AddTicketModal
        concert={selectedConcert}
        maxAddable={selectedMaxAddable}
        onClose={() => setSelectedConcert(null)}
        onConfirm={handleConfirmAdd}
      />
    </section>
  );
}
