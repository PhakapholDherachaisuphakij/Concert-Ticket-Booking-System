import { createBrowserRouter, redirect } from 'react-router';
import { AppLayout } from '@/components/AppLayout';
import { LoadingScreen } from '@/components/LoadingScreen';
import { AdminConcertListPage } from '@/pages/AdminConcertListPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { ConcertDetailPage } from '@/pages/ConcertDetailPage';
import { ConcertFormPage } from '@/pages/ConcertFormPage';
import { ConcertListPage } from '@/pages/ConcertListPage';
import { ErrorPage } from '@/pages/ErrorPage';
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { RegisterPage } from '@/pages/RegisterPage';
import {
  adminConcertsAction,
  adminConcertsLoader,
  concertDetailLoader,
  concertFormAction,
  concertFormLoader,
  concertsLoader,
  landingLoader,
} from '@/routes/concertRoutes';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <ErrorPage />,
    HydrateFallback: LoadingScreen,
    children: [
      {
        index: true,
        loader: () => redirect('/landing'),
      },
      {
        path: 'landing',
        element: <LandingPage />,
        loader: landingLoader,
      },
      {
        path: 'concerts',
        element: <ConcertListPage />,
        loader: concertsLoader,
      },
      {
        path: 'concerts/:id',
        element: <ConcertDetailPage />,
        loader: concertDetailLoader,
      },
      {
        path: 'checkout',
        element: <CheckoutPage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
      },
      {
        path: 'admin',
        element: <AdminConcertListPage />,
        loader: adminConcertsLoader,
        action: adminConcertsAction,
      },
      {
        path: 'admin/concerts/new',
        element: <ConcertFormPage />,
        loader: concertFormLoader,
        action: concertFormAction,
      },
      {
        path: 'admin/concerts/:id/edit',
        element: <ConcertFormPage />,
        loader: concertFormLoader,
        action: concertFormAction,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
