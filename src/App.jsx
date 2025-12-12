import React, { useState, useEffect, useRef } from 'react';
import { DataProvider } from './context/DataContext';
import { ToastProvider } from './context/ToastContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Stock from './components/pages/Stock';
import Workers from './components/pages/Workers';
import Bonuses from './components/pages/Bonuses';
import Objectives from './components/pages/Objectives';
import OnlineReports from './components/pages/OnlineReports';
import PropertyListings from './components/pages/PropertyListings';
import Clients from './components/pages/Clients';
import Appointments from './components/pages/Appointments';
import RentPayments from './components/pages/RentPayments';
import Orders from './components/pages/Orders';
import Expenses from './components/pages/Expenses';
import ToastContainer from './components/ToastContainer';
import { useAuth } from './context/AuthContext';
import Login from './components/Login';

function App() {
  const { isAuthenticated, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const formRef = useRef(null);



  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Escape key - close modals (handled by Modal component)
      if (e.key === 'Escape') {
        // Modals will handle this
      }

      // Ctrl/Cmd + S - Save form
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (formRef.current) {
          const form = formRef.current.querySelector('form');
          if (form) {
            const submitButton = form.querySelector('button[type="submit"]');
            if (submitButton && !submitButton.disabled) {
              submitButton.click();
            }
          }
        }
      }

      // Ctrl/Cmd + K - Focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.querySelector('input[type="text"][placeholder*="Kërko"], input[type="text"][placeholder*="Search"]');
        if (searchInput) {
          searchInput.focus();
        }
      }

      // Ctrl/Cmd + N - Add new item
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        const addButton = document.querySelector('button:has-text("+ Shto"), button:has-text("+ Add")');
        if (addButton) {
          addButton.click();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-800"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard toggleSidebar={() => setSidebarOpen(!sidebarOpen)} setCurrentPage={setCurrentPage} />;
      case 'orders':
        return <Orders />;
      case 'stock':
        return <Stock />;
      case 'expenses':
        return <Expenses />;
      case 'workers':
        return <Workers />;
      case 'bonuses':
        return <Bonuses />;
      case 'objectives':
        return <Objectives />;
      case 'reports':
        return <OnlineReports />;
      case 'properties':
        return <PropertyListings />;
      case 'clients':
        return <Clients />;
      case 'appointments':
        return <Appointments />;
      case 'rent':
        return <RentPayments />;
      default:
        return <Dashboard toggleSidebar={() => setSidebarOpen(!sidebarOpen)} setCurrentPage={setCurrentPage} />;
    }
  };

  return (
    <DataProvider>
      <ToastProvider>
        <div className="flex h-screen bg-background font-sans overflow-hidden" ref={formRef}>
          {/* Mobile overlay */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-20 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}

          {/* Sidebar */}
          <div className={`
            fixed lg:relative inset-y-0 left-0 z-30 transform transition-transform duration-300 ease-in-out
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}>
            <Sidebar
              currentPage={currentPage}
              setCurrentPage={(page) => {
                setCurrentPage(page);
                setSidebarOpen(false); // Close sidebar on mobile after selecting
              }}
            />
          </div>

          <div className="flex-1 transition-opacity duration-300">
            {renderPage()}
          </div>
          <ToastContainer />
        </div>
      </ToastProvider>
    </DataProvider>
  );
}

export default App;
