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
        <h1>เฉพาะผู้ดูแลระบบเท่านั้น</h1>
        <p>เฉพาะบัญชีผู้ดูแลระบบ (Admin) เท่านั้นที่สามารถเพิ่มหรือแก้ไขคอนเสิร์ตได้</p>
        <Link to="/" className={styles.backLink}>
          &larr; กลับไปหน้าคอนเสิร์ต
        </Link>
      </Card>
    );
  }

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!title.trim()) {
      nextErrors.title = 'กรุณากรอกชื่อคอนเสิร์ต';
    }
    if (!artist.trim()) {
      nextErrors.artist = 'กรุณากรอกชื่อศิลปิน';
    }
    if (!venue.trim()) {
      nextErrors.venue = 'กรุณากรอกสถานที่จัดงาน';
    }
    if (!date) {
      nextErrors.date = 'กรุณาเลือกวันที่แสดง';
    }
    if (!imageUrl.trim()) {
      nextErrors.imageUrl = 'กรุณากรอกลิงก์รูปภาพคอนเสิร์ต';
    } else if (!isValidHttpUrl(imageUrl.trim())) {
      nextErrors.imageUrl = 'ลิงก์รูปภาพไม่ถูกต้อง (ต้องขึ้นต้นด้วย http:// หรือ https://)';
    }

    const numPrice = Number(price);
    if (Number.isNaN(numPrice) || numPrice < 0) {
      nextErrors.price = 'ราคาบัตรต้องเป็น 0 หรือมากกว่า';
    }

    const numAvail = Number(availableSeats);
    const numTotal = Number(totalSeats);
    if (Number.isNaN(numTotal) || numTotal <= 0 || !Number.isInteger(numTotal)) {
      nextErrors.totalSeats = 'จำนวนที่นั่งทั้งหมดต้องเป็นจำนวนเต็มมากกว่า 0';
    }
    if (Number.isNaN(numAvail) || numAvail < 0 || !Number.isInteger(numAvail)) {
      nextErrors.availableSeats = 'จำนวนที่นั่งคงเหลือต้องเป็นจำนวนเต็มที่ไม่ติดลบ';
    } else if (numAvail > numTotal) {
      nextErrors.availableSeats = 'จำนวนที่นั่งคงเหลือต้องไม่เกินจำนวนที่นั่งทั้งหมด';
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
        imageUrl,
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
        &larr; กลับไปหน้าจัดการระบบ
      </Link>

      <h1>{isEditMode ? 'แก้ไขคอนเสิร์ต' : 'เพิ่มคอนเสิร์ตใหม่'}</h1>

      {actionData?.error && (
        <div className={styles.alertError} role="alert">
          {actionData.error}
        </div>
      )}

      <Card>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <FormField label="ชื่อคอนเสิร์ต" required error={errors.title}>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="เช่น Neon Echoes World Tour"
            />
          </FormField>

          <FormField label="ลิงก์รูปภาพ" required error={errors.imageUrl}>
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://example.com/poster.jpg"
            />
          </FormField>

          <div className={styles.row}>
            <FormField label="ศิลปิน" required error={errors.artist}>
              <input
                type="text"
                value={artist}
                onChange={(event) => setArtist(event.target.value)}
                placeholder="เช่น The Midnight Pulse"
              />
            </FormField>

            <FormField label="สถานที่จัดงาน" required error={errors.venue}>
              <input
                type="text"
                value={venue}
                onChange={(event) => setVenue(event.target.value)}
                placeholder="เช่น อิมแพ็ค อารีน่า"
              />
            </FormField>
          </div>

          <div className={styles.row}>
            <FormField label="วันที่แสดง" required error={errors.date}>
              <input
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
              />
            </FormField>

            <FormField label="แนวเพลง">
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

            <FormField label="สถานะ">
              <select
                value={status}
                onChange={(event) => setStatus(event.target.value as ConcertStatus)}
              >
                <option value="active">เปิดขาย</option>
                <option value="inactive">ปิดขาย</option>
              </select>
            </FormField>
          </div>

          <div className={styles.row}>
            <FormField label="ราคาบัตร (บาท)" required error={errors.price}>
              <input
                type="number"
                min={0}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
              />
            </FormField>

            <FormField label="ที่นั่งคงเหลือ" required error={errors.availableSeats}>
              <input
                type="number"
                min={0}
                value={availableSeats}
                onChange={(event) => setAvailableSeats(event.target.value)}
              />
            </FormField>

            <FormField label="ที่นั่งทั้งหมด" required error={errors.totalSeats}>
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
            <span>ตั้งเป็นคอนเสิร์ตยอดนิยม (Hot - แสดงบนหน้า Landing Page)</span>
          </label>

          <FormField label="รายละเอียดเพิ่มเติม">
            <textarea
              rows={4}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="รายละเอียดและไฮไลต์ของคอนเสิร์ต..."
            />
          </FormField>

          <div className={styles.actions}>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? 'กำลังบันทึก...'
                : isEditMode
                  ? 'บันทึกการแก้ไข'
                  : 'สร้างคอนเสิร์ต'}
            </Button>
            <Link to="/admin" className={styles.cancelLink}>
              ยกเลิก
            </Link>
          </div>
        </form>
      </Card>
    </section>
  );
}