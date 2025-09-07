import React from 'react';
import { FileInfo } from '../types';

interface FileHistoryProps {
  title: string;
  files: FileInfo[];
  onDelete?: (fileName: string) => void;
}

const FileHistory: React.FC<FileHistoryProps> = ({ title, files, onDelete }) => {
  if (files.length === 0) {
    return null;
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="w-full max-w-xl mt-10 p-6 bg-white/90 rounded-2xl shadow-lg border border-gray-200/50">
      <h3 className="text-lg font-semibold text-green-900 mb-4">{title}</h3>
      <ul className="space-y-3 max-h-64 overflow-y-auto pr-2">
        {files.map((file, index) => (
          <li key={`${file.name}-${index}`} className="flex items-center justify-between p-3 bg-green-50/60 rounded-lg group">
            <div className="flex items-center truncate flex-grow mr-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-green-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <div className="truncate">
                <p className="font-medium text-sm text-gray-800 truncate" title={file.name}>{file.name}</p>
                <p className="text-xs text-gray-500">
                  {formatFileSize(file.size)} - {new Date(file.uploadDate).toLocaleTimeString('it-IT', { hour: '2-digit', minute:'2-digit' })}
                </p>
              </div>
            </div>
            {onDelete && (
                <button 
                  onClick={() => onDelete(file.name)}
                  className="p-1.5 rounded-full text-gray-400 hover:bg-red-100 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors duration-200 flex-shrink-0"
                  aria-label={`Rimuovi file ${file.name}`}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FileHistory;
