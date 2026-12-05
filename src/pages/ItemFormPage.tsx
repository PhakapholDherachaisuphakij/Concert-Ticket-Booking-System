import { Form, Link, useActionData, useLoaderData, useNavigation } from 'react-router';
import type { ItemFormActionData, ItemFormLoaderData } from '@/routes/itemRoutes';

export function ItemFormPage() {
  const { item } = useLoaderData<ItemFormLoaderData>();
  const actionData = useActionData<ItemFormActionData>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === 'submitting';
  const isEditMode = Boolean(item);

  return (
    <section className="page">
      <Link to="/admin" className="back-link">
        &larr; Back to Admin
      </Link>

      <h1>{isEditMode ? 'Edit Item' : 'Create Item'}</h1>

      {actionData?.error && (
        <div className="alert-error" role="alert">
          {actionData.error}
        </div>
      )}

      <Form method="post" className="form-card">
        <label className="form-field">
          <span>Title</span>
          <input
            type="text"
            name="title"
            required
            defaultValue={item?.title ?? ''}
            placeholder="Enter item title"
          />
        </label>

        <label className="form-field">
          <span>Description</span>
          <textarea
            name="description"
            rows={4}
            defaultValue={item?.description ?? ''}
            placeholder="Enter item description"
          />
        </label>

        <div className="form-row">
          <label className="form-field">
            <span>Category</span>
            <select name="category" defaultValue={item?.category ?? 'general'}>
              <option value="general">General</option>
              <option value="featured">Featured</option>
            </select>
          </label>

          <label className="form-field">
            <span>Status</span>
            <select name="status" defaultValue={item?.status ?? 'active'}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </label>
        </div>

        <div className="form-row">
          <label className="form-field">
            <span>Price</span>
            <input
              type="number"
              name="price"
              min={0}
              step="0.01"
              required
              defaultValue={item?.price ?? 0}
            />
          </label>

          <label className="form-field">
            <span>Stock</span>
            <input
              type="number"
              name="stock"
              min={0}
              step={1}
              required
              defaultValue={item?.stock ?? 0}
            />
          </label>
        </div>

        <div className="actions">
          <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : isEditMode ? 'Update Item' : 'Create Item'}
          </button>
          <Link to="/admin" className="btn btn-secondary">
            Cancel
          </Link>
        </div>
      </Form>
    </section>
  );
}
