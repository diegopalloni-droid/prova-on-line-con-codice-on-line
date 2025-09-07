import React, { createContext, useState, useContext, ReactNode } from 'react';
import { StockItem, OrderItem, OrderFile, FileInfo } from '../types';

interface IDataContext {
  stockData: StockItem[];
  setStockData: (data: StockItem[], file: File | null) => void;
  orderFiles: OrderFile[];
  addOrderFile: (username: string, filesWithData: { file: File, data: OrderItem[] }[]) => void;
  removeOrderFile: (username: string, fileName: string) => void;
  stockFileInfo: FileInfo | null;
  orderFilesInfo: (FileInfo & { username: string })[];
}

const DataContext = createContext<IDataContext | undefined>(undefined);

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [stockData, _setStockData] = useState<StockItem[]>([]);
  const [orderFiles, setOrderFiles] = useState<OrderFile[]>([]);
  const [stockFileInfo, setStockFileInfo] = useState<FileInfo | null>(null);
  const [orderFilesInfo, setOrderFilesInfo] = useState<(FileInfo & { username: string })[]>([]);


  const setStockData = (data: StockItem[], file: File | null) => {
    _setStockData(data);
    if (data.length > 0 && file) {
      setStockFileInfo({
        name: file.name,
        size: file.size,
        uploadDate: new Date().toISOString(),
      });
    } else {
      setStockFileInfo(null);
    }
  };

  const addOrderFile = (username: string, filesWithData: { file: File, data: OrderItem[] }[]) => {
    const newOrderFiles = filesWithData.map(({ file, data }) => ({
      username,
      fileName: file.name,
      data,
    }));
    setOrderFiles(prev => [...prev, ...newOrderFiles]);

    const newFilesInfo = filesWithData.map(({ file }) => ({
      name: file.name,
      size: file.size,
      uploadDate: new Date().toISOString(),
      username: username,
    }));
    setOrderFilesInfo(prev => [...prev, ...newFilesInfo]);
  };

  const removeOrderFile = (username: string, fileName: string) => {
    setOrderFiles(prev => prev.filter(f => !(f.username === username && f.fileName === fileName)));
    setOrderFilesInfo(prev => prev.filter(f => !(f.username === username && f.name === fileName)));
  };


  return (
    <DataContext.Provider value={{ 
        stockData, 
        setStockData, 
        orderFiles, 
        addOrderFile,
        removeOrderFile,
        stockFileInfo,
        orderFilesInfo
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};