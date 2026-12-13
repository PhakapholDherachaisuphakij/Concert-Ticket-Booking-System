import { useState } from 'react';
import styles from '@/index.module.css';
import { Link, useLoaderData, useSubmit } from 'react-router';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Modal } from '@/components/Modal';
import { useApp } from '@/context/AppContext';
import type { concertsLoader } from '@/routes/concertRoutes';
import type { Concert } from '@/types/concert.type';
import { formatCurrency, formatDate } from '@/utils/formatters';

export function AdminConcertListPage() {
  const { concerts } = useLoaderData<typeof concertsLoader>();
  const { isAdmin } = useApp();
  const submit = useSubmit();
  const [concertToDelete, setConcertToDelete] = useState<Concert | null>(null);

  if (!isAdmin) {
    return (
      <Card className={styles['admin-concert-list-restricted']}>
        <h1>Admin Access Required</h1>
        <p className={styles['admin-concert-list-muted']}>
          Only administrator accounts can access concert management.
        </p>
        <div className={styles['admin-concert-list-actions']} style={{ justifyContent: 'center' }}>
          <Link to="/login" className={styles['admin-concert-list-new-link']}>
            Login as Admin
          </Link>
          <Link to="/" className={styles['admin-concert-list-edit-link']}>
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
      <div className={styles['admin-concert-list-header']}>
        <div>
          <h1>Admin Concert Management</h1>
          <p className={styles['admin-concert-list-muted']}>Create, update, mark hot, and remove concerts.</p>
        </div>
        <Link to="/admin/concerts/new" className={styles['admin-concert-list-new-link']}>
          + New Concert
        </Link>
      </div>

      {concerts.length === 0 ? (
        <div className={styles['admin-concert-list-empty-state']}>
          <p>No concerts found. Create your first concert to get started.</p>
        </div>
      ) : (
        <div className={styles['admin-concert-list-table-wrapper']}>
          <table className={styles['admin-concert-list-table']}>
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
                    <div className={styles['admin-concert-list-actions']}>
                      <Link
                        to={`/admin/concerts/${concert.id}/edit`}
                        className={styles['admin-concert-list-edit-link']}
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
