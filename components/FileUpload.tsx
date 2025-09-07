import React, { useState, useCallback, useRef } from 'react';
import { readExcelFile } from '../services/excelService';
import { ExcelRow } from '../types';

interface FileUploadProps {
  onFileUpload: (filesWithData: { file: File, data: ExcelRow[] }[]) => void;
  title: string;
  multiple?: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload, title, multiple = false }) => {
  const [selectedFiles, setSelectedFiles] = useState<File[] | null>(null);
  const [lastUploadedFileNames, setLastUploadedFileNames] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setSelectedFiles(Array.from(files));
      setError(null);
      setLastUploadedFileNames([]);
    }
  }, []);
  
  const handleConfirmUpload = useCallback(async () => {
    if (!selectedFiles) return;

    setLoading(true);
    setError(null);
    const names = selectedFiles.map(f => f.name);
    try {
      const filesWithData: { file: File, data: ExcelRow[] }[] = [];
      for (const file of selectedFiles) {
        const data = await readExcelFile(file);
        filesWithData.push({ file, data });
      }
      onFileUpload(filesWithData);
      setLastUploadedFileNames(names);
      setSelectedFiles(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError('Errore nella lettura del file. Assicurati che sia un file Excel valido.');
      onFileUpload([]); // Clear data on parent component on error
    } finally {
      setLoading(false);
    }
  }, [selectedFiles, onFileUpload]);
  
  const handleCancel = () => {
      setSelectedFiles(null);
      setError(null);
      if (fileInputRef.current) {
          fileInputRef.current.value = '';
      }
  };

  return (
    <div className="w-full max-w-xl p-8 space-y-6 bg-white/90 rounded-2xl shadow-lg border border-gray-200/50">
      <h2 className="text-xl font-semibold text-center text-green-900">{title}</h2>
      
      {!selectedFiles && (
        <div className="flex flex-col items-center justify-center w-full">
            <input
              id="file-upload"
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
              accept=".xlsx, .xls"
              multiple={multiple}
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer px-8 py-3 bg-green-600 text-white font-bold rounded-full shadow-lg hover:bg-green-700 transition-all duration-300 transform hover:scale-105"
            >
              Seleziona {multiple ? 'File' : 'un File'}
            </label>
            <p className="text-xs text-gray-500 mt-4">File supportati: XLSX, XLS</p>
        </div>
      )}

      {selectedFiles && (
        <div className="space-y-4 text-center">
            <p className="font-semibold text-green-800">File selezionat{selectedFiles.length > 1 ? 'i' : 'o'}:</p>
            <div className="text-sm text-left text-gray-700 bg-green-50/50 p-3 rounded-lg max-h-32 overflow-y-auto">
                <ul className="list-none space-y-1">
                    {selectedFiles.map((file) => (
                        <li key={file.name} className="truncate flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-green-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            <span>{file.name}</span>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="flex justify-center gap-4 pt-4">
                <button
                    onClick={handleConfirmUpload}
                    disabled={loading}
                    className="flex items-center justify-center px-6 py-2 bg-green-600 text-white font-bold rounded-full shadow-lg hover:bg-green-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-wait"
                >
                    {loading && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
                    {loading ? 'Caricamento...' : 'Conferma e Carica'}
                </button>
                <button
                    onClick={handleCancel}
                    disabled={loading}
                    className="px-6 py-2 bg-gray-200 text-gray-800 font-bold rounded-full hover:bg-gray-300 transition-all duration-300"
                >
                    Annulla
                </button>
            </div>
        </div>
      )}

      <div className="h-10 pt-2 text-center text-sm flex items-center justify-center">
        {loading && <p className="text-green-700 animate-pulse">Lettura file in corso...</p>}
        {error && <p className="text-red-600 font-medium">{error}</p>}
        {lastUploadedFileNames.length > 0 && !error && !loading && (
            <p className="text-green-700 font-medium">
                File caricat{lastUploadedFileNames.length > 1 ? 'i' : 'o'} con successo!
            </p>
        )}
      </div>
    </div>
  );
};

export default FileUpload;