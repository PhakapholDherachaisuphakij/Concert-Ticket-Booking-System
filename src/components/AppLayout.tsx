import { Outlet, useNavigation } from 'react-router';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Navbar } from '@/components/Navbar';
import { AppProvider } from '@/context/AppProvider';
import styles from '@/styles/components/AppLayout.module.css';

export function AppLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  return (
    <AppProvider>
      <div className={styles.shell}>
        <Navbar />
        <main className={styles.main}>
          {isLoading ? <LoadingScreen /> : <Outlet />}
        </main>
      </div>
    </AppProvider>
  );
}
