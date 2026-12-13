import { useEffect, useState } from 'react';
import styles from '@/index.module.css';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { Modal } from '@/components/Modal';
import type { Concert } from '@/types/concert.type';
import { formatCurrency, formatDate } from '@/utils/formatters';

export interface AddTicketModalProps {
  concert: Concert | null;
  maxAddable: number;
  onClose: () => void;
  onConfirm: (concert: Concert, quantity: number) => void;
}

export function AddTicketModal({
  concert,
  maxAddable,
  onClose,
  onConfirm,
}: AddTicketModalProps) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [concert]);

  if (!concert) {
    return null;
  }

  const safeMax = Math.max(1, maxAddable);

  return (
    <Modal
      isOpen={Boolean(concert)}
      title="Confirm Add Ticket"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => onConfirm(concert, quantity)}>
            Add {quantity} {quantity > 1 ? 'Tickets' : 'Ticket'}
          </Button>
        </>
      }
    >
      <div className={styles['add-ticket-modal-content']}>
        <div className={styles['add-ticket-modal-preview']}>
          {concert.imageUrl && (
            <img
              src={concert.imageUrl}
              alt={concert.title}
              className={styles['add-ticket-modal-image']}
            />
          )}
          <div className={styles['add-ticket-modal-details']}>
            <div>
              <Badge>{concert.genre}</Badge>
            </div>
            <h3 className={styles['add-ticket-modal-title']}>{concert.title}</h3>
            <p className={styles['add-ticket-modal-meta']}>Artist: {concert.artist}</p>
            <p className={styles['add-ticket-modal-meta']}>Venue: {concert.venue}</p>
            <p className={styles['add-ticket-modal-meta']}>Date: {formatDate(concert.date)}</p>
            <p className={styles['add-ticket-modal-meta']}>
              Available: <strong>{concert.availableSeats}</strong> tickets left
            </p>
          </div>
        </div>

        <div className={styles['add-ticket-modal-summary-row']}>
          <div className={styles['add-ticket-modal-qty-controls']}>
            <span>Tickets:</span>
            <Button
              variant="secondary"
              size="sm"
              disabled={quantity <= 1}
              onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
            >
              -
            </Button>
            <span className={styles['add-ticket-modal-qty-value']}>{quantity}</span>
            <Button
              variant="secondary"
              size="sm"
              disabled={quantity >= safeMax}
              onClick={() => setQuantity((prev) => Math.min(safeMax, prev + 1))}
            >
              +
            </Button>
          </div>

          <div>
            Subtotal: <strong>{formatCurrency(concert.price * quantity)}</strong>
          </div>
        </div>
      </div>
    </Modal>
  );
}
