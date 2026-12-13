import { useState, type FormEvent } from 'react';
import styles from '@/index.module.css';
import { Link, useNavigate } from 'react-router';
import { authApi } from '@/api/authApi';
import { ApiError } from '@/api/client';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormField } from '@/components/FormField';
import { useApp } from '@/context/AppContext';

interface LoginErrors {
  username?: string;
  password?: string;
}

export function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors: LoginErrors = {};
    if (!username.trim()) {
      validationErrors.username = 'Username is required.';
    }
    if (!password) {
      validationErrors.password = 'Password is required.';
    }
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await authApi.login({ username, password });
      login(user);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : 'Unable to login. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={styles['auth-wrapper']}>
      <Card>
        <h1>Login</h1>
        <p className={styles['auth-subtitle']}>Sign in to book tickets or manage concerts.</p>

        {submitError && (
          <div className={styles['auth-alert-error']} role="alert">
            {submitError}
          </div>
        )}

        <form className={styles['auth-form']} onSubmit={handleSubmit} noValidate>
          <FormField label="Username" required error={errors.username}>
            <input
              type="text"
              name="username"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              placeholder="Enter username"
              autoComplete="username"
            />
          </FormField>

          <FormField label="Password" required error={errors.password}>
            <input
              type="password"
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter password"
              autoComplete="current-password"
            />
          </FormField>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Login'}
          </Button>
        </form>

        <div className={styles['auth-hint-box']}>
          <strong>Demo Accounts:</strong>
          <div>Admin: <code>admin</code> / <code>1234</code></div>
          <div>User: <code>pk</code> / <code>1234</code> or <code>mix</code> / <code>1234</code></div>
        </div>

        <p className={styles['auth-footer-text']}>
          Don&apos;t have an account?{' '}
          <Link to="/register" className={styles['auth-footer-link']}>
            Register
          </Link>
        </p>
      </Card>
    </section>
  );
}
