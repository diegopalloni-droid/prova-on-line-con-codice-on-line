import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import { AuthProvider } from './context/AuthContext';
import WarehousePage from './pages/WarehousePage';
import SalesPage from './pages/SalesPage';
import ManagerPage from './pages/ManagerPage';
import Login from './components/Login';
import Header from './components/Header';
import ProtectedRoute from './components/ProtectedRoute';
import { UserRole } from './types';
import HomeRedirect from './components/HomeRedirect';

const AppLayout = ({ children }: { children: React.ReactNode }) => (
  <div className="min-h-screen">
    <Header />
    <main className="container mx-auto p-6 lg:p-8">
      {children}
    </main>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DataProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<HomeRedirect />} />
              
              <Route 
                path="/magazzino" 
                element={
                  <ProtectedRoute allowedRoles={[UserRole.Warehouse, UserRole.Manager, UserRole.Sales]}>
                    <AppLayout><WarehousePage /></AppLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/vendite" 
                element={
                  <ProtectedRoute allowedRoles={[UserRole.Sales, UserRole.Manager]}>
                    <AppLayout><SalesPage /></AppLayout>
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/responsabile" 
                element={
                  <ProtectedRoute allowedRoles={[UserRole.Manager]}>
                    <AppLayout><ManagerPage /></AppLayout>
                  </ProtectedRoute>
                } 
              />
            </Routes>
        </DataProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;