import {
  Form,
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
} from 'react-router';
import { Button } from '@/components/Button';
import styles from '@/index.module.css';
import { Card } from '@/components/Card';
import { FormField } from '@/components/FormField';
import { useApp } from '@/context/AppContext';
import type { concertFormAction, concertFormLoader } from '@/routes/concertRoutes';

function toDateInputValue(isoString?: string): string {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toISOString().slice(0, 10);
}

export function ConcertFormPage() {
  const { concert } = useLoaderData<typeof concertFormLoader>();
  const errors = useActionData<typeof concertFormAction>()?.errors;
  const navigation = useNavigation();
  const { isAdmin } = useApp();

  const isSubmitting = navigation.state === 'submitting';
  const isEditMode = Boolean(concert);

  if (!isAdmin) {
    return (
      <Card>
        <h1>Admin Access Required</h1>
        <p>Only administrators can create or edit concerts.</p>
        <Link to="/" className={styles['concert-form-back-link']}>
          &larr; Back to Concerts
        </Link>
      </Card>
    );
  }

  return (
    <section className={styles['concert-form-form-wrapper']}>
      <Link to="/admin" className={styles['concert-form-back-link']}>
        &larr; Back to Admin
      </Link>

      <h1>{isEditMode ? 'Edit Concert' : 'Create Concert'}</h1>

      <Card>
        <Form
          key={concert?.id ?? 'new'}
          className={styles['concert-form-form']}
          method="post"
          noValidate
        >
          <FormField label="Concert Title" required error={errors?.title}>
            <input
              type="text"
              name="title"
              defaultValue={concert?.title}
              placeholder="e.g. Neon Echoes World Tour"
            />
          </FormField>

          <FormField label="Poster Image URL" required error={errors?.imageUrl}>
            <input
              type="url"
              name="imageUrl"
              defaultValue={concert?.imageUrl}
              placeholder="https://example.com/poster.jpg"
            />
          </FormField>

          <div className={styles['concert-form-row']}>
            <FormField label="Artist" required error={errors?.artist}>
              <input
                type="text"
                name="artist"
                defaultValue={concert?.artist}
                placeholder="e.g. The Midnight Pulse"
              />
            </FormField>

            <FormField label="Venue" required error={errors?.venue}>
              <input
                type="text"
                name="venue"
                defaultValue={concert?.venue}
                placeholder="e.g. Impact Arena"
              />
            </FormField>
          </div>

          <div className={styles['concert-form-row']}>
            <FormField label="Date" required error={errors?.date}>
              <input
                type="date"
                name="date"
                defaultValue={toDateInputValue(concert?.date)}
              />
            </FormField>

            <FormField label="Genre" error={errors?.genre}>
              <select name="genre" defaultValue={concert?.genre ?? 'pop'}>
                <option value="pop">Pop</option>
                <option value="rock">Rock</option>
                <option value="indie">Indie</option>
                <option value="synthwave">Synthwave</option>
                <option value="electronic">Electronic</option>
                <option value="jazz">Jazz</option>
                <option value="classical">Classical</option>
                <option value="acoustic">Acoustic</option>
              </select>
            </FormField>

            <FormField label="Status" error={errors?.status}>
              <select
                name="status"
                defaultValue={concert?.status ?? 'active'}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </FormField>
          </div>

          <div className={styles['concert-form-row']}>
            <FormField label="Price (THB)" required error={errors?.price}>
              <input
                type="number"
                min={0}
                name="price"
                defaultValue={concert?.price ?? 1500}
              />
            </FormField>

            <FormField label="Available Seats" required error={errors?.availableSeats}>
              <input
                type="number"
                min={0}
                name="availableSeats"
                defaultValue={concert?.availableSeats ?? 100}
              />
            </FormField>

            <FormField label="Total Seats" required error={errors?.totalSeats}>
              <input
                type="number"
                min={1}
                name="totalSeats"
                defaultValue={concert?.totalSeats ?? 100}
              />
            </FormField>
          </div>

          <label className={styles['concert-form-checkbox-label']}>
            <input
              type="checkbox"
              name="isHot"
              value="true"
              defaultChecked={concert?.isHot}
            />
            <span>Mark as Hot Concert (featured on Landing Page)</span>
          </label>

          <FormField label="Description">
            <textarea
              rows={4}
              name="description"
              defaultValue={concert?.description}
              placeholder="Concert details and highlights..."
            />
          </FormField>

          <div className={styles['concert-form-actions']}>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isEditMode
                  ? 'Update Concert'
                  : 'Create Concert'}
            </Button>
            <Link to="/admin" className={styles['concert-form-cancel-link']}>
              Cancel
            </Link>
          </div>
        </Form>
      </Card>
    </section>
  );
}
