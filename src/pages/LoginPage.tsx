import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { authApi } from '@/api/authApi';
import { ApiError } from '@/api/client';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormField } from '@/components/FormField';
import { useAppDispatch } from '@/context/AppContext';
import styles from '@/styles/pages/AuthPage.module.css';

interface LoginErrors {
  username?: string;
  password?: string;
}

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): LoginErrors => {
    const nextErrors: LoginErrors = {};
    if (!username.trim()) {
      nextErrors.username = 'กรุณากรอกชื่อผู้ใช้';
    }
    if (!password) {
      nextErrors.password = 'กรุณากรอกรหัสผ่าน';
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
      const user = await authApi.login({ username, password });
      dispatch({ type: 'LOGIN', payload: user });
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError('ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้ง');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={styles.wrapper}>
      <Card>
        <h1>เข้าสู่ระบบ</h1>
        <p className={styles.subtitle}>เข้าสู่ระบบเพื่อจองบัตรหรือจัดการคอนเสิร์ต</p>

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
              placeholder="กรอกชื่อผู้ใช้"
              autoComplete="username"
            />
          </FormField>

          <FormField label="รหัสผ่าน" required error={errors.password}>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="กรอกรหัสผ่าน"
              autoComplete="current-password"
            />
          </FormField>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
          </Button>
        </form>

        <div className={styles.hintBox}>
          <strong>บัญชีทดลองใช้งาน:</strong>
          <div>ผู้ดูแลระบบ: <code>admin</code> / <code>1234</code></div>
          <div>ผู้ใช้ทั่วไป: <code>pk</code> / <code>1234</code> หรือ <code>mix</code> / <code>1234</code></div>
        </div>

        <p className={styles.footerText}>
          ยังไม่มีบัญชีใช่ไหม?{' '}
          <Link to="/register" className={styles.footerLink}>
            สมัครสมาชิก
          </Link>
        </p>
      </Card>
    </section>
  );
}
