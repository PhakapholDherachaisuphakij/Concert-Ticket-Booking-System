import { Form, Link, useLoaderData } from 'react-router';
import type { Item } from '@/types/item.type';
import { formatCurrency } from '@/utils/formatters';

export function AdminItemListPage() {
  const { items } = useLoaderData<{ items: Item[] }>();

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <h1>Admin Management</h1>
          <p className="muted">Create, update, and remove items.</p>
        </div>
        <Link to="/admin/items/new" className="btn btn-primary">
          + New Item
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="empty-state">
          <p>No items found. Create your first item to get started.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link to={`/items/${item.id}`}>{item.title}</Link>
                  </td>
                  <td>{item.category}</td>
                  <td>{formatCurrency(item.price)}</td>
                  <td>{item.stock}</td>
                  <td>
                    <span className={`status status-${item.status}`}>{item.status}</span>
                  </td>
                  <td>
                    <div className="actions">
                      <Link
                        to={`/admin/items/${item.id}/edit`}
                        className="btn btn-secondary"
                      >
                        Edit
                      </Link>
                      <Form method="post">
                        <input type="hidden" name="intent" value="delete" />
                        <input type="hidden" name="id" value={item.id} />
                        <button type="submit" className="btn btn-danger">
                          Delete
                        </button>
                      </Form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
