import { useState } from 'react';
import { Link } from 'react-router';
import { bookingApi } from '@/api/bookingApi';
import { concertApi } from '@/api/concertApi';
import { Button } from '@/components/Button';
import { useAuth, useCart } from '@/context/AppContext';
import styles from '@/styles/pages/CheckoutPage.module.css';
import { formatCurrency } from '@/utils/formatters';

export function CheckoutPage() {
  const { user, isAuthenticated } = useAuth();
  const { cart, totalAmount, dispatch } = useCart();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [orderCompleted, setOrderCompleted] = useState(false);

  if (!isAuthenticated || !user) {
    return (
      <section className={styles.emptyState}>
        <h1>Login Required</h1>
        <p className={styles.muted}>Please sign in to view your cart and complete checkout.</p>
        <Link to="/login" className={styles.browseLink}>
          Login
        </Link>
      </section>
    );
  }

  if (orderCompleted) {
    return (
      <section className={styles.emptyState}>
        <h1>Booking Confirmed</h1>
        <p className={styles.muted}>
          Your tickets have been reserved and remaining seats have been updated.
        </p>
        <Link to="/concerts" className={styles.browseLink}>
          Browse More Concerts
        </Link>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className={styles.emptyState}>
        <h1>Your Cart is Empty</h1>
        <p className={styles.muted}>Add concert tickets from the catalog to review them here.</p>
        <Link to="/concerts" className={styles.browseLink}>
          Browse Concerts
        </Link>
      </section>
    );
  }

  const handleConfirmOrder = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      for (const { concert, quantity } of cart) {
        const latestConcert = await concertApi.getById(concert.id);
        if (latestConcert.availableSeats < quantity) {
          throw new Error(
            `Not enough seats left for "${latestConcert.title}" (${latestConcert.availableSeats} left).`,
          );
        }

        const remainingSeats = latestConcert.availableSeats - quantity;
        await concertApi.update(concert.id, {
          availableSeats: remainingSeats,
        });

        await bookingApi.create({
          userId: user.id,
          concertId: concert.id,
          seatCount: quantity,
          totalPrice: concert.price * quantity,
        });
      }

      dispatch({ type: 'CLEAR_CART' });
      setOrderCompleted(true);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Failed to confirm order. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section>
      <div className={styles.header}>
        <div>
          <h1>Checkout Summary</h1>
          <p className={styles.muted}>Review ticket quantities or confirm your booking.</p>
        </div>
        <Button
          variant="secondary"
          disabled={isSubmitting}
          onClick={() => dispatch({ type: 'CLEAR_CART' })}
        >
          Clear Cart
        </Button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          style={{
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            borderRadius: '6px',
            background: '#fef2f0',
            color: '#d9381e',
          }}
        >
          {errorMessage}
        </div>
      )}

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Concert</th>
              <th>Unit Price</th>
              <th>Tickets</th>
              <th>Subtotal</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {cart.map(({ concert, quantity }) => (
              <tr key={concert.id}>
                <td>
                  <Link to={`/concerts/${concert.id}`}>{concert.title}</Link>
                </td>
                <td>{formatCurrency(concert.price)}</td>
                <td>
                  <div className={styles.qtyControls}>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() =>
                        dispatch({
                          type: 'UPDATE_CART_QUANTITY',
                          payload: { concertId: concert.id, quantity: quantity - 1 },
                        })
                      }
                    >
                      -
                    </Button>
                    <span>{quantity}</span>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isSubmitting || quantity >= concert.availableSeats}
                      onClick={() =>
                        dispatch({
                          type: 'UPDATE_CART_QUANTITY',
                          payload: { concertId: concert.id, quantity: quantity + 1 },
                        })
                      }
                    >
                      +
                    </Button>
                  </div>
                </td>
                <td>{formatCurrency(concert.price * quantity)}</td>
                <td>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={isSubmitting}
                    onClick={() =>
                      dispatch({
                        type: 'REMOVE_FROM_CART',
                        payload: { concertId: concert.id },
                      })
                    }
                  >
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.footer}>
        <strong>Total: {formatCurrency(totalAmount)}</strong>
        <Button disabled={isSubmitting} onClick={handleConfirmOrder}>
          {isSubmitting ? 'Confirming...' : 'Confirm Order'}
        </Button>
      </div>
    </section>
  );
}
