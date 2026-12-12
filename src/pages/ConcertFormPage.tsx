import { useState, type FormEvent } from 'react';
import {
  Link,
  useActionData,
  useLoaderData,
  useNavigation,
  useSubmit,
} from 'react-router';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormField } from '@/components/FormField';
import { useAuth } from '@/context/AppContext';
import type {
  ConcertFormActionData,
  ConcertFormLoaderData,
} from '@/routes/concertRoutes';
import styles from '@/styles/pages/ConcertFormPage.module.css';
import type { ConcertStatus } from '@/types/concert.type';

interface FormErrors {
  title?: string;
  artist?: string;
  venue?: string;
  date?: string;
  imageUrl?: string;
  price?: string;
  availableSeats?: string;
  totalSeats?: string;
}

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

function isValidHttpUrl(value: string): boolean {
  try {
    const parsedUrl = new URL(value);
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch {
    return false;
  }
}

export function ConcertFormPage() {
  const { concert } = useLoaderData<ConcertFormLoaderData>();
  const actionData = useActionData<ConcertFormActionData>();
  const navigation = useNavigation();
  const submit = useSubmit();
  const { isAdmin } = useAuth();

  const isSubmitting = navigation.state === 'submitting';
  const isEditMode = Boolean(concert);

  const [title, setTitle] = useState(concert?.title ?? '');
  const [artist, setArtist] = useState(concert?.artist ?? '');
  const [venue, setVenue] = useState(concert?.venue ?? '');
  const [date, setDate] = useState(toDateInputValue(concert?.date));
  const [genre, setGenre] = useState(concert?.genre ?? 'pop');
  const [status, setStatus] = useState<ConcertStatus>(concert?.status ?? 'active');
  const [imageUrl, setImageUrl] = useState(concert?.imageUrl ?? '');
  const [price, setPrice] = useState(String(concert?.price ?? 1500));
  const [availableSeats, setAvailableSeats] = useState(
    String(concert?.availableSeats ?? 100),
  );
  const [totalSeats, setTotalSeats] = useState(String(concert?.totalSeats ?? 100));
  const [isHot, setIsHot] = useState(Boolean(concert?.isHot));
  const [description, setDescription] = useState(concert?.description ?? '');
  const [errors, setErrors] = useState<FormErrors>({});

  if (!isAdmin) {
    return (
      <Card>
        <h1>Admin Access Required</h1>
        <p>Only administrators can create or edit concerts.</p>
        <Link to="/" className={styles.backLink}>
          &larr; Back to Concerts
        </Link>
      </Card>
    );
  }

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!title.trim()) {
      nextErrors.title = 'Concert title is required.';
    }
    if (!artist.trim()) {
      nextErrors.artist = 'Artist name is required.';
    }
    if (!venue.trim()) {
      nextErrors.venue = 'Venue is required.';
    }
    if (!date) {
      nextErrors.date = 'Concert date is required.';
    }
    if (!imageUrl.trim()) {
      nextErrors.imageUrl = 'Image URL is required.';
    } else if (!isValidHttpUrl(imageUrl.trim())) {
      nextErrors.imageUrl = 'Image URL must start with http:// or https://.';
    }

    const numPrice = Number(price);
    if (Number.isNaN(numPrice) || numPrice < 0) {
      nextErrors.price = 'Price must be 0 or greater.';
    }

    const numAvail = Number(availableSeats);
    const numTotal = Number(totalSeats);
    if (Number.isNaN(numTotal) || numTotal <= 0 || !Number.isInteger(numTotal)) {
      nextErrors.totalSeats = 'Total seats must be a positive integer.';
    }
    if (Number.isNaN(numAvail) || numAvail < 0 || !Number.isInteger(numAvail)) {
      nextErrors.availableSeats = 'Available seats must be a non-negative integer.';
    } else if (numAvail > numTotal) {
      nextErrors.availableSeats = 'Available seats cannot exceed total seats.';
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    submit(
      {
        title,
        artist,
        venue,
        date,
        genre,
        status,
        imageUrl: imageUrl.trim(),
        price,
        availableSeats,
        totalSeats,
        isHot: String(isHot),
        description,
      },
      { method: 'post' },
    );
  };

  return (
    <section className={styles.formWrapper}>
      <Link to="/admin" className={styles.backLink}>
        &larr; Back to Admin
      </Link>

      <h1>{isEditMode ? 'Edit Concert' : 'Create Concert'}</h1>

      {actionData?.error && (
        <div className={styles.alertError} role="alert">
          {actionData.error}
        </div>
      )}

      <Card>
        <form
          key={concert?.id ?? 'new'}
          className={styles.form}
          onSubmit={handleSubmit}
          noValidate
        >
          <FormField label="Concert Title" required error={errors.title}>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Neon Echoes World Tour"
            />
          </FormField>

          <FormField label="Poster Image URL" required error={errors.imageUrl}>
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://example.com/poster.jpg"
            />
          </FormField>

          <div className={styles.row}>
            <FormField label="Artist" required error={errors.artist}>
              <input
                type="text"
                value={artist}
                onChange={(event) => setArtist(event.target.value)}
                placeholder="e.g. The Midnight Pulse"
              />
            </FormField>

            <FormField label="Venue" required error={errors.venue}>
              <input
                type="text"
                value={venue}
                onChange={(event) => setVenue(event.target.value)}
                placeholder="e.g. Impact Arena"
              />
            </FormField>
          </div>

          <div className={styles.row}>
            <FormField label="Date" required error={errors.date}>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </FormField>

            <FormField label="Genre">
              <select value={genre} onChange={(event) => setGenre(event.target.value)}>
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

            <FormField label="Status">
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as ConcertStatus)}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </FormField>
          </div>

          <div className={styles.row}>
            <FormField label="Price (THB)" required error={errors.price}>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
              />
            </FormField>

            <FormField label="Available Seats" required error={errors.availableSeats}>
              <input
                type="number"
                min={0}
                value={availableSeats}
                onChange={(event) => setAvailableSeats(event.target.value)}
              />
            </FormField>

            <FormField label="Total Seats" required error={errors.totalSeats}>
              <input
                type="number"
                min={1}
                value={totalSeats}
                onChange={(event) => setTotalSeats(event.target.value)}
              />
            </FormField>
          </div>

          <label className={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={isHot}
              onChange={(event) => setIsHot(event.target.checked)}
            />
            <span>Mark as Hot Concert (featured on Landing Page)</span>
          </label>

          <FormField label="Description">
            <textarea
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Concert details and highlights..."
            />
          </FormField>

          <div className={styles.actions}>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'Saving...'
                : isEditMode
                  ? 'Update Concert'
                  : 'Create Concert'}
            </Button>
            <Link to="/admin" className={styles.cancelLink}>
              Cancel
            </Link>
          </div>
        </form>
      </Card>
    </section>
  );
}
