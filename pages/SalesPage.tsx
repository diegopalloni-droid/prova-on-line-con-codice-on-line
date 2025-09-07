import React from 'react';
import FileUpload from '../components/FileUpload';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { ExcelRow } from '../types';
import FileHistory from '../components/FileHistory';
import StockDataTable from '../components/StockDataTable';

const SalesPage: React.FC = () => {
  const { addOrderFile, removeOrderFile, orderFilesInfo, stockData } = useData();
  const { user } = useAuth();

  const handleFileUpload = (filesWithData: { file: File, data: ExcelRow[] }[]) => {
    if (user) {
        addOrderFile(user.username, filesWithData);
    }
  };

  const handleDeleteFile = (fileName: string) => {
    if (user) {
        removeOrderFile(user.username, fileName);
    }
  };
  
  const currentUserFiles = user ? orderFilesInfo.filter(f => f.username === user.username) : [];

  return (
    <div className="flex flex-col items-center pt-12 pb-12 gap-10">
        <div className="w-full flex flex-col items-center gap-10">
            <div className="text-center">
                <h1 className="text-4xl font-bold text-green-900">Area Forza Vendita</h1>
                <p className="text-gray-600 mt-2 max-w-2xl">
                    Carica i tuoi file ordini e consulta le giacenze di magazzino in tempo reale per pianificare al meglio le tue attività.
                </p>
            </div>
            <FileUpload onFileUpload={handleFileUpload} title="Carica file ordini" multiple />
            <FileHistory 
              title="File Caricati"
              files={currentUserFiles}
              onDelete={handleDeleteFile}
            />
        </div>
        
        <StockDataTable stockData={stockData} />
    </div>
  );
};

export default SalesPage;