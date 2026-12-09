import React, { useState, useEffect } from 'react';
import { HistoryRecord } from '../types';
import { fetchHistory, deleteHistoryRecord, clearAllHistory } from '../services/api';
import {
  Clock,
  Trash2,
  Search,
  Eye,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  FileText,
  SlidersHorizontal,
} from 'lucide-react';

interface HistoryPageProps {
  onInspectRecord?: (record: HistoryRecord) => void;
  onNavigateToAnalyze: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  onInspectRecord,
  onNavigateToAnalyze,
}) => {
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterClass, setFilterClass] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'confidence' | 'oldest'>('newest');

  const loadHistory = async () => {
    setLoading(true);
    try {
      const records = await fetchHistory();
      setHistory(records);
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this scan from your history?')) {
      await deleteHistoryRecord(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleClearAll = async () => {
    if (confirm('Clear all stored forensic history records?')) {
      await clearAllHistory();
      setHistory([]);
    }
  };

  // Filter & sort
  const filteredHistory = history
    .filter((item) => {
      const matchesSearch =
        item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.prediction.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.timestamp.toLowerCase().includes(searchTerm.toLowerCase());

      const normalizedFilter = filterClass.toUpperCase().replace(/\s+/g, '_');
      const matchesClass = filterClass === 'All' || item.prediction === normalizedFilter;

      return matchesSearch && matchesClass;
    })
    .sort((a, b) => {
      if (sortBy === 'confidence') return b.confidence - a.confidence;
      if (sortBy === 'oldest') return a.timestamp.localeCompare(b.timestamp);
      return b.timestamp.localeCompare(a.timestamp);
    });

  const getPredictionClassStyle = (label: string) => {
    switch (label) {
      case 'REAL':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30';
      case 'AI_GENERATED':
        return 'text-rose-400 bg-rose-950/40 border-rose-500/30';
      case 'MANIPULATED':
        return 'text-amber-400 bg-amber-950/40 border-amber-500/30';
      case 'UNCERTAIN':
      default:
        return 'text-purple-300 bg-purple-950/40 border-purple-500/30';
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-400">Scan Logs</div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100 mt-1">
            Analysis History
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Locally persisted inspection records and forensic evaluations.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={handleClearAll}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-rose-400 hover:text-rose-300 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-500/30 rounded-lg transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All Scans
          </button>
        )}
      </div>

      {/* Search, Filter, Sort Controls */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search scans by ID, date, or class..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Filters: All, Real, AI Generated, Manipulated, Uncertain */}
        <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-lg shrink-0 overflow-x-auto w-full sm:w-auto">
          {['All', 'Real', 'AI Generated', 'Manipulated', 'Uncertain'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterClass(cat)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                filterClass === cat
                  ? 'bg-slate-800 text-cyan-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e: any) => setSortBy(e.target.value)}
          className="bg-slate-900 border border-slate-800 text-xs text-slate-300 px-3 py-2 rounded-lg focus:outline-none cursor-pointer"
        >
          <option value="newest">Sort: Newest</option>
          <option value="confidence">Sort: Highest Confidence</option>
          <option value="oldest">Sort: Oldest</option>
        </select>
      </div>

      {/* History Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs text-slate-400 font-mono">
          Loading scan records...
        </div>
      ) : filteredHistory.length === 0 ? (
        /* Empty State (Section 20) */
        <div className="p-16 text-center rounded-2xl border border-slate-800 bg-slate-900/30 space-y-4 max-w-md mx-auto">
          <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto text-slate-500">
            <FileText className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-slate-200">No analyses yet</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload your first image to begin.
            </p>
          </div>
          <button
            onClick={onNavigateToAnalyze}
            className="px-5 py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-colors cursor-pointer"
          >
            Analyze an Image
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition-colors flex flex-col justify-between group shadow-sm"
            >
              {/* Thumbnail Header */}
              <div className="aspect-[16/9] w-full relative overflow-hidden bg-slate-950">
                <img
                  src={item.thumbnail || item.gradcam_overlay}
                  alt={`Scan thumbnail ${item.id}`}
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-300"
                />
                <div className="absolute top-2.5 left-2.5">
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-mono font-medium border ${getPredictionClassStyle(
                      item.prediction
                    )}`}
                  >
                    {item.prediction}
                  </span>
                </div>

                <div className="absolute top-2.5 right-2.5">
                  <button
                    onClick={(e) => handleDelete(item.id, e)}
                    className="p-1.5 rounded-md bg-slate-950/80 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-500/40 transition-colors cursor-pointer"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-mono text-slate-400">TL-{item.id}</span>
                    <span className="font-mono font-bold text-slate-100 tabular-nums">
                      {Math.round(item.confidence * 100)}%
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>{item.timestamp}</span>
                  </div>

                  <div className="mt-2 text-xs font-mono text-slate-500">
                    {item.model_version}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-cyan-400 font-medium cursor-pointer">
                  <span>View Analysis</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
