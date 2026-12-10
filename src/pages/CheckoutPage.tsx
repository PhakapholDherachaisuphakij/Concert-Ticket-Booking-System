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
        <h1>ตะกร้าของคุณยังว่างอยู่</h1>
        <p className={styles.muted}>เลือกบัตรคอนเสิร์ตจากหน้าหลักเพื่อตรวจสอบรายการที่นี่</p>
        <Link to="/" className={styles.browseLink}>
          เลือกดูคอนเสิร์ต
        </Link>
      </section>
    );
  }

  return (
    <section>
      <div className={styles.header}>
        <div>
          <h1>สรุปรายการสั่งซื้อ</h1>
          <p className={styles.muted}>ตรวจสอบจำนวนบัตรหรือล้างรายการในตะกร้า</p>
        </div>
        <Button variant="secondary" onClick={() => dispatch({ type: 'CLEAR_CART' })}>
          ล้างตะกร้า
        </Button>
      </div>

      <div className={styles.tableWrapper}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>คอนเสิร์ต</th>
              <th>ราคาต่อใบ</th>
              <th>จำนวนบัตร</th>
              <th>ราคารวม</th>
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
                    ลบ
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.footer}>
        <strong>ยอดรวมทั้งหมด: {formatCurrency(totalAmount)}</strong>
        <Button onClick={() => dispatch({ type: 'CLEAR_CART' })}>ยืนยันคำสั่งซื้อ</Button>
      </div>
    </section>
  );
}
