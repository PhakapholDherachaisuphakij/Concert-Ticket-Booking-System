import { Link, useLoaderData } from 'react-router';
import { useAppDispatch } from '@/context/AppContext';
import type { ItemDetailLoaderData } from '@/routes/itemRoutes';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function ItemDetailPage() {
  const { item } = useLoaderData<ItemDetailLoaderData>();
  const dispatch = useAppDispatch();

  return (
    <section className="page">
      <Link to="/" className="back-link">
        &larr; Back to Items
      </Link>

      <article className="detail-card">
        <div className="card-header">
          <span className="tag">{item.category}</span>
          <span className={`status status-${item.status}`}>{item.status}</span>
        </div>

        <h1>{item.title}</h1>
        <p className="muted">{item.description || 'No description provided.'}</p>

        <dl className="meta-list">
          <div>
            <dt>Price</dt>
            <dd>{formatCurrency(item.price)}</dd>
          </div>
          <div>
            <dt>Stock</dt>
            <dd>{item.stock}</dd>
          </div>
          <div>
            <dt>Created</dt>
            <dd>{formatDate(item.createdAt)}</dd>
          </div>
        </dl>

        <div className="actions">
          <button
            type="button"
            className="btn btn-primary"
            disabled={item.stock <= 0 || item.status !== 'active'}
            onClick={() =>
              dispatch({ type: 'ADD_TO_CART', payload: { item, quantity: 1 } })
            }
          >
            {item.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
          <Link to={`/admin/items/${item.id}/edit`} className="btn btn-secondary">
            Edit Item
          </Link>
        </div>
      </article>
    </section>
  );
}
