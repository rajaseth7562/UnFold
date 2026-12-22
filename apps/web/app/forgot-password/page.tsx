import { Suspense } from 'react';
import { ForgotPasswordForm } from '../components/forgot-password-form';

export default function ForgotPasswordPage() {
  return (
    <Suspense fallback={<main className="auth-page" />}>
      <ForgotPasswordForm />
    </Suspense>
  );
}

