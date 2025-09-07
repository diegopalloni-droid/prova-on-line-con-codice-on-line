// Fix: The original file was empty, causing a "not a module" error. This new content defines the HomePage component.
import React from 'react';
import { Link } from 'react-router-dom';

const HomePage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center pt-16">
        <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800 mb-4">Analisi Dati Magazzino</h1>
            <p className="text-lg text-gray-600 mb-12">Seleziona un'area per iniziare a caricare e analizzare i dati.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-4xl">
            <Link to="/magazzino" className="block p-8 bg-white rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300 text-center">
                <h2 className="text-2xl font-semibold text-indigo-700">Area Magazzino</h2>
                <p className="text-gray-500 mt-2">Carica le giacenze di magazzino.</p>
            </Link>
            <Link to="/vendite" className="block p-8 bg-white rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300 text-center">
                <h2 className="text-2xl font-semibold text-teal-700">Area Forza Vendita</h2>
                <p className="text-gray-500 mt-2">Carica i file degli ordini.</p>
            </Link>
            <Link to="/responsabile" className="block p-8 bg-white rounded-xl shadow-lg hover:shadow-2xl transition-shadow duration-300 text-center">
                <h2 className="text-2xl font-semibold text-rose-700">Area Responsabile</h2>
                <p className="text-gray-500 mt-2">Visualizza l'analisi consolidata.</p>
            </Link>
        </div>
    </div>
  );
};

export default HomePage;
