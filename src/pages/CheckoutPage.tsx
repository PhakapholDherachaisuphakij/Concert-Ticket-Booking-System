import { Link } from 'react-router';
import { Button } from '@/components/Button';
import { useCart } from '@/context/AppContext';
import styles from '@/styles/pages/CheckoutPage.module.css';
import { formatCurrency } from '@/utils/formatters';

export function CheckoutPage() {
  const { cart, totalAmount, dispatch } = useCart();

  if (cart.length === 0) {
    return (
      <section className={styles.emptyState}>
        <h1>Your Cart is Empty</h1>
        <p className={styles.muted}>Add concert tickets from the catalog to review them here.</p>
        <Link to="/" className={styles.browseLink}>
          Browse Concerts
        </Link>
      </section>
    );
  }

  return (
    <section>
      <div className={styles.header}>
        <div>
          <h1>Checkout Summary</h1>
          <p className={styles.muted}>Review ticket quantities or clear your cart.</p>
        </div>
        <Button variant="secondary" onClick={() => dispatch({ type: 'CLEAR_CART' })}>
          Clear Cart
        </Button>
      </div>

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
                      disabled={quantity >= concert.availableSeats}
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
        <Button onClick={() => dispatch({ type: 'CLEAR_CART' })}>Confirm Order</Button>
      </div>
    </section>
  );
}
