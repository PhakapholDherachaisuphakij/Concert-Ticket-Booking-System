import { Outlet, useNavigation } from 'react-router';
import styles from '@/index.module.css';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Navbar } from '@/components/Navbar';

export function AppLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  return (
    <div className={styles['app-layout-shell']}>
      <Navbar />
      <main className={styles['app-layout-main']}>
        {isLoading ? <LoadingScreen /> : <Outlet />}
      </main>
    </div>
  );
}
