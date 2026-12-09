import React from 'react';
import { X, Sliders, Shield, Info, Check } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  uncertaintyThreshold: number;
  onThresholdChange: (val: number) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  uncertaintyThreshold,
  onThresholdChange,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl relative">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100">Forensic Settings</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Uncertainty Threshold Control */}
        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="font-semibold text-slate-200">Uncertainty Guardrail</span>
            <span className="font-mono text-cyan-400 font-bold">
              {(uncertaintyThreshold * 100).toFixed(0)}%
            </span>
          </div>
          <input
            type="range"
            min="0.40"
            max="0.85"
            step="0.05"
            value={uncertaintyThreshold}
            onChange={(e) => onThresholdChange(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>40% (Permissive)</span>
            <span>60% (Default)</span>
            <span>85% (Strict)</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Outputs below this confidence score will fall back to <strong className="text-purple-300">UNCERTAIN</strong> rather than making an unverified judgment.
          </p>
        </div>

        {/* Engine Specs */}
        <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2 text-xs font-mono">
          <div className="flex justify-between text-slate-400">
            <span>Neural Engine:</span>
            <span className="text-slate-200">EfficientNet-B4</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Explainability:</span>
            <span className="text-slate-200">Grad-CAM (Feature Layer)</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Cloud AI API:</span>
            <span className="text-emerald-400">Disabled (100% Local)</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 text-xs font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl transition-colors cursor-pointer"
        >
          Save & Close
        </button>
      </div>
    </div>
  );
};
