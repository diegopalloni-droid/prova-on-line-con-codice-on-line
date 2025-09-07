import React, { useMemo, useState, useEffect, useRef } from 'react';
import { StockItem } from '../types';
import AdjustmentsHorizontalIcon from './icons/AdjustmentsHorizontalIcon';

interface StockDataTableProps {
    stockData: StockItem[];
}

const StockDataTable: React.FC<StockDataTableProps> = ({ stockData }) => {
    const [visibleStockColumns, setVisibleStockColumns] = useState<Set<string>>(new Set());
    const [isStockColumnSelectorOpen, setIsStockColumnSelectorOpen] = useState(false);
    const stockSelectorRef = useRef<HTMLDivElement>(null);
    const [stockFilters, setStockFilters] = useState<Record<string, string>>({});

    const stockHeaders = useMemo(() => {
        return stockData.length > 0 ? Object.keys(stockData[0]) : [];
    }, [stockData]);

    useEffect(() => {
        if (stockData.length > 0) {
            setVisibleStockColumns(new Set(Object.keys(stockData[0])));
            setStockFilters({});
        } else {
            setVisibleStockColumns(new Set());
        }
    }, [stockData]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (stockSelectorRef.current && !stockSelectorRef.current.contains(event.target as Node)) {
                setIsStockColumnSelectorOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [stockSelectorRef]);

    const toggleStockColumnVisibility = (column: string) => {
        setVisibleStockColumns(prev => {
            const newSet = new Set(prev);
            if (newSet.has(column)) {
                if (newSet.size > 1) newSet.delete(column);
            } else {
                newSet.add(column);
            }
            return newSet;
        });
    };

    const handleStockFilterChange = (column: string, value: string) => {
        setStockFilters(prev => ({ ...prev, [column]: value }));
    };

    const filteredStockData = useMemo(() => {
        const activeFilters = Object.entries(stockFilters).filter(([, value]) => value.trim() !== '');
        if (activeFilters.length === 0) return stockData;
        return stockData.filter(row => {
            return activeFilters.every(([header, filterValue]) => {
                const cellValue = row[header];
                if (cellValue === null || cellValue === undefined) return false;
                return String(cellValue).toLowerCase().includes(filterValue.toLowerCase().trim());
            });
        });
    }, [stockData, stockFilters]);

    if (stockData.length === 0) {
        return (
            <div className="mt-8 w-full max-w-7xl text-center p-10 bg-white/80 rounded-2xl shadow-lg border border-gray-200/50">
                <h3 className="text-xl font-semibold text-green-900">Nessun dato di giacenza disponibile</h3>
                <p className="text-gray-600 mt-2">
                    Caricare un file di giacenze per visualizzare i dati.
                </p>
            </div>
        );
    }
    
    const filteredStockHeaders = stockHeaders.filter(h => visibleStockColumns.has(h));

    return (
        <div className="mt-8 w-full max-w-7xl">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
                <h2 className="text-2xl font-bold text-green-900">Dati Giacenze Magazzino</h2>
                <div className="relative" ref={stockSelectorRef}>
                    <button
                        onClick={() => setIsStockColumnSelectorOpen(!isStockColumnSelectorOpen)}
                        className="flex items-center justify-center px-4 py-2 bg-white text-gray-700 font-semibold rounded-full shadow-sm border border-gray-300 hover:bg-gray-50 transition-all duration-300"
                    >
                        <AdjustmentsHorizontalIcon />
                        Personalizza Colonne
                    </button>
                    {isStockColumnSelectorOpen && (
                        <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border z-20 p-4 max-h-80 overflow-y-auto">
                            <p className="text-sm font-bold text-gray-800 mb-3">Mostra/Nascondi Colonne</p>
                            <div className="space-y-2">
                                {stockHeaders.map(header => (
                                    <label key={header} className="flex items-center space-x-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={visibleStockColumns.has(header)}
                                            onChange={() => toggleStockColumnVisibility(header)}
                                            className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                                        />
                                        <span className="text-sm text-gray-700 select-none truncate" title={header}>{header}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="bg-white/80 rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden">
                <div className="overflow-x-auto max-h-[60vh]">
                    <table className="w-full text-sm text-left text-gray-700">
                        <thead className="text-xs text-green-800 uppercase sticky top-0 z-10">
                            <tr className="bg-green-100/80">
                                {filteredStockHeaders.map(header => (
                                    <th key={header} scope="col" className="px-6 py-4 font-bold tracking-wider">{header}</th>
                                ))}
                            </tr>
                            <tr className="bg-green-50/90">
                                {filteredStockHeaders.map(header => (
                                    <th key={`filter-${header}`} className="p-2 font-normal">
                                        <input
                                            type="text"
                                            placeholder={`Filtra...`}
                                            aria-label={`Filtra per ${header}`}
                                            value={stockFilters[header] || ''}
                                            onChange={(e) => handleStockFilterChange(header, e.target.value)}
                                            className="w-full px-2 py-1 text-sm border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 text-gray-900 placeholder-gray-500"
                                        />
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStockData.length > 0 ? filteredStockData.map((row, index) => (
                                <tr key={index} className="border-b border-green-100/80 last:border-b-0 hover:bg-green-50/50 transition-colors duration-200">
                                    {filteredStockHeaders.map(header => (
                                        <td key={header} className="px-6 py-4 whitespace-nowrap">
                                            {String(row[header] ?? '')}
                                        </td>
                                    ))}
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={filteredStockHeaders.length} className="text-center py-12 text-gray-500 bg-white">
                                        Nessun risultato trovato per i filtri applicati.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default StockDataTable;