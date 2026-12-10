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
        <h1>เฉพาะผู้ดูแลระบบเท่านั้น</h1>
        <p className={styles.muted}>
          หน้านี้สำหรับบัญชีผู้ดูแลระบบ (Admin) เพื่อจัดการข้อมูลคอนเสิร์ตเท่านั้น
        </p>
        <div className={styles.actions} style={{ justifyContent: 'center' }}>
          <Link to="/login" className={styles.newLink}>
            เข้าสู่ระบบด้วยบัญชี Admin
          </Link>
          <Link to="/" className={styles.editLink}>
            กลับไปหน้าคอนเสิร์ต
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
          <h1>จัดการคอนเสิร์ต (Admin)</h1>
          <p className={styles.muted}>เพิ่ม แก้ไข ตั้งค่ายอดนิยม (Hot) และลบคอนเสิร์ต</p>
        </div>
        <Link to="/admin/concerts/new" className={styles.newLink}>
          + เพิ่มคอนเสิร์ตใหม่
        </Link>
      </div>

      {concerts.length === 0 ? (
        <div className={styles.emptyState}>
          <p>ยังไม่มีข้อมูลคอนเสิร์ต กดเพิ่มคอนเสิร์ตใหม่เพื่อเริ่มต้น</p>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ชื่อคอนเสิร์ต</th>
                <th>ศิลปิน</th>
                <th>วันที่แสดง</th>
                <th>ราคาบัตร</th>
                <th>ที่นั่ง</th>
                <th>ยอดนิยม</th>
                <th>สถานะ</th>
                <th>จัดการ</th>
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
                  <td>{concert.isHot ? <Badge variant="hot">ยอดนิยม</Badge> : '-'}</td>
                  <td>
                    <Badge variant={concert.status === 'active' ? 'success' : 'muted'}>
                      {concert.status === 'active' ? 'เปิดขาย' : 'ปิดขาย'}
                    </Badge>
                  </td>
                  <td>
                    <div className={styles.actions}>
                      <Link
                        to={`/admin/concerts/${concert.id}/edit`}
                        className={styles.editLink}
                      >
                        แก้ไข
                      </Link>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setConcertToDelete(concert)}
                      >
                        ลบ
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
        title="ยืนยันการลบคอนเสิร์ต"
        onClose={() => setConcertToDelete(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConcertToDelete(null)}>
              ยกเลิก
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete}>
              ยืนยันการลบ
            </Button>
          </>
        }
      >
        <p>
          คุณต้องการลบคอนเสิร์ต{' '}
          <strong>{concertToDelete?.title}</strong> ใช่หรือไม่? การดำเนินการนี้ไม่สามารถย้อนกลับได้
        </p>
      </Modal>
    </section>
  );
}
