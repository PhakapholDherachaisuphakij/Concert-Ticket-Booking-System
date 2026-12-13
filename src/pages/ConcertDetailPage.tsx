import { useState } from 'react';
import styles from '@/index.module.css';
import { Link, useLoaderData, useNavigate } from 'react-router';
import { AddTicketModal } from '@/components/AddTicketModal';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useApp } from '@/context/AppContext';
import type { concertDetailLoader } from '@/routes/concertRoutes';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function ConcertDetailPage() {
  const { concert } = useLoaderData<typeof concertDetailLoader>();
  const { isAuthenticated, isAdmin, cart, addToCart } = useApp();
  const navigate = useNavigate();

  const [showAddModal, setShowAddModal] = useState(false);

  const inCartQty =
    cart.find((entry) => entry.concert.id === concert.id)?.quantity ?? 0;
  const isSoldOut = concert.availableSeats <= 0 || concert.status !== 'active';
  const maxAddable = Math.max(0, concert.availableSeats - inCartQty);
  const isMaxedInCart = inCartQty >= concert.availableSeats;

  const handleAddTicket = () => {
    if (!isAuthenticated) {
      window.alert('Please login first before adding tickets to your cart.');
      navigate('/login');
      return;
    }

    setShowAddModal(true);
  };

  const handleConfirmAdd = (_concert: typeof concert, quantity: number) => {
    addToCart(concert, quantity);
    setShowAddModal(false);
  };

  return (
    <section>
      <Link to="/concerts" className={styles['concert-detail-back-link']}>
        &larr; Back to Concerts
      </Link>

      <div className={styles['concert-detail-split-layout']}>
        <div className={styles['concert-detail-poster-wrapper']}>
          <img
            src={concert.imageUrl}
            alt={concert.title}
            className={styles['concert-detail-poster-image']}
          />
        </div>

        <div className={styles['concert-detail-info-card']}>
          <div className={styles['concert-detail-header']}>
            <div className={styles['concert-detail-badges']}>
              <Badge>{concert.genre}</Badge>
              {concert.isHot && <Badge variant="hot">HOT</Badge>}
            </div>
            <Badge variant={concert.status === 'active' ? 'success' : 'muted'}>
              {concert.status}
            </Badge>
          </div>

          <h1 className={styles['concert-detail-title']}>{concert.title}</h1>

          <dl className={styles['concert-detail-meta-grid']}>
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

          <div className={styles['concert-detail-actions']}>
            <Button disabled={isSoldOut || isMaxedInCart} onClick={handleAddTicket}>
              {isSoldOut
                ? 'Sold Out'
                : isMaxedInCart
                  ? 'Max in Cart'
                  : 'Add Ticket to Cart'}
            </Button>

            {isAdmin && (
              <Link
                to={`/admin/concerts/${concert.id}/edit`}
                className={styles['concert-detail-edit-link']}
              >
                Edit Concert
              </Link>
            )}
          </div>
        </div>
      </div>

      <Card>
        <h2>Concert Details</h2>
        <p className={styles['concert-detail-muted']}>
          {concert.description || 'No additional description provided.'}
        </p>
      </Card>

      <AddTicketModal
        concert={showAddModal ? concert : null}
        maxAddable={maxAddable}
        onClose={() => setShowAddModal(false)}
        onConfirm={handleConfirmAdd}
      />
    </section>
  );
}
