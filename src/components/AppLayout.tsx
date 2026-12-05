import { Outlet, useNavigation } from 'react-router';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Navbar } from '@/components/Navbar';
import { AppProvider } from '@/context/AppProvider';

export function AppLayout() {
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  return (
    <AppProvider>
      <div className="app-shell">
        <Navbar />
        <main className="main-content">
          {isLoading ? <LoadingScreen /> : <Outlet />}
        </main>
      </div>
    </AppProvider>
  );
}
