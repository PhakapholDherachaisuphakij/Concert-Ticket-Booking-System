import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { authApi } from '@/api/authApi';
import { ApiError } from '@/api/client';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormField } from '@/components/FormField';
import { useAppDispatch } from '@/context/AppContext';
import styles from '@/styles/pages/AuthPage.module.css';

interface RegisterErrors {
  username?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): RegisterErrors => {
    const nextErrors: RegisterErrors = {};
    if (username.trim().length < 2) {
      nextErrors.username = 'ชื่อผู้ใช้ต้องมีอย่างน้อย 2 ตัวอักษร';
    }
    if (password.length < 4) {
      nextErrors.password = 'รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร';
    }
    if (confirmPassword !== password) {
      nextErrors.confirmPassword = 'รหัสผ่านไม่ตรงกัน';
    }
    return nextErrors;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await authApi.register({ username, password });
      dispatch({ type: 'LOGIN', payload: user });
      navigate('/');
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError('ไม่สามารถสมัครสมาชิกได้ กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={styles.wrapper}>
      <Card>
        <h1>สมัครสมาชิก</h1>
        <p className={styles.subtitle}>สร้างบัญชีผู้ใช้ทั่วไปสำหรับการจองบัตรคอนเสิร์ต</p>

        {submitError && (
          <div className={styles.alertError} role="alert">
            {submitError}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <FormField label="ชื่อผู้ใช้" required error={errors.username}>
            <input
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="ตั้งชื่อผู้ใช้"
              autoComplete="username"
            />
          </FormField>

          <FormField label="รหัสผ่าน" required error={errors.password}>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="อย่างน้อย 4 ตัวอักษร"
              autoComplete="new-password"
            />
          </FormField>

          <FormField label="ยืนยันรหัสผ่าน" required error={errors.confirmPassword}>
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="กรอกรหัสผ่านอีกครั้ง"
              autoComplete="new-password"
            />
          </FormField>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'กำลังสร้างบัญชี...' : 'สมัครสมาชิก'}
          </Button>
        </form>

        <p className={styles.footerText}>
          มีบัญชีอยู่แล้ว?{' '}
          <Link to="/login" className={styles.footerLink}>
            เข้าสู่ระบบ
          </Link>
        </p>
      </Card>
    </section>
  );
}
