import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import styles from '@/index.module.css';
import { ApiError } from '@/api/client';

export function ErrorPage() {
  const error = useRouteError();

  let title = 'Something went wrong';
  let message = 'An unexpected error occurred while loading this page.';

  if (isRouteErrorResponse(error)) {
    title = `Error ${error.status}`;
    message =
      typeof error.data === 'string' && error.data
        ? error.data
        : 'Unable to complete your request.';
  } else if (error instanceof ApiError) {
    title = `API Error (${error.status})`;
    message = error.message;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <section className={styles['state-state-page']} role="alert">
      <h1>{title}</h1>
      <p className={styles['state-muted']}>{message}</p>
      <Link to="/" className={styles['state-link-btn']}>
        Back to Concerts
      </Link>
    </section>
  );
}
