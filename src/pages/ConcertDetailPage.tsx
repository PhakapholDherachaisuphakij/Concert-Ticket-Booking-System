import { useState } from 'react';
import { Link, useLoaderData, useNavigate } from 'react-router';
import { AddTicketModal } from '@/components/AddTicketModal';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { useAuth, useCart } from '@/context/AppContext';
import type { ConcertDetailLoaderData } from '@/routes/concertRoutes';
import styles from '@/styles/pages/ConcertDetailPage.module.css';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function ConcertDetailPage() {
  const { concert } = useLoaderData<ConcertDetailLoaderData>();
  const { isAuthenticated, isAdmin } = useAuth();
  const { cart, dispatch } = useCart();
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
    dispatch({ type: 'ADD_TO_CART', payload: { concert, quantity } });
    setShowAddModal(false);
  };

  return (
    <section>
      <Link to="/concerts" className={styles.backLink}>
        &larr; Back to Concerts
      </Link>

      <div className={styles.splitLayout}>
        <div className={styles.posterWrapper}>
          <img
            src={concert.imageUrl}
            alt={concert.title}
            className={styles.posterImage}
          />
        </div>

        <div className={styles.infoCard}>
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

          <div className={styles.actions}>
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
                className={styles.editLink}
              >
                Edit Concert
              </Link>
            )}
          </div>
        </div>
      </div>

      <Card>
        <h2>Concert Details</h2>
        <p className={styles.muted}>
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
