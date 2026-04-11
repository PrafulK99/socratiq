import { useState } from 'react';
import { DashboardPage } from './pages/DashboardPage';
import { PricingPage } from './pages/PricingPage';
import { LoginPage } from './pages/LoginPage';
import { Sidebar, TopNav } from './components/Navigation';
import type { PageType } from './types';

function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('login');
  const [isPro, setIsPro] = useState(false);

  const handleNavigate = (page: PageType) => {
    setCurrentPage(page);
  };

  const handleLogout = () => {
    setCurrentPage('login');
  };

  return (
    <div className="min-h-screen bg-amber-50 text-on-surface">
      {/* Sidebar Navigation (Dashboard only) */}
      {currentPage === 'dashboard' && (
        <Sidebar currentPage={currentPage} onNavigate={handleNavigate} />
      )}

      {/* Top Navigation (Dashboard only) */}
      {currentPage === 'dashboard' && <TopNav onLogout={handleLogout} />}

      {/* Page Content */}
      <main
        className={
          currentPage === 'dashboard'
            ? 'ml-64 p-8 bg-amber-50 min-h-[calc(100vh-4rem)]'
            : ''
        }
      >
        {currentPage === 'login' && <LoginPage onNavigate={handleNavigate} />}
        {currentPage === 'dashboard' && (
          <DashboardPage isPro={isPro} onNavigate={handleNavigate} />
        )}
        {currentPage === 'pricing' && (
          <PricingPage onNavigate={handleNavigate} onSetPro={setIsPro} />
        )}
      </main>
    </div>
  );
}

export default App;
