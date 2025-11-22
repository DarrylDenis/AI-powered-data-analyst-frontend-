import React, { useState, useMemo } from 'react';
import { uploadDataset, imputeDataset, runHypothesisTest } from './utils/stats';
import { Dataset, ColumnType, ColumnSummary } from './types';
import { 
  CloudArrowUpIcon, 
  ChartBarIcon, 
  TableCellsIcon, 
  BeakerIcon, 
  SparklesIcon, 
  WrenchScrewdriverIcon, 
  CheckCircleIcon, 
  XMarkIcon,
  Bars3Icon,
  DocumentChartBarIcon,
  Squares2X2Icon
} from '@heroicons/react/24/outline';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  ScatterChart, Scatter, PieChart, Pie, Cell 
} from 'recharts';
import { analyzeSummary, explainHypothesis } from './services/geminiService';

// --- Components ---

const Sidebar = ({ activeTab, setTab, hasData, isOpen, setIsOpen }: { 
  activeTab: string, 
  setTab: (t: string) => void, 
  hasData: boolean,
  isOpen: boolean,
  setIsOpen: (v: boolean) => void
}) => {
  const menuItems = [
    { id: 'upload', label: 'Upload Data', icon: CloudArrowUpIcon, disabled: false },
    { id: 'summary', label: 'Inspect Data', icon: TableCellsIcon, disabled: !hasData },
    { id: 'visualize', label: 'Visualize', icon: ChartBarIcon, disabled: !hasData },
    { id: 'analyze', label: 'Hypothesis Test', icon: BeakerIcon, disabled: !hasData },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-30
        w-64 bg-slate-950 border-r border-slate-800 
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        flex flex-col
      `}>
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
            <SparklesIcon className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl text-slate-100 tracking-tight">DataMind</span>
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          <p className="px-4 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
            Menu
          </p>
          <nav className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  if (!item.disabled) {
                    setTab(item.id);
                    setIsOpen(false); // Close on mobile after selection
                  }
                }}
                disabled={item.disabled}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200
                  ${activeTab === item.id 
                    ? 'bg-blue-600/10 text-blue-400 border border-blue-600/20' 
                    : item.disabled 
                      ? 'text-slate-600 cursor-not-allowed' 
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'}
                `}
              >
                <item.icon className={`w-5 h-5 ${activeTab === item.id ? 'text-blue-400' : 'text-slate-500'}`} />
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800">
           <div className="bg-slate-900 rounded-lg p-4 border border-slate-800">
              <h4 className="text-xs font-semibold text-slate-400 mb-2">AI Powered</h4>
              <p className="text-xs text-slate-500">
                Automated insights provided by Gemini 2.5 Flash models.
              </p>
           </div>
        </div>
      </aside>
    </>
  );
};

const TopBar = ({ title, fileName, onMenuClick }: { title: string, fileName?: string, onMenuClick: () => void }) => (
  <header className="h-16 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-6 sticky top-0 z-10">
    <div className="flex items-center gap-4">
      <button 
        onClick={onMenuClick}
        className="p-1 -ml-2 mr-2 text-slate-400 hover:text-white lg:hidden"
      >
        <Bars3Icon className="w-6 h-6" />
      </button>
      <h1 className="text-lg font-semibold text-slate-100">{title}</h1>
    </div>
    
    {fileName && (
      <div className="flex items-center gap-3 bg-slate-800 py-1.5 px-3 rounded-full border border-slate-700">
        <DocumentChartBarIcon className="w-4 h-4 text-blue-400" />
        <span className="text-xs text-slate-300 font-mono">{fileName}</span>
      </div>
    )}
  </header>
);

// --- Views ---

const UploadView = ({ onDataLoaded }: { onDataLoaded: (d: Dataset) => void }) => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = async (file: File) => {
    if (!file) return;
    if (!file.name.endsWith('.csv') && !file.name.endsWith('.xlsx')) {
      setError('Supported formats: .csv, .xlsx');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
        const dataset = await uploadDataset(file);
        onDataLoaded(dataset);
    } catch (err: any) {
        console.error(err);
        setError(err.message || "Failed to upload file. Is the Python backend running?");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center animate-fade-in p-8">
      <div className="max-w-2xl w-full text-center mb-10">
         <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
           Unlock Insights from Your Data
         </h1>
         <p className="text-slate-400 text-lg">
           Upload your dataset to instantly generate visualization, perform statistical analysis, and get AI-powered explanations.
         </p>
      </div>

      <div 
        className={`w-full max-w-xl p-12 border-2 border-dashed rounded-2xl text-center transition-all duration-300 ${
          isDragging ? 'border-blue-500 bg-blue-500/10 scale-102' : 'border-slate-700 bg-slate-800/30 hover:border-slate-500 hover:bg-slate-800/50'
        }`}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
          }
        }}
      >
        <div className="w-20 h-20 bg-slate-800/80 rounded-full flex items-center justify-center mx-auto mb-6 ring-4 ring-slate-800">
          <CloudArrowUpIcon className={`w-10 h-10 text-blue-400 ${loading ? 'animate-bounce' : ''}`} />
        </div>
        <h2 className="text-xl font-semibold text-slate-200 mb-2">
            {loading ? "Processing Data..." : "Upload Dataset"}
        </h2>
        <p className="text-slate-500 mb-8">Drag & drop CSV/Excel file or browse</p>
        
        <label className={`inline-flex cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-8 rounded-lg transition-all shadow-lg shadow-blue-500/20 hover:shadow-blue-500/30 ${loading ? 'opacity-50 pointer-events-none' : ''}`}>
          <span>Select File</span>
          <input 
            type="file" 
            accept=".csv,.xlsx" 
            className="hidden" 
            disabled={loading}
            onChange={(e) => e.target.files && handleFile(e.target.files[0])} 
          />
        </label>
        
        {error && (
          <div className="mt-6 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm">
            {error}
          </div>
        )}
      </div>
    </div>
  );
};

interface ImputationModalProps {
    column: ColumnSummary | null;
    isOpen: boolean;
    onClose: () => void;
    onSave: (strategy: 'mean' | 'median' | 'mode' | 'knn') => void;
}

const ImputationModal = ({ column, isOpen, onClose, onSave }: ImputationModalProps) => {
    const [strategy, setStrategy] = useState<'mean' | 'median' | 'mode' | 'knn'>('mode');
    
    if (!isOpen || !column) return null;

    const isNumerical = column.type === 'Numerical';

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                        <WrenchScrewdriverIcon className="w-5 h-5 text-blue-500" />
                        Fix Missing Values
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <p className="text-slate-400 text-sm mb-4">
                    Column <span className="text-blue-400 font-mono bg-blue-400/10 px-1 rounded">{column.name}</span> has <span className="text-amber-400">{column.missingCount}</span> missing values. 
                    How would you like to fill them?
                </p>

                <div className="space-y-3 mb-8">
                    {isNumerical && (
                        <>
                        <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${strategy === 'mean' ? 'bg-blue-600/10 border-blue-500' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'}`}>
                            <input type="radio" name="strategy" value="mean" checked={strategy === 'mean'} onChange={() => setStrategy('mean')} className="w-4 h-4 text-blue-600 bg-slate-900 border-slate-500 focus:ring-offset-slate-900" />
                            <div className="ml-3">
                                <span className="block text-slate-200 font-medium text-sm">Mean</span>
                                <span className="block text-xs text-slate-500">Average value (Good for normal dist.)</span>
                            </div>
                        </label>
                        <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${strategy === 'median' ? 'bg-blue-600/10 border-blue-500' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'}`}>
                            <input type="radio" name="strategy" value="median" checked={strategy === 'median'} onChange={() => setStrategy('median')} className="w-4 h-4 text-blue-600 bg-slate-900 border-slate-500 focus:ring-offset-slate-900" />
                            <div className="ml-3">
                                <span className="block text-slate-200 font-medium text-sm">Median</span>
                                <span className="block text-xs text-slate-500">Middle value (Resistant to outliers)</span>
                            </div>
                        </label>
                        </>
                    )}
                    
                    <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${strategy === 'mode' ? 'bg-blue-600/10 border-blue-500' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'}`}>
                        <input type="radio" name="strategy" value="mode" checked={strategy === 'mode'} onChange={() => setStrategy('mode')} className="w-4 h-4 text-blue-600 bg-slate-900 border-slate-500 focus:ring-offset-slate-900" />
                        <div className="ml-3">
                            <span className="block text-slate-200 font-medium text-sm">Mode</span>
                            <span className="block text-xs text-slate-500">Most frequent value</span>
                        </div>
                    </label>

                    <label className={`flex items-center p-3 rounded-lg border cursor-pointer transition-all ${strategy === 'knn' ? 'bg-blue-600/10 border-blue-500' : 'bg-slate-800/50 border-slate-700 hover:bg-slate-800'}`}>
                        <input type="radio" name="strategy" value="knn" checked={strategy === 'knn'} onChange={() => setStrategy('knn')} className="w-4 h-4 text-blue-600 bg-slate-900 border-slate-500 focus:ring-offset-slate-900" />
                        <div className="ml-3">
                            <span className="block text-slate-200 font-medium text-sm">KNN (K-Nearest Neighbors)</span>
                            <span className="block text-xs text-slate-500">Estimate based on similar rows</span>
                        </div>
                    </label>
                </div>

                <div className="flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white text-sm">Cancel</button>
                    <button 
                        onClick={() => onSave(strategy)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm transition-colors shadow-lg shadow-blue-500/20"
                    >
                        Apply Fix
                    </button>
                </div>
            </div>
        </div>
    )
}

const SummaryView = ({ dataset, updateColumnType, onImpute }: { dataset: Dataset, updateColumnType: (col: string, type: ColumnType) => void, onImpute: (col: string, strategy: any) => void }) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [imputeModalCol, setImputeModalCol] = useState<ColumnSummary | null>(null);

  const handleAiAnalyze = async () => {
    setLoadingAi(true);
    const result = await analyzeSummary(dataset.columnSummaries);
    setAiAnalysis(result);
    setLoadingAi(false);
  };

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <ImputationModal 
        column={imputeModalCol}
        isOpen={!!imputeModalCol}
        onClose={() => setImputeModalCol(null)}
        onSave={(strategy) => {
            if (imputeModalCol) onImpute(imputeModalCol.name, strategy);
            setImputeModalCol(null);
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 shadow-sm">
          <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Total Rows</h3>
          <p className="text-3xl font-bold text-slate-100">{dataset.totalRows.toLocaleString()}</p>
        </div>
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 shadow-sm">
          <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Columns</h3>
          <p className="text-3xl font-bold text-slate-100">{dataset.columns.length}</p>
        </div>
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 shadow-sm flex items-center justify-between">
           <div>
             <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Data Health</h3>
             <p className={`text-3xl font-bold ${dataset.columnSummaries.some(c => c.missingCount > 0) ? 'text-amber-400' : 'text-emerald-400'}`}>
                 {dataset.columnSummaries.some(c => c.missingCount > 0) ? 'Needs Attention' : 'Good'}
             </p>
           </div>
           <button 
             onClick={handleAiAnalyze}
             disabled={loadingAi}
             className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors disabled:opacity-50 shadow-lg shadow-purple-500/20"
           >
             <SparklesIcon className="w-4 h-4" />
             {loadingAi ? 'Thinking...' : 'Ask AI'}
           </button>
        </div>
      </div>

      {aiAnalysis && (
        <div className="bg-slate-900 border border-purple-500/30 p-6 rounded-xl shadow-lg shadow-purple-900/10">
          <h3 className="text-purple-400 font-semibold mb-3 flex items-center gap-2">
             <SparklesIcon className="w-5 h-5" /> AI Analysis Insights
          </h3>
          <div className="prose prose-invert prose-sm max-w-none text-slate-300 whitespace-pre-line leading-relaxed">
            {aiAnalysis}
          </div>
        </div>
      )}

      <div className="bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 border-b border-slate-700">
                <th className="p-4 text-slate-400 font-semibold text-xs uppercase tracking-wider">Column Name</th>
                <th className="p-4 text-slate-400 font-semibold text-xs uppercase tracking-wider">Detected Type</th>
                <th className="p-4 text-slate-400 font-semibold text-xs uppercase tracking-wider">Missing Values</th>
                <th className="p-4 text-slate-400 font-semibold text-xs uppercase tracking-wider">Unique</th>
                <th className="p-4 text-slate-400 font-semibold text-xs uppercase tracking-wider">Preview</th>
                <th className="p-4 text-slate-400 font-semibold text-xs uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {dataset.columnSummaries.map((col) => (
                <tr key={col.name} className="hover:bg-slate-700/30 transition-colors">
                  <td className="p-4 font-medium text-slate-200 text-sm">{col.name}</td>
                  <td className="p-4">
                    <select 
                      value={col.type}
                      onChange={(e) => updateColumnType(col.name, e.target.value as ColumnType)}
                      className="bg-slate-900 border border-slate-600 text-slate-300 text-xs rounded px-2 py-1 focus:border-blue-500 outline-none hover:border-slate-500 transition-colors"
                    >
                      {Object.values(ColumnType).map(t => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <span className={`text-sm font-mono ${col.missingPercentage > 0 ? "text-amber-400" : "text-slate-400"}`}>
                        {col.missingCount} <span className="text-xs text-slate-500">({col.missingPercentage.toFixed(1)}%)</span>
                      </span>
                      {col.missingPercentage > 0 && (
                        <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-500" style={{width: `${Math.min(col.missingPercentage, 100)}%`}}></div>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4 text-slate-300 text-sm">{col.uniqueCount}</td>
                  <td className="p-4 text-xs text-slate-500 font-mono truncate max-w-[150px]">
                    {col.uniqueValues.join(', ')}
                  </td>
                  <td className="p-4">
                    {col.missingCount > 0 ? (
                        <button 
                            onClick={() => setImputeModalCol(col)}
                            className="flex items-center gap-1.5 text-xs font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white px-2.5 py-1.5 rounded transition-colors border border-blue-500/20"
                        >
                            <WrenchScrewdriverIcon className="w-3.5 h-3.5" />
                            Fix
                        </button>
                    ) : (
                        <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-500/70">
                            <CheckCircleIcon className="w-4 h-4" />
                            OK
                        </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const VisualizationView = ({ dataset }: { dataset: Dataset }) => {
  const [xCol, setXCol] = useState<string>(dataset.columns[0]);
  const [yCol, setYCol] = useState<string>(dataset.columns[1] || dataset.columns[0]);
  const [chartType, setChartType] = useState<'bar' | 'line' | 'scatter' | 'pie'>('bar');

  const xType = dataset.columnSummaries.find(c => c.name === xCol)?.type;
  const yType = dataset.columnSummaries.find(c => c.name === yCol)?.type;

  // Prepare data for simple charts (Limit to top 20 for categorical readability)
  const chartData = useMemo(() => {
    let data = dataset.data.slice(0, 100); // Sample for visualization performance
    
    // If Aggregating
    if (chartType === 'pie' || (chartType === 'bar' && xType === 'Categorical')) {
        // Group by X
        const groups: Record<string, number> = {};
        data.forEach(row => {
            const key = String(row[xCol]);
            groups[key] = (groups[key] || 0) + 1;
        });
        return Object.entries(groups)
            .map(([name, value]) => ({ name, value }))
            .sort((a,b) => b.value - a.value)
            .slice(0, 15);
    }

    return data.map(row => ({
      [xCol]: row[xCol],
      [yCol]: row[yCol],
    }));
  }, [dataset.data, xCol, yCol, chartType, xType]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="flex flex-col h-full gap-6 animate-fade-in pb-4">
      {/* Controls */}
      <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 flex flex-wrap gap-6 items-end shadow-sm">
        <div className="min-w-[200px] flex-1">
          <label className="block text-xs font-medium text-slate-400 mb-1.5">X Axis (Dimension)</label>
          <select 
            value={xCol} 
            onChange={(e) => setXCol(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 text-slate-200 text-sm rounded-lg p-2.5 focus:border-blue-500 outline-none hover:border-slate-500 transition-colors"
          >
            {dataset.columns.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="min-w-[200px] flex-1">
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Y Axis (Measure)</label>
          <select 
            value={yCol} 
            onChange={(e) => setYCol(e.target.value)}
            disabled={chartType === 'pie'}
            className="w-full bg-slate-900 border border-slate-600 text-slate-200 text-sm rounded-lg p-2.5 focus:border-blue-500 outline-none disabled:opacity-50 hover:border-slate-500 transition-colors"
          >
            {dataset.columns.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="min-w-[200px] flex-1">
          <label className="block text-xs font-medium text-slate-400 mb-1.5">Chart Type</label>
          <div className="grid grid-cols-4 gap-2 bg-slate-900 p-1 rounded-lg border border-slate-700">
            {['bar', 'line', 'scatter', 'pie'].map(type => (
               <button
                 key={type}
                 onClick={() => setChartType(type as any)}
                 className={`py-1.5 text-xs font-medium rounded capitalize transition-all ${chartType === type ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
               >
                 {type}
               </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart Area */}
      <div className="flex-1 bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 shadow-sm min-h-[400px] flex flex-col">
         <h3 className="text-sm font-semibold text-slate-300 mb-6 text-center">
             {chartType === 'pie' ? `Distribution of ${xCol}` : `${xCol} vs ${yCol}`}
         </h3>
         <div className="flex-1 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey={xType === 'Categorical' ? 'name' : xCol} stroke="#64748b" fontSize={12} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                  <Tooltip cursor={{fill: '#1e293b'}} contentStyle={{backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '8px'}} />
                  <Legend wrapperStyle={{paddingTop: '20px'}} />
                  <Bar dataKey={xType === 'Categorical' ? 'value' : yCol} fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : chartType === 'pie' ? (
                 <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      outerRadius={140}
                      fill="#8884d8"
                      dataKey="value"
                      label={({name, percent}) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ''}
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="#1e293b" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '8px'}} />
                    <Legend layout="vertical" verticalAlign="middle" align="right" />
                 </PieChart>
              ) : (
                 <ScatterChart>
                   <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                   <XAxis type="number" dataKey={xCol} name={xCol} stroke="#64748b" fontSize={12} tickLine={false} />
                   <YAxis type="number" dataKey={yCol} name={yCol} stroke="#64748b" fontSize={12} tickLine={false} />
                   <Tooltip cursor={{ strokeDasharray: '3 3' }} contentStyle={{backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9', borderRadius: '8px'}} />
                   <Scatter name="Data" data={chartData} fill="#8b5cf6" />
                 </ScatterChart>
              )}
            </ResponsiveContainer>
         </div>
      </div>
    </div>
  );
};

const AnalysisView = ({ dataset }: { dataset: Dataset }) => {
  const [col1, setCol1] = useState(dataset.columns[0]);
  const [col2, setCol2] = useState(dataset.columns[1] || dataset.columns[0]);
  const [result, setResult] = useState<{statistic: number, pValue: number, significant: boolean} | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const runTest = async () => {
    setLoading(true);
    setExplanation(null);
    
    try {
        const res = await runHypothesisTest(dataset.fileName, col1, col2, 't-test');
        setResult(res);
        
        const aiExpl = await explainHypothesis('T-Test', col1, col2, res);
        setExplanation(aiExpl);
    } catch (err) {
        console.error(err);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in h-full">
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
             <div className="p-2 bg-blue-600/20 rounded-lg">
                <BeakerIcon className="w-6 h-6 text-blue-400" />
             </div>
             <div>
                <h2 className="text-lg font-bold text-slate-100">Hypothesis Testing</h2>
                <p className="text-xs text-slate-400">T-Test (Difference of Means)</p>
             </div>
          </div>
          
          <div className="space-y-4">
              <div>
                 <label className="block text-xs font-medium text-slate-400 mb-1.5">Group Column (Categorical)</label>
                 <select 
                    value={col1} 
                    onChange={(e) => setCol1(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 text-slate-200 text-sm rounded-lg p-2.5 focus:border-blue-500 outline-none transition-colors"
                 >
                    {dataset.columnSummaries.filter(c => c.type === 'Categorical' || c.type === 'Boolean').map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                 </select>
              </div>

              <div>
                 <label className="block text-xs font-medium text-slate-400 mb-1.5">Value Column (Numerical)</label>
                 <select 
                    value={col2} 
                    onChange={(e) => setCol2(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 text-slate-200 text-sm rounded-lg p-2.5 focus:border-blue-500 outline-none transition-colors"
                 >
                    {dataset.columnSummaries.filter(c => c.type === 'Numerical').map(c => (
                        <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                 </select>
              </div>

              <button 
                onClick={runTest}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition-all shadow-lg shadow-blue-500/20 disabled:opacity-50 mt-2"
              >
                {loading ? 'Calculating...' : 'Run Analysis'}
              </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-8">
         <div className="bg-slate-800/50 rounded-xl p-8 border border-slate-700/50 h-full flex flex-col justify-center shadow-sm">
            {!result ? (
              <div className="text-center text-slate-500">
                 <Squares2X2Icon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                 <h3 className="text-lg font-medium text-slate-400 mb-2">No Results Yet</h3>
                 <p className="text-sm max-w-sm mx-auto">Select a categorical group and a numerical value to test if there is a statistically significant difference.</p>
              </div>
            ) : (
              <div className="space-y-6 animate-fade-in">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-900 p-5 rounded-lg border border-slate-800 text-center">
                       <span className="text-slate-500 text-xs uppercase tracking-wider block mb-1">T-Statistic</span>
                       <span className="text-2xl font-mono text-slate-100 font-bold">{result.statistic.toFixed(3)}</span>
                    </div>
                    <div className="bg-slate-900 p-5 rounded-lg border border-slate-800 text-center">
                       <span className="text-slate-500 text-xs uppercase tracking-wider block mb-1">P-Value</span>
                       <span className={`text-2xl font-mono font-bold ${result.significant ? 'text-emerald-400' : 'text-red-400'}`}>
                         {result.pValue.toFixed(4)}
                       </span>
                       <span className="block text-xs mt-1 text-slate-500">{result.significant ? 'Significant' : 'Not Significant'}</span>
                    </div>
                 </div>

                 <div className="bg-slate-900/50 border border-purple-500/20 rounded-lg p-6">
                    <h4 className="text-purple-400 text-sm font-bold mb-3 flex items-center gap-2">
                      <SparklesIcon className="w-4 h-4" /> AI Interpretation
                    </h4>
                    <p className="text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                      {explanation || "Analyzing statistical significance..."}
                    </p>
                 </div>
              </div>
            )}
         </div>
      </div>
    </div>
  );
};

// --- Main App ---

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('upload');
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const onDataLoaded = (data: Dataset) => {
    setDataset(data);
    setActiveTab('summary');
  };

  const updateColumnType = (colName: string, newType: ColumnType) => {
    if (!dataset) return;
    const updatedSummaries = dataset.columnSummaries.map(col => 
        col.name === colName ? { ...col, type: newType } : col
    );
    setDataset({ ...dataset, columnSummaries: updatedSummaries });
  };

  const handleImputation = async (colName: string, strategy: 'mean' | 'median' | 'mode' | 'knn') => {
    if (!dataset) return;
    
    // We now call the backend to perform imputation
    try {
        const newDataset = await imputeDataset(dataset.fileName, colName, strategy);
        setDataset(newDataset);
    } catch (error) {
        console.error("Imputation failed", error);
        alert("Imputation failed. Check console for details.");
    }
  };

  const getPageTitle = () => {
    switch(activeTab) {
      case 'upload': return 'Upload Data';
      case 'summary': return 'Inspect Data';
      case 'visualize': return 'Visualize Data';
      case 'analyze': return 'Hypothesis Analysis';
      default: return 'Dashboard';
    }
  };

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 font-sans overflow-hidden">
      <Sidebar 
        activeTab={activeTab} 
        setTab={setActiveTab} 
        hasData={!!dataset} 
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />
      
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar 
          title={getPageTitle()} 
          fileName={dataset?.fileName} 
          onMenuClick={() => setSidebarOpen(true)} 
        />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-thin">
          {activeTab === 'upload' && <UploadView onDataLoaded={onDataLoaded} />}
          
          {activeTab === 'summary' && dataset && (
             <SummaryView dataset={dataset} updateColumnType={updateColumnType} onImpute={handleImputation} />
          )}

          {activeTab === 'visualize' && dataset && (
             <VisualizationView dataset={dataset} />
          )}

          {activeTab === 'analyze' && dataset && (
             <AnalysisView dataset={dataset} />
          )}
        </main>
      </div>
    </div>
  );
};

export default App;