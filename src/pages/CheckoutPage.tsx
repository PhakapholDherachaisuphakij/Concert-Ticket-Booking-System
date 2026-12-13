import { useState } from 'react';
import styles from '@/index.module.css';
import { Link } from 'react-router';
import { bookingApi } from '@/api/bookingApi';
import { concertApi } from '@/api/concertApi';
import { Button } from '@/components/Button';
import { useApp } from '@/context/AppContext';
import { formatCurrency } from '@/utils/formatters';

export function CheckoutPage() {
  const { user, isAuthenticated, cart, totalAmount, updateQuantity, removeFromCart, clearCart } = useApp();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [orderCompleted, setOrderCompleted] = useState(false);

  if (!isAuthenticated || !user) {
    return (
      <section className={styles['checkout-empty-state']}>
        <h1>Login Required</h1>
        <p className={styles['checkout-muted']}>Please sign in to view your cart and complete checkout.</p>
        <Link to="/login" className={styles['checkout-browse-link']}>
          Login
        </Link>
      </section>
    );
  }

  if (orderCompleted) {
    return (
      <section className={styles['checkout-empty-state']}>
        <h1>Booking Confirmed</h1>
        <p className={styles['checkout-muted']}>
          Your tickets have been reserved and remaining seats have been updated.
        </p>
        <Link to="/concerts" className={styles['checkout-browse-link']}>
          Browse More Concerts
        </Link>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className={styles['checkout-empty-state']}>
        <h1>Your Cart is Empty</h1>
        <p className={styles['checkout-muted']}>Add concert tickets from the catalog to review them here.</p>
        <Link to="/concerts" className={styles['checkout-browse-link']}>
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

      clearCart();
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
      <div className={styles['checkout-header']}>
        <div>
          <h1>Checkout Summary</h1>
          <p className={styles['checkout-muted']}>Review ticket quantities or confirm your booking.</p>
        </div>
        <Button
          variant="secondary"
          disabled={isSubmitting}
          onClick={clearCart}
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

      <div className={styles['checkout-table-wrapper']}>
        <table className={styles['checkout-table']}>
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
                  <div className={styles['checkout-qty-controls']}>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => updateQuantity(concert.id, quantity - 1)}
                    >
                      -
                    </Button>
                    <span>{quantity}</span>
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={isSubmitting || quantity >= concert.availableSeats}
                      onClick={() => updateQuantity(concert.id, quantity + 1)}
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
                    onClick={() => removeFromCart(concert.id)}
                  >
                    Remove
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles['checkout-footer']}>
        <strong>Total: {formatCurrency(totalAmount)}</strong>
        <Button disabled={isSubmitting} onClick={handleConfirmOrder}>
          {isSubmitting ? 'Confirming...' : 'Confirm Order'}
        </Button>
      </div>
    </section>
  );
}
