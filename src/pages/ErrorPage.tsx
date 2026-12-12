import { isRouteErrorResponse, Link, useRouteError } from 'react-router';
import { ApiError } from '@/api/client';
import styles from '@/styles/pages/StatePage.module.css';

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
    <section className={styles.statePage} role="alert">
      <h1>{title}</h1>
      <p className={styles.muted}>{message}</p>
      <Link to="/" className={styles.linkBtn}>
        Back to Concerts
      </Link>
    </section>
  );
}
