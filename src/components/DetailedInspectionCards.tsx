import React, { useState } from 'react';
import {
  Shield,
  Activity,
  Layers,
  Sparkles,
  Sun,
  Grid,
  FileCode,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ForensicInspectionCard } from '../types';

interface DetailedInspectionCardsProps {
  cards: ForensicInspectionCard[];
}

export const DetailedInspectionCards: React.FC<DetailedInspectionCardsProps> = ({ cards }) => {
  const [expandedId, setExpandedId] = useState<string | null>(cards[0]?.id || null);

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'visual_patterns':
        return <Layers className="w-4 h-4 text-cyan-400" />;
      case 'facial':
        return <Sparkles className="w-4 h-4 text-purple-400" />;
      case 'anatomy':
        return <Activity className="w-4 h-4 text-emerald-400" />;
      case 'lighting':
        return <Sun className="w-4 h-4 text-amber-400" />;
      case 'texture':
        return <Grid className="w-4 h-4 text-blue-400" />;
      case 'background':
        return <Shield className="w-4 h-4 text-indigo-400" />;
      case 'metadata':
      default:
        return <FileCode className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            Forensic Inspection Modules
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Deep convolutional analysis broken down across multi-domain forensic vectors
          </p>
        </div>
        <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
          {cards.length} Vectors Tested
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {cards.map((card) => {
          const isExpanded = expandedId === card.id;
          const isWarning = card.status === 'warning';
          const isPassed = card.status === 'passed';

          return (
            <div
              key={card.id}
              className={`rounded-xl border transition-all duration-200 bg-slate-900/60 overflow-hidden ${
                isWarning
                  ? 'border-amber-500/30 hover:border-amber-500/50'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleExpand(card.id)}
                className="w-full p-4 flex items-start justify-between text-left gap-3 focus:outline-none cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 mt-0.5">
                    {getCategoryIcon(card.category)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-100">{card.title}</span>
                      {isWarning ? (
                        <span className="flex items-center gap-1 text-[10px] font-mono text-amber-400 bg-amber-950/40 border border-amber-500/30 px-1.5 py-0.2 rounded">
                          <AlertTriangle className="w-2.5 h-2.5" />
                          Anomaly
                        </span>
                      ) : isPassed ? (
                        <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-500/30 px-1.5 py-0.2 rounded">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          Consistent
                        </span>
                      ) : (
                        <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-1.5 py-0.2 rounded">
                          Info
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-snug">{card.summary}</p>
                  </div>
                </div>

                <div className="text-slate-400 hover:text-slate-200 shrink-0 mt-1">
                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-800/80 bg-slate-950/40">
                  <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                    Technical Evidence
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{card.details}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
