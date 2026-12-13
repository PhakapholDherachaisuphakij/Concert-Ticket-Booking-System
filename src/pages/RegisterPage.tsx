import { useState, type FormEvent } from 'react';
import styles from '@/index.module.css';
import { Link, useNavigate } from 'react-router';
import { authApi } from '@/api/authApi';
import { ApiError } from '@/api/client';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { FormField } from '@/components/FormField';
import { useApp } from '@/context/AppContext';

interface RegisterErrors {
  username?: string;
  password?: string;
  confirmPassword?: string;
}

export function RegisterPage() {
  const { login } = useApp();
  const navigate = useNavigate();

  const [errors, setErrors] = useState<RegisterErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const form = new FormData(event.currentTarget);
    const username = String(form.get('username') ?? '').trim();
    const password = String(form.get('password') ?? '');
    const confirmPassword = String(form.get('confirmPassword') ?? '');

    const validationErrors: RegisterErrors = {};
    if (username.length < 2) {
      validationErrors.username = 'Username must be at least 2 characters.';
    }
    if (password.length < 4) {
      validationErrors.password = 'Password must be at least 4 characters.';
    }
    if (confirmPassword !== password) {
      validationErrors.confirmPassword = 'Passwords do not match.';
    }
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const user = await authApi.register({ username, password });
      login(user);
      navigate('/');
    } catch (error) {
      setSubmitError(error instanceof ApiError ? error.message : 'Unable to register. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={styles['auth-wrapper']}>
      <Card>
        <h1>Create Account</h1>
        <p className={styles['auth-subtitle']}>Register a standard user account to book concert tickets.</p>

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
              placeholder="Choose a username"
              autoComplete="username"
            />
          </FormField>

          <FormField label="Password" required error={errors.password}>
            <input
              type="password"
              name="password"
              placeholder="At least 4 characters"
              autoComplete="new-password"
            />
          </FormField>

          <FormField label="Confirm Password" required error={errors.confirmPassword}>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Repeat password"
              autoComplete="new-password"
            />
          </FormField>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Register'}
          </Button>
        </form>

        <p className={styles['auth-footer-text']}>
          Already have an account?{' '}
          <Link to="/login" className={styles['auth-footer-link']}>
            Login
          </Link>
        </p>
      </Card>
    </section>
  );
}
