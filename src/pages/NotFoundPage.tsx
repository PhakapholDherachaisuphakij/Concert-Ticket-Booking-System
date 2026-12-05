import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="page state-page">
      <h1>404 - Page Not Found</h1>
      <p className="muted">The page you requested does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Go to Items
      </Link>
    </section>
  );
}
