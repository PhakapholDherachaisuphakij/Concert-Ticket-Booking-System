import { Link } from 'react-router';
import { useAppDispatch, useAppState } from '@/context/AppContext';
import { formatCurrency } from '@/utils/formatters';

export function CheckoutPage() {
  const { cart } = useAppState();
  const dispatch = useAppDispatch();

  const totalAmount = cart.reduce(
    (sum, entry) => sum + entry.item.price * entry.quantity,
    0,
  );

  if (cart.length === 0) {
    return (
      <section className="page state-page">
        <h1>Your Cart is Empty</h1>
        <p className="muted">Add items from the catalog to review them here.</p>
        <Link to="/" className="btn btn-primary">
          Browse Items
        </Link>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Checkout Summary</h1>
          <p className="muted">Review quantities or clear your cart.</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => dispatch({ type: 'CLEAR_CART' })}
        >
          Clear Cart
        </button>
      </div>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Unit Price</th>
              <th>Quantity</th>
              <th>Subtotal</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {cart.map(({ item, quantity }) => (
              <tr key={item.id}>
                <td>
                  <Link to={`/items/${item.id}`}>{item.title}</Link>
                </td>
                <td>{formatCurrency(item.price)}</td>
                <td>
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() =>
                        dispatch({
                          type: 'UPDATE_CART_QUANTITY',
                          payload: { itemId: item.id, quantity: quantity - 1 },
                        })
                      }
                    >
                      -
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={quantity >= item.stock}
                      onClick={() =>
                        dispatch({
                          type: 'UPDATE_CART_QUANTITY',
                          payload: { itemId: item.id, quantity: quantity + 1 },
                        })
                      }
                    >
                      +
                    </button>
                  </div>
                </td>
                <td>{formatCurrency(item.price * quantity)}</td>
                <td>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() =>
                      dispatch({
                        type: 'REMOVE_FROM_CART',
                        payload: { itemId: item.id },
                      })
                    }
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="checkout-footer">
        <strong>Total: {formatCurrency(totalAmount)}</strong>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => dispatch({ type: 'CLEAR_CART' })}
        >
          Confirm Order
        </button>
      </div>
    </section>
  );
}
