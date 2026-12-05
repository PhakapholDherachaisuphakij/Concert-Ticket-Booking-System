import { Form, Link, useLoaderData, useSubmit } from 'react-router';
import { useAppDispatch } from '@/context/AppContext';
import type { ItemsLoaderData } from '@/routes/itemRoutes';
import { formatCurrency, truncateText } from '@/utils/formatters';

export function ItemListPage() {
  const { items, filters } = useLoaderData<ItemsLoaderData>();
  const submit = useSubmit();
  const dispatch = useAppDispatch();

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Items</h1>
          <p className="muted">Browse available items, search, and filter by category.</p>
        </div>
      </div>

      <Form
        method="get"
        className="filter-bar"
        onChange={(event) => {
          submit(event.currentTarget, { replace: true });
        }}
      >
        <input
          type="search"
          name="search"
          defaultValue={filters.search ?? ''}
          placeholder="Search items..."
          aria-label="Search items"
        />

        <select
          name="category"
          defaultValue={filters.category ?? ''}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          <option value="general">General</option>
          <option value="featured">Featured</option>
        </select>

        <select
          name="status"
          defaultValue={filters.status ?? ''}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </Form>

      {items.length === 0 ? (
        <div className="empty-state">
          <p>No items match your current filters.</p>
        </div>
      ) : (
        <div className="card-grid">
          {items.map((item) => (
            <article key={item.id} className="card">
              <div className="card-header">
                <span className="tag">{item.category}</span>
                <span className={`status status-${item.status}`}>{item.status}</span>
              </div>
              <h2>
                <Link to={`/items/${item.id}`}>{item.title}</Link>
              </h2>
              <p className="muted">{truncateText(item.description, 110)}</p>
              <div className="card-footer">
                <strong>{formatCurrency(item.price)}</strong>
                <div className="actions">
                  <Link to={`/items/${item.id}`} className="btn btn-secondary">
                    Details
                  </Link>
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
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
