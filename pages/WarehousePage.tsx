import React from 'react';
import FileUpload from '../components/FileUpload';
import { useData } from '../context/DataContext';
import { StockItem, UserRole } from '../types';
import FileHistory from '../components/FileHistory';
import { useAuth } from '../context/AuthContext';
import StockDataTable from '../components/StockDataTable';

const WarehousePage: React.FC = () => {
  const { setStockData, stockFileInfo, stockData } = useData();
  const { user } = useAuth();

  const handleFileUpload = (filesWithData: { file: File, data: StockItem[] }[]) => {
    const firstFileData = filesWithData[0];
    if (firstFileData) {
        setStockData(firstFileData.data, firstFileData.file);
    } else {
        setStockData([], null);
    }
  }

  const canUpload = user?.role === UserRole.Warehouse || user?.role === UserRole.Manager;

  return (
    <div className="flex flex-col items-center pt-12 pb-12 gap-10">
        <div className="text-center">
            <h1 className="text-4xl font-bold text-green-900">Area Magazzino</h1>
            <p className="text-gray-600 mt-2 max-w-2xl">
                {canUpload 
                    ? "Carica il file aggiornato con le giacenze di magazzino per renderle disponibili all'analisi."
                    : "Visualizza le giacenze di magazzino caricate di recente."
                }
            </p>
        </div>
        
        {canUpload && (
            <div className="w-full flex flex-col items-center gap-10">
                <FileUpload onFileUpload={handleFileUpload} title="Carica file giacenze" />
                <FileHistory 
                title="File Caricato"
                files={stockFileInfo ? [stockFileInfo] : []} 
                />
            </div>
        )}

        <StockDataTable stockData={stockData} />
    </div>
  );
};

export default WarehousePage;