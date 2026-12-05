import { createBrowserRouter } from 'react-router';
import { AppLayout } from '@/components/AppLayout';
import { LoadingScreen } from '@/components/LoadingScreen';
import { AdminItemListPage } from '@/pages/AdminItemListPage';
import { CheckoutPage } from '@/pages/CheckoutPage';
import { ErrorPage } from '@/pages/ErrorPage';
import { ItemDetailPage } from '@/pages/ItemDetailPage';
import { ItemFormPage } from '@/pages/ItemFormPage';
import { ItemListPage } from '@/pages/ItemListPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import {
  adminItemsAction,
  adminItemsLoader,
  itemDetailLoader,
  itemFormAction,
  itemFormLoader,
  itemsLoader,
} from '@/routes/itemRoutes';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: AppLayout,
    ErrorBoundary: ErrorPage,
    HydrateFallback: LoadingScreen,
    children: [
      {
        index: true,
        Component: ItemListPage,
        loader: itemsLoader,
      },
      {
        path: 'items/:id',
        Component: ItemDetailPage,
        loader: itemDetailLoader,
      },
      {
        path: 'checkout',
        Component: CheckoutPage,
      },
      {
        path: 'admin',
        Component: AdminItemListPage,
        loader: adminItemsLoader,
        action: adminItemsAction,
      },
      {
        path: 'admin/items/new',
        Component: ItemFormPage,
        loader: itemFormLoader,
        action: itemFormAction,
      },
      {
        path: 'admin/items/:id/edit',
        Component: ItemFormPage,
        loader: itemFormLoader,
        action: itemFormAction,
      },
      {
        path: '*',
        Component: NotFoundPage,
      },
    ],
  },
]);
