import { useState } from 'react';
import { Link, useLoaderData, useSubmit } from 'react-router';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Modal } from '@/components/Modal';
import { useAuth } from '@/context/AppContext';
import styles from '@/styles/pages/AdminConcertListPage.module.css';
import type { Concert } from '@/types/concert.type';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function AdminConcertListPage() {
  const { concerts } = useLoaderData<{ concerts: Concert[] }>();
  const { isAdmin } = useAuth();
  const submit = useSubmit();
  const [concertToDelete, setConcertToDelete] = useState<Concert | null>(null);

  if (!isAdmin) {
    return (
      <Card className={styles.restricted}>
        <h1>Admin Access Required</h1>
        <p className={styles.muted}>
          Only administrator accounts can access concert management.
        </p>
        <div className={styles.actions} style={{ justifyContent: 'center' }}>
          <Link to="/login" className={styles.newLink}>
            Login as Admin
          </Link>
          <Link to="/" className={styles.editLink}>
            Back to Concerts
          </Link>
        </div>
      </Card>
    );
  }

  const handleConfirmDelete = () => {
    if (!concertToDelete) {
      return;
    }
    submit(
      { intent: 'delete', id: concertToDelete.id },
      { method: 'post' },
    );
    setConcertToDelete(null);
  };

  return (
    <section>
      <div className={styles.header}>
        <div>
          <h1>Admin Concert Management</h1>
          <p className={styles.muted}>Create, update, mark hot, and remove concerts.</p>
        </div>
        <Link to="/admin/concerts/new" className={styles.newLink}>
          + New Concert
        </Link>
      </div>

      {concerts.length === 0 ? (
        <div className={styles.emptyState}>
          <p>No concerts found. Create your first concert to get started.</p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Title</th>
                <th>Artist</th>
                <th>Date</th>
                <th>Price</th>
                <th>Seats</th>
                <th>Hot</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {concerts.map((concert) => (
                <tr key={concert.id}>
                  <td>
                    <Link to={`/concerts/${concert.id}`}>{concert.title}</Link>
                  </td>
                  <td>{concert.artist}</td>
                  <td>{formatDate(concert.date)}</td>
                  <td>{formatCurrency(concert.price)}</td>
                  <td>
                    {concert.availableSeats}/{concert.totalSeats}
                  </td>
                  <td>{concert.isHot ? <Badge variant="hot">HOT</Badge> : '-'}</td>
                  <td>
                    <Badge variant={concert.status === 'active' ? 'success' : 'muted'}>
                      {concert.status}
                    </Badge>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <Link
                        to={`/admin/concerts/${concert.id}/edit`}
                        className={styles.editLink}
                      >
                        Edit
                      </Link>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setConcertToDelete(concert)}
                      >
                        Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(concertToDelete)}
        title="Confirm Delete"
        onClose={() => setConcertToDelete(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConcertToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              Delete Concert
            </Button>
          </>
        }
      >
        <p>
          Are you sure you want to delete{' '}
          <strong>{concertToDelete?.title}</strong>? This action cannot be undone.
        </p>
      </Modal>
    </section>
  );
}
