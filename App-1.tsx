
import React from 'react';
import { HashRouter, Routes, Route, Link } from 'react-router-dom';
import { DataProvider } from './context/DataContext';
import HomePage from './pages/HomePage';
import WarehousePage from './pages/WarehousePage';
import SalesPage from './pages/SalesPage';
import ManagerPage from './pages/ManagerPage';

function App() {
  return (
    <DataProvider>
      <HashRouter>
        <div className="min-h-screen text-slate-800">
          <header className="bg-white shadow-md">
            <nav className="container mx-auto px-6 py-4">
              <Link to="/" className="text-2xl font-bold text-slate-900 hover:text-blue-600 transition-colors">
                Analisi Dati Magazzino
              </Link>
            </nav>
          </header>
          <main className="container mx-auto p-6">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/magazzino" element={<WarehousePage />} />
              <Route path="/vendite" element={<SalesPage />} />
              <Route path="/responsabile" element={<ManagerPage />} />
            </Routes>
          </main>
        </div>
      </HashRouter>
    </DataProvider>
  );
}

export default App;
