import React, { useMemo, useState, useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';
import { writeExcelFile } from '../services/excelService';
import ArrowDownTrayIcon from '../components/icons/ArrowDownTrayIcon';
import AdjustmentsHorizontalIcon from '../components/icons/AdjustmentsHorizontalIcon';
import StockDataTable from '../components/StockDataTable';

// Helper function to find a key in an object, case-insensitively, with aliases.
const findKey = (obj: Record<string, any>, keys: string[]): string | null => {
    if (!obj) return null;
    const objKeys = Object.keys(obj);
    for (const key of keys) {
        const foundKey = objKeys.find(ok => ok.toLowerCase().trim() === key.toLowerCase().trim());
        if (foundKey) return foundKey;
    }
    return null;
};

// Helper function to create the column header for sales data by cleaning the file name.
const createColumnHeader = (fileName: string): string => {
  const cleanedFileName = fileName.replace(/\.(xlsx|xls)$/i, '').replace(/_/g, ' ');
  return cleanedFileName;
};


const ManagerPage: React.FC = () => {
  const { stockData, orderFiles } = useData();

  // State for comparison table
  const [comparisonFilters, setComparisonFilters] = useState<Record<string, string>>({});
  const [visibleComparisonColumns, setVisibleComparisonColumns] = useState<Set<string>>(new Set());
  const [isComparisonColumnSelectorOpen, setIsComparisonColumnSelectorOpen] = useState(false);
  const comparisonSelectorRef = useRef<HTMLDivElement>(null);


  const stockHeaders = useMemo(() => {
    return stockData.length > 0 ? Object.keys(stockData[0]) : [];
  }, [stockData]);
  
  const customerColumnHeaders = useMemo(() => {
    return [...new Set(
      orderFiles.map(f => createColumnHeader(f.fileName))
    )].sort();
  }, [orderFiles]);

  useEffect(() => {
    if (stockData.length > 0) {
      setComparisonFilters({});
    }
  }, [stockData]);

  // Close dropdowns on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (comparisonSelectorRef.current && !comparisonSelectorRef.current.contains(event.target as Node)) {
        setIsComparisonColumnSelectorOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [comparisonSelectorRef]);
  
  const handleComparisonFilterChange = (column: string, value: string) => {
    setComparisonFilters(prev => ({...prev, [column]: value}));
  }

  const comparisonData = useMemo(() => {
    if (stockData.length === 0 || orderFiles.length === 0) {
      return [];
    }

    const firstStock = stockData[0];
    const codeKeyStock = findKey(firstStock, ['Codice Articolo', 'SKU', 'codice']);
    const totKeyStock = findKey(firstStock, ['tot']);

    if (!codeKeyStock || !totKeyStock) {
        console.error("Colonne 'Codice Articolo'/'SKU' e 'tot' non trovate nel file giacenze.");
        return 'error_stock_columns';
    }

    // Intermediate structure: Map<articleCode, Record<salesperson, Record<customerHeader, quantity>>>
    const ordersByArticleSalespersonCustomer = new Map<string, Record<string, Record<string, number>>>();
    let hasValidOrderFiles = false;
    
    orderFiles.forEach(orderFile => {
        if (!orderFile.data || orderFile.data.length === 0) return;

        const firstOrder = orderFile.data[0];
        const codeKeyOrder = findKey(firstOrder, ['Codice Articolo', 'SKU', 'codice']);
        const totKeyOrder = findKey(firstOrder, ['tot']);
        
        if (!codeKeyOrder || !totKeyOrder) {
            console.warn(`File ${orderFile.fileName} saltato: colonne mancanti.`);
            return;
        }

        hasValidOrderFiles = true;
        const customerHeader = createColumnHeader(orderFile.fileName);

        orderFile.data.forEach(order => {
            const code = String(order[codeKeyOrder]);
            const quantity = Number(order[totKeyOrder] || 0);

            if (code && quantity > 0) {
                if (!ordersByArticleSalespersonCustomer.has(code)) {
                    ordersByArticleSalespersonCustomer.set(code, {});
                }
                const articleOrders = ordersByArticleSalespersonCustomer.get(code)!;

                if (!articleOrders[orderFile.username]) {
                    articleOrders[orderFile.username] = {};
                }
                const salespersonOrders = articleOrders[orderFile.username];

                salespersonOrders[customerHeader] = (salespersonOrders[customerHeader] || 0) + quantity;
            }
        });
    });

    if (!hasValidOrderFiles) {
        return 'error_order_columns';
    }
    
    return stockData.flatMap(stockItem => {
        const code = String(stockItem[codeKeyStock]);
        const stockQty = Number(stockItem[totKeyStock] || 0);

        const baseRowData: Record<string, any> = {};
        for (const key in stockItem) {
            if (key.toLowerCase().trim() !== totKeyStock.toLowerCase().trim()) {
                baseRowData[key] = stockItem[key];
            }
        }
        baseRowData['Giacenza'] = stockQty;

        const ordersForArticle = ordersByArticleSalespersonCustomer.get(code);

        let grandTotalOrdered = 0;
        if (ordersForArticle) {
            for (const salesperson in ordersForArticle) {
                for (const customer in ordersForArticle[salesperson]) {
                    grandTotalOrdered += ordersForArticle[salesperson][customer];
                }
            }
        }

        if (!ordersForArticle || Object.keys(ordersForArticle).length === 0) {
            // No orders for this stock item, return a single row
            const row = { ...baseRowData };
            row['Forza Vendita'] = '';
            customerColumnHeaders.forEach(header => {
                row[header] = 0;
            });
            row['Differenza'] = stockQty;
            return [row]; // Return as an array for flatMap
        } else {
            // Orders exist, create a row for each salesperson
            const salespersons = Object.keys(ordersForArticle);
            return salespersons.map(salesperson => {
                const row = { ...baseRowData };
                row['Forza Vendita'] = salesperson;

                const ordersByCustomer = ordersForArticle[salesperson];
                customerColumnHeaders.forEach(header => {
                    row[header] = ordersByCustomer[header] || 0;
                });

                row['Differenza'] = stockQty - grandTotalOrdered;
                return row;
            });
        }
    });
  }, [stockData, orderFiles, customerColumnHeaders]);
  
  const comparisonHeaders = useMemo(() => {
    if (!Array.isArray(comparisonData) || comparisonData.length === 0) return [];
    
    const allHeaders = Object.keys(comparisonData[0]);
    const baseStockKeys = stockHeaders.filter(h => h.toLowerCase().trim() !== 'tot');
    const ordered = [
        ...baseStockKeys.filter(h => allHeaders.includes(h)),
        'Giacenza',
        'Forza Vendita',
        ...customerColumnHeaders.filter(h => allHeaders.includes(h)),
        'Differenza'
    ].filter(h => allHeaders.includes(h));

    const remaining = allHeaders.filter(h => !ordered.includes(h));
    return [...ordered, ...remaining];
  }, [comparisonData, stockHeaders, customerColumnHeaders]);

  useEffect(() => {
    setVisibleComparisonColumns(new Set(comparisonHeaders));
  }, [comparisonHeaders]);
  
  const toggleComparisonColumnVisibility = (column: string) => {
    setVisibleComparisonColumns(prev => {
        const newSet = new Set(prev);
        if (newSet.has(column)) {
            if (newSet.size > 1) newSet.delete(column);
        } else {
            newSet.add(column);
        }
        return newSet;
    });
  };

  const filteredComparisonData = useMemo(() => {
    if (!Array.isArray(comparisonData)) return [];
    const activeFilters = Object.entries(comparisonFilters).filter(([, value]) => value.trim() !== '');
    if (activeFilters.length === 0) return comparisonData;
    
    return comparisonData.filter(row => {
        return activeFilters.every(([header, filterValue]) => {
            const cellValue = row[header];
            if (cellValue === null || cellValue === undefined) return false;
            return String(cellValue).toLowerCase().includes(filterValue.toLowerCase().trim());
        });
    });
  }, [comparisonData, comparisonFilters]);

  const handleDownload = () => {
    if (Array.isArray(filteredComparisonData) && filteredComparisonData.length > 0) {
        // Create a clean version for export, without the filter inputs
        const dataToExport = filteredComparisonData.map(row => {
            const newRow: Record<string, any> = {};
            comparisonHeaders.filter(h => visibleComparisonColumns.has(h)).forEach(header => {
                newRow[header] = row[header];
            });
            return newRow;
        });
        writeExcelFile(dataToExport, 'analisi_consolidata_cgs');
    }
  };

  const renderComparisonContent = () => {
    if (stockData.length === 0 || orderFiles.length === 0) {
      return (
          <div className="mt-10 text-center p-10 bg-white/80 rounded-2xl shadow-lg border border-gray-200/50">
              <h3 className="text-xl font-semibold text-green-900">In attesa di dati</h3>
              <p className="text-gray-600 mt-2">
                  Per visualizzare l'analisi, carica il file delle giacenze e almeno un file degli ordini di vendita.
              </p>
          </div>
      );
    }
    
    if (typeof comparisonData === 'string') {
        const message = comparisonData === 'error_stock_columns'
          ? "Assicurati che il file delle giacenze contenga le colonne 'Codice Articolo' (o 'SKU') e 'tot'."
          : "Assicurati che i file degli ordini contengano le colonne 'Codice Articolo' (o 'SKU') e 'tot'.";

        return (
            <div className="mt-10 text-center p-10 bg-yellow-50/80 rounded-2xl shadow-lg border border-yellow-200/50">
                <h3 className="text-xl font-semibold text-yellow-900">Analisi non riuscita</h3>
                <p className="text-yellow-800 mt-2">{message}</p>
            </div>
        );
    }
    
    if (!Array.isArray(comparisonData) || comparisonData.length === 0) {
        return null;
    }

    const finalHeaders = comparisonHeaders.filter(h => visibleComparisonColumns.has(h));

    return (
        <div className="mt-4 bg-white/80 rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden">
          <div className="overflow-x-auto max-h-[60vh]">
            <table className="w-full text-sm text-left text-gray-700">
                <thead className="text-xs text-green-800 uppercase sticky top-0 z-10">
                    <tr className="bg-green-100/80">
                        {finalHeaders.map(header => (
                            <th key={header} scope="col" className="px-6 py-4 font-bold tracking-wider">{header}</th>
                        ))}
                    </tr>
                    <tr className="bg-green-50/90">
                        {finalHeaders.map(header => (
                            <th key={`filter-${header}`} className="p-2 font-normal">
                                <input
                                    type="text"
                                    placeholder={`Filtra...`}
                                    aria-label={`Filtra per ${header}`}
                                    value={comparisonFilters[header] || ''}
                                    onChange={(e) => handleComparisonFilterChange(header, e.target.value)}
                                    className="w-full px-2 py-1 text-sm border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500 text-gray-900 placeholder-gray-500"
                                />
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {filteredComparisonData.length > 0 ? filteredComparisonData.map((row, index) => (
                        <tr key={index} className="border-b border-green-100/80 last:border-b-0 hover:bg-green-50/50 transition-colors duration-200">
                            {finalHeaders.map(header => (
                                <td key={header} className="px-6 py-4 whitespace-nowrap">
                                    {String(row[header] ?? '')}
                                </td>
                            ))}
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan={finalHeaders.length} className="text-center py-12 text-gray-500 bg-white">
                                Nessun risultato trovato per i filtri applicati.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
          </div>
        </div>
    );
  }
  
  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-8">
        <div className="text-center sm:text-left">
            <h1 className="text-4xl font-bold text-green-900">Analisi Consolidata</h1>
            <p className="text-gray-600 mt-1">Confronto tra giacenze e ordini di vendita.</p>
        </div>
        <button
          onClick={handleDownload}
          disabled={!Array.isArray(filteredComparisonData) || filteredComparisonData.length === 0}
          className="flex items-center justify-center px-6 py-3 bg-green-600 text-white font-bold rounded-full shadow-lg hover:bg-green-700 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:shadow-none transform hover:scale-105"
        >
          <ArrowDownTrayIcon />
          Scarica Report
        </button>
      </div>
      
      <StockDataTable stockData={stockData} />

      {/* Comparison Section */}
      <div className="mt-12">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-4">
            <h2 className="text-2xl font-bold text-green-900">Analisi Comparativa</h2>
            {Array.isArray(comparisonData) && comparisonData.length > 0 && (
                <div className="relative" ref={comparisonSelectorRef}>
                    <button
                        onClick={() => setIsComparisonColumnSelectorOpen(!isComparisonColumnSelectorOpen)}
                        className="flex items-center justify-center px-4 py-2 bg-white text-gray-700 font-semibold rounded-full shadow-sm border border-gray-300 hover:bg-gray-50 transition-all duration-300"
                    >
                        <AdjustmentsHorizontalIcon />
                        Personalizza Colonne
                    </button>
                    {isComparisonColumnSelectorOpen && (
                        <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl border z-20 p-4 max-h-80 overflow-y-auto">
                            <p className="text-sm font-bold text-gray-800 mb-3">Mostra/Nascondi Colonne</p>
                            <div className="space-y-2">
                                {comparisonHeaders.map(header => (
                                    <label key={header} className="flex items-center space-x-3 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={visibleComparisonColumns.has(header)}
                                            onChange={() => toggleComparisonColumnVisibility(header)}
                                            className="h-4 w-4 rounded border-gray-300 text-green-600 focus:ring-green-500"
                                        />
                                        <span className="text-sm text-gray-700 select-none truncate" title={header}>{header}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
        {renderComparisonContent()}
      </div>
    </div>
  );
};

export default ManagerPage;